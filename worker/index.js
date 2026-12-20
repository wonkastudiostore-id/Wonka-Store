// worker/index.js : Cloudflare Worker untuk pembayaran PayPal Wonka Store.
//
// Hanya /api/* yang masuk ke sini (lihat run_worker_first di wrangler.jsonc).
// Semua halaman dan file lain tetap disajikan sebagai file statis seperti sekarang.
//
// Secret (diisi di dashboard Cloudflare, JANGAN ditulis di kode):
//   SUPABASE_SERVICE_ROLE_KEY, PAYPAL_CLIENT_ID, PAYPAL_SECRET
// Variabel biasa (ada di wrangler.jsonc): SUPABASE_URL, PAYPAL_ENV

const reply = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

function missingEnv(env) {
  return ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'PAYPAL_CLIENT_ID', 'PAYPAL_SECRET'].filter(
    (k) => !env[k]
  );
}

// ---------- Supabase (REST API, memakai service role) ----------
async function sb(env, path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${text}`);
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

// Pastikan token login pembeli valid; kembalikan data user atau null
async function getUser(request, env) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const user = await res.json();
  return user && user.id ? user : null;
}

// ---------- PayPal ----------
const ppBase = (env) =>
  env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

async function paypalToken(env) {
  const res = await fetch(`${ppBase(env)}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_SECRET}`),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`PayPal auth gagal: ${JSON.stringify(data)}`);
  return data.access_token;
}

async function paypalPost(env, path, token, body, extraHeaders = {}) {
  const res = await fetch(`${ppBase(env)}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: JSON.stringify(body || {}),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { ok: res.ok, status: res.status, data };
}

// ---------- Kurs USD -> Rupiah ----------
// Ambil kurs terbaru (Rupiah per 1 USD). Kembalikan null kalau gagal atau angkanya tidak masuk akal.
// Sumber: open.er-api.com (tanpa kunci API, diperbarui sekali sehari, wajib atribusi
// ke exchangerate-api.com di situs).
async function liveRate() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      cf: { cacheTtl: 21600, cacheEverything: true }, // simpan 6 jam kalau didukung
    });
    const data = await res.json();
    const idr = Number(data && data.rates && data.rates.IDR);
    // batas wajar supaya data rusak tidak membuat pembeli tertagih salah
    if (res.ok && data.result === 'success' && idr >= 1000 && idr <= 100000) return idr;
    console.error('Kurs live tidak valid:', res.status, JSON.stringify(data).slice(0, 200));
  } catch (err) {
    console.error('Kurs live gagal diambil:', err);
  }
  return null;
}

// ---------- POST /api/paypal-create ----------
// Harga dihitung dari DATABASE, bukan dari browser.
async function createOrder(request, env) {
  const user = await getUser(request, env);
  if (!user) return reply(401, { error: 'Silakan login dulu' });

  const input = await request.json().catch(() => ({}));
  const orderId = Number(input.order_id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return reply(400, { error: 'order_id tidak valid' });
  }

  // Pesanan dibuat lebih dulu oleh alur toko yang sudah ada (status 'pending'),
  // jadi cek stok dan harga oleh trigger orders_before_insert tetap berlaku.
  const orders = await sb(env, `orders?id=eq.${orderId}&select=id,buyer_id,amount,status`);
  const order = orders && orders[0];
  if (!order || order.buyer_id !== user.id) {
    return reply(404, { error: 'Pesanan tidak ditemukan' });
  }
  if (!['pending', 'sent'].includes(order.status)) {
    return reply(409, { error: 'Pesanan ini tidak bisa dibayar lagi' });
  }

  const paid = await sb(
    env,
    `paypal_payments?order_id=eq.${orderId}&status=in.(captured,settled)&select=id`
  );
  if (paid && paid.length) return reply(409, { error: 'Pesanan ini sudah dibayar' });

  // Kurs otomatis (live). Tabel settings hanya dipakai untuk:
  //   usd_rate           = kurs cadangan kalau layanan kurs sedang gangguan (opsional)
  //   usd_margin_percent = tambahan persen di harga USD untuk menutup biaya PayPal (opsional, maks 20)
  const settingRows = await sb(
    env,
    'settings?key=in.(usd_rate,usd_margin_percent)&select=key,value'
  );
  const setting = (k) => {
    const r = (settingRows || []).find((x) => x.key === k);
    return r ? Number(r.value) : NaN;
  };

  const rate = (await liveRate()) || setting('usd_rate');
  if (!(rate > 0)) {
    console.error('Kurs live gagal dan setting usd_rate cadangan belum diisi');
    return reply(500, { error: 'Kurs sedang tidak tersedia, coba lagi nanti' });
  }

  const margin = Math.min(Math.max(setting('usd_margin_percent') || 0, 0), 20);
  const effectiveRate = rate / (1 + margin / 100); // kurs lebih rendah = harga USD sedikit lebih tinggi

  const usd = Math.round((order.amount / effectiveRate) * 100) / 100;
  if (usd < 0.01) return reply(400, { error: 'Total terlalu kecil untuk PayPal' });

  const token = await paypalToken(env);
  const pp = await paypalPost(
    env,
    '/v2/checkout/orders',
    token,
    {
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: `order-${orderId}`,
          custom_id: String(orderId),
          description: `Pesanan Wonka Store #${orderId}`,
          amount: { currency_code: 'USD', value: usd.toFixed(2) },
        },
      ],
    },
    { 'PayPal-Request-Id': crypto.randomUUID() }
  );
  if (!pp.ok || !pp.data || !pp.data.id) {
    console.error('PayPal create gagal:', pp.status, JSON.stringify(pp.data));
    return reply(502, { error: 'Gagal membuat pembayaran PayPal' });
  }

  await sb(env, 'paypal_payments', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: {
      order_id: orderId,
      paypal_order_id: pp.data.id,
      amount_idr: order.amount,
      amount_usd: usd.toFixed(2),
      rate: effectiveRate,
    },
  });

  return reply(200, { id: pp.data.id });
}

// ---------- POST /api/paypal-capture ----------
// Mengesahkan uang, memverifikasi jumlahnya, lalu menandai pesanan 'paid'.
async function captureOrder(request, env) {
  const user = await getUser(request, env);
  if (!user) return reply(401, { error: 'Silakan login dulu' });

  const input = await request.json().catch(() => ({}));
  const ppId = String(input.paypal_order_id || '');
  if (!/^[A-Za-z0-9-]{5,64}$/.test(ppId)) {
    return reply(400, { error: 'paypal_order_id tidak valid' });
  }

  const rows = await sb(
    env,
    `paypal_payments?paypal_order_id=eq.${encodeURIComponent(ppId)}` +
      '&select=id,order_id,amount_usd,status,capture_id'
  );
  const pay = rows && rows[0];
  if (!pay) return reply(404, { error: 'Pembayaran tidak ditemukan' });

  const orders = await sb(env, `orders?id=eq.${pay.order_id}&select=id,buyer_id`);
  if (!orders || !orders[0] || orders[0].buyer_id !== user.id) {
    return reply(404, { error: 'Pembayaran tidak ditemukan' });
  }

  if (pay.status === 'settled') return reply(200, { ok: true, already: true });

  let captureId = pay.capture_id;
  let moneyReceived = pay.status === 'captured';

  try {
    // 'created'  = uang belum diambil dari PayPal.
    // 'captured' = uang sudah masuk tapi proses pesanan sebelumnya gagal: langsung settle ulang.
    if (pay.status === 'created') {
      const token = await paypalToken(env);
      const cap = await paypalPost(env, `/v2/checkout/orders/${ppId}/capture`, token, {}, {
        // kunci tetap supaya retry tidak menagih dua kali
        'PayPal-Request-Id': `capture-${ppId}`,
      });
      if (!cap.ok || !cap.data) {
        console.error('PayPal capture gagal:', cap.status, JSON.stringify(cap.data));
        return reply(502, { error: 'Pembayaran PayPal gagal diproses' });
      }

      const unit = cap.data.purchase_units && cap.data.purchase_units[0];
      const capture =
        unit && unit.payments && unit.payments.captures && unit.payments.captures[0];
      if (cap.data.status !== 'COMPLETED' || !capture) {
        return reply(402, { error: 'Pembayaran belum selesai' });
      }
      if (capture.status !== 'COMPLETED') {
        // misalnya sedang ditinjau PayPal: pesanan belum diproses
        return reply(202, { pending: true });
      }

      // Pastikan jumlah dan mata uang persis seperti yang kita minta
      const okAmount =
        capture.amount &&
        capture.amount.currency_code === 'USD' &&
        Number(capture.amount.value) === Number(pay.amount_usd);
      // PayPal menaruh custom_id di dalam data capture (bukan di level unit)
      const customId = capture.custom_id || unit.custom_id;
      if (!okAmount || customId !== String(pay.order_id)) {
        console.error('Verifikasi gagal:', JSON.stringify({ capture, pay }));
        return reply(409, { error: 'Verifikasi pembayaran gagal, hubungi admin' });
      }

      moneyReceived = true;
      captureId = capture.id;
      await sb(env, `paypal_payments?id=eq.${pay.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: { status: 'captured', capture_id: captureId, captured_at: new Date().toISOString() },
      });
    }

    await sb(env, 'rpc/settle_paypal_order', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: { p_order_id: pay.order_id, p_paypal_order_id: ppId, p_capture_id: captureId },
    });

    return reply(200, { ok: true });
  } catch (err) {
    console.error('paypal-capture error:', err);
    return reply(500, {
      error: moneyReceived
        ? 'Pembayaran diterima tetapi pesanan belum terproses. Hubungi admin.'
        : 'Terjadi kesalahan server',
    });
  }
}

// ---------- Router ----------
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/paypal-create' || pathname === '/api/paypal-capture') {
      if (request.method !== 'POST') return reply(405, { error: 'Method not allowed' });

      const missing = missingEnv(env);
      if (missing.length) {
        console.error('Secret/variabel belum diisi:', missing.join(', '));
        return reply(500, { error: 'Server belum dikonfigurasi' });
      }

      try {
        return pathname === '/api/paypal-create'
          ? await createOrder(request, env)
          : await captureOrder(request, env);
      } catch (err) {
        console.error(`${pathname} error:`, err);
        return reply(500, { error: 'Terjadi kesalahan server' });
      }
    }

    // Selain itu: sajikan file statis seperti biasa
    return env.ASSETS.fetch(request);
  },
};
