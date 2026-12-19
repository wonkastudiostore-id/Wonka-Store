// paypal-button.js  (frontend)
//
// 1) Pasang SDK PayPal di halaman checkout (ganti CLIENT_ID dengan Client ID PayPal-mu):
//    <script src="https://www.paypal.com/sdk/js?client-id=CLIENT_ID&currency=USD&intent=capture"></script>
//    <div id="paypal-button-container"></div>
//    <script src="/paypal-button.js"></script>
//
// 2) Setelah pesanan dibuat (status 'pending') lewat alur tokomu yang sudah ada,
//    panggil:
//
//    renderPaypalButton({
//      container: '#paypal-button-container',
//      orderId: pesananBaru.id,
//      getToken: async () => (await supabase.auth.getSession()).data.session.access_token,
//      onSuccess: () => { /* tampilkan "Pembayaran berhasil", muat ulang daftar pesanan */ },
//      onError: (e) => alert(e.message),
//    });
//
// Client ID boleh terlihat di browser. Secret TIDAK boleh ada di file ini.

function renderPaypalButton({ container, orderId, getToken, onSuccess, onError }) {
  if (typeof paypal === 'undefined') {
    throw new Error('SDK PayPal belum dimuat');
  }

  async function call(path, payload) {
    const res = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + (await getToken()),
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok && res.status !== 202) {
      throw new Error(data.error || 'Terjadi kesalahan, coba lagi');
    }
    return data;
  }

  return paypal
    .Buttons({
      style: { layout: 'vertical', shape: 'rect', label: 'paypal' },

      // Server yang menentukan harga dan membuat order PayPal
      createOrder: async () => {
        const data = await call('/api/paypal-create', { order_id: orderId });
        return data.id;
      },

      // Pembeli sudah setuju di PayPal: server mengesahkan dan memproses pesanan
      onApprove: async (data) => {
        const result = await call('/api/paypal-capture', { paypal_order_id: data.orderID });
        if (result.pending) {
          throw new Error('Pembayaran sedang ditinjau PayPal. Pesanan akan diproses setelah selesai.');
        }
        if (onSuccess) onSuccess(result);
      },

      onError: (err) => {
        console.error(err);
        if (onError) onError(err);
      },
    })
    .render(container);
}
