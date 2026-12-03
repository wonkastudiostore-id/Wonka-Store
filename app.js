const SB=supabase.createClient('https://ynchtzndogltyziitrqv.supabase.co','sb_publishable_30G6TknbWIajO8ewUpkAaw_DiRbErX1');
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SU='https://ynchtzndogltyziitrqv.supabase.co/storage/v1/object/public/images/';
const safeUrl=u=>String(u||'').startsWith(SU)?u:'';
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
let me=null,prof=null,cats=[],prods=[],orders=[],sellers={},uinfo={},authMode=null,chatTo=null,chatT=null,banners=[],perms=['cat','item','mine'],users=[],tab='home',cat=null,q='';

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3000)}
function modal(h){$('#sheet').innerHTML='<button class="x" onclick="closeM()" aria-label="Tutup">×</button>'+h;$('#modal').classList.add('show')}
function closeM(){$('#modal').classList.remove('show')}
function go(t){tab=t;render();scrollTo(0,0)}

/* ===== FOOTER + HALAMAN BANTUAN (bisa diedit admin) ===== */
let pg={};
const PAGES={
faq:['Bantuan / FAQ',`# Bagaimana cara membeli?
Pilih item atau joki, tekan beli, lalu bayar lewat gambar QR milik penjual. Setelah membayar, tekan tombol konfirmasi di halaman Transaksi.

# Berapa lama pesanan diproses?
Penjual mengecek pembayaran, lalu mengirim item atau mulai mengerjakan joki. Pantau statusnya di tab Transaksi.

# Pembayaran saya belum dikonfirmasi.
Hubungi penjual lewat tab Chat. Kalau tidak ada jawaban, laporkan masalahnya agar admin meninjau.

# Pesanan bermasalah, apa yang harus dilakukan?
Buka pesanannya di tab Transaksi dan laporkan. Admin akan meninjau lalu memutuskan pesanan selesai atau dibatalkan.

# Bagaimana cara menjadi penjual?
Hubungi admin lewat halaman Hubungi Kami.`],
kontak:['Hubungi Kami',`Untuk pertanyaan tentang pesanan, hubungi penjual lewat tab Chat.

Untuk masalah dengan penjual atau pembayaran, buka pesanan di tab Transaksi lalu laporkan masalahnya. Admin akan meninjau.

Untuk hal lain, hubungi admin Whale Store. (Admin: tekan ikon pensil untuk menambahkan nomor WhatsApp atau email di sini.)`],
syarat:['Syarat dan Ketentuan',`# Penggunaan
Dengan memakai Whale Store, kamu setuju dengan aturan ini. Gunakan akun dengan jujur dan jangan membagikan password kepada siapa pun.

# Pembelian
Harga, stok, dan deskripsi ditentukan oleh penjual. Pesanan dianggap sah setelah pembayaran dikonfirmasi oleh penjual.

# Pembayaran
Pembayaran dilakukan langsung ke penjual lewat gambar QR yang mereka unggah. Whale Store tidak menyimpan uangmu. Pastikan nominal dan tujuan pembayaran benar sebelum mengirim.

# Larangan
Dilarang menipu, menjual barang ilegal, memakai akun orang lain, atau mengunggah konten dewasa dan melanggar hukum.

# Sanksi
Akun yang melanggar bisa diblokir atau dihapus oleh admin.

# Perubahan aturan
Aturan ini bisa diperbarui sewaktu-waktu.`],
privasi:['Kebijakan Privasi',`# Data yang kami simpan
Email, nama, foto profil, riwayat pesanan, isi chat, dan ulasan yang kamu buat.

# Untuk apa
Data dipakai untuk menjalankan akun, memproses pesanan, menghubungkan pembeli dengan penjual, dan menjaga keamanan.

# Di mana disimpan
Data disimpan di layanan Supabase. Password dikelola oleh sistem login dan tidak dapat dibaca oleh admin.

# Siapa yang bisa melihat
Penjual dapat melihat data pesanan yang berkaitan dengannya. Admin dapat meninjau pesanan saat ada laporan masalah.

# Gambar yang kamu unggah
Foto profil dan gambar chat disimpan di penyimpanan yang dapat diakses lewat link. Jangan mengunggah gambar yang berisi data pribadi seperti KTP atau kartu bank.

# Hapus data
Untuk menghapus akunmu, hubungi admin lewat halaman Hubungi Kami.`],
refund:['Kebijakan Refund',`# Prinsip dasar
Pembayaran dilakukan langsung ke penjual, jadi pengembalian dana diurus bersama penjual.

# Kapan bisa dikembalikan
Jika item tidak dikirim, tidak sesuai deskripsi, atau joki tidak dikerjakan sesuai kesepakatan.

# Kapan tidak bisa
Jika pembeli salah memasukkan data akun atau salah memilih item, dan penjual sudah memenuhi pesanan sesuai deskripsi.

# Jika tidak ada kesepakatan
Laporkan pesanan di tab Transaksi. Admin meninjau bukti dari kedua pihak lalu memutuskan pesanan selesai atau dibatalkan.

# Syarat khusus joki
Beberapa joki punya syarat dan kebijakan refund sendiri. Bacalah di halaman item sebelum membeli.`],
tentang:['Tentang Kami',`Whale Store adalah toko item game dan jasa joki. Pembeli dan penjual bertemu di satu tempat, dengan pembayaran langsung ke penjual dan pesanan yang bisa dipantau.

(Admin: tekan ikon pensil untuk menulis cerita tentang tokomu di sini.)`]
};
const FL=[['faq','Bantuan'],['kontak','Hubungi Kami'],['syarat','Syarat dan Ketentuan'],['privasi','Kebijakan Privasi'],['refund','Kebijakan Refund'],['tentang','Tentang Kami']];
function footH(){
  if(tab=='chat'&&chatTo)return '';
  return `<footer class="ft"><div class="fl">${FL.map(x=>`<button onclick="openPage('${x[0]}')">${x[1]}</button>`).join('')}</div><small>© ${new Date().getFullYear()} Whale Store</small></footer>`;
}
const pgText=k=>pg['page_'+k]??PAGES[k][1];
function fmt(t){
  let o='',buf=[];
  const fl=()=>{if(buf.length)o+=`<p style="margin:8px 0">${buf.map(esc).join('<br>')}</p>`;buf=[]};
  for(const l of String(t||'').split('\n')){
    if(l.startsWith('# ')){fl();o+=`<h4>${esc(l.slice(2))}</h4>`}
    else if(!l.trim())fl();
    else buf.push(l);
  }
  fl();return o;
}
function openPage(k){
  if(!PAGES[k])return;
  const adm=prof&&prof.role=='admin';
  modal(`<div class="nm"><h3>${esc(PAGES[k][0])}</h3>${adm?`<button class="ic" onclick="editPage('${k}')" aria-label="Edit halaman">${PEN}</button>`:''}</div>${fmt(pgText(k))}`);
}
function editPage(k){
  if(!PAGES[k]||!(prof&&prof.role=='admin'))return;
  modal(`<h3>Edit: ${esc(PAGES[k][0])}</h3><small>Awali baris dengan # untuk judul. Baris kosong memisahkan paragraf.</small><textarea id="pgt" rows="14" maxlength="8000">${esc(pgText(k))}</textarea><button class="btn" onclick="savePage('${k}')">Simpan</button><button class="btn alt" onclick="openPage('${k}')">Batal</button><button class="btn" style="background:#b3261e;color:#fff" onclick="resetPage('${k}')">Kembalikan teks bawaan</button>`);
}
async function savePage(k){
  if(!PAGES[k])return;
  const v=$('#pgt').value.slice(0,8000);
  const{error}=await SB.from('settings').upsert({key:'page_'+k,value:v});
  if(error)return toast(error.message);
  pg['page_'+k]=v;toast('Tersimpan');openPage(k);
}
async function resetPage(k){
  if(!PAGES[k]||!confirm('Kembalikan ke teks bawaan? Tulisan yang kamu ubah akan hilang.'))return;
  const{error}=await SB.from('settings').delete().eq('key','page_'+k);
  if(error)return toast(error.message);
  delete pg['page_'+k];toast('Dikembalikan');openPage(k);
}
/* ===== AKHIR FOOTER ===== */

async function setUser(u){
  me=u||null;prof=null;
  if(me){const{data}=await SB.from('profiles').select('*').eq('id',me.id).single();prof=data}
  if(me&&prof){const a=accts();if(a[me.id]){a[me.id].name=prof.name;a[me.id].avatar=prof.avatar_url;putAccts(a)}}
  drawHdr();refreshNotif();refreshChatBadge();
}
async function load(){
  const[c,p,b,si,pm,rt,pr]=await Promise.all([
    SB.from('categories').select('*').order('name'),
    SB.from('products').select('*').eq('active',true).order('sold_count',{ascending:false}),
    SB.from('banners').select('*').eq('active',true).order('sort').order('id'),
    SB.from('seller_info').select('*'),
    SB.from('settings').select('value').eq('key','seller_perms').maybeSingle(),
    SB.from('seller_rating').select('*'),
    SB.from('product_rating').select('*')
  ]);
  if(c.error||p.error)toast('Gagal memuat data');
  cats=c.data||[];prods=p.data||[];banners=b.data||[];
  try{const r=await SB.from('settings').select('key,value').like('key','page_%');pg=Object.fromEntries((r.data||[]).filter(x=>x.key.startsWith('page_')).map(x=>[x.key,x.value]))}catch(e){}
  sellers=Object.fromEntries((si.data||[]).map(x=>[x.id,x]));
  ratings=Object.fromEntries((rt.data||[]).map(x=>[x.seller_id,x]));
  prating=Object.fromEntries((pr.data||[]).map(x=>[x.product_id,x]));
  try{const v=JSON.parse(pm.data?.value);if(Array.isArray(v))perms=v}catch(e){}
}
async function init(){
  try{
    const{data:{session}}=await SB.auth.getSession();
    if(session&&await needMfa()){authMode='mfa';await setUser(null)}else await setUser(session?.user);
    await load();
  }catch(e){toast('Gagal terhubung. Periksa internet lalu muat ulang.')}
  render();
}
async function render(){
  clearInterval(chatT);closeM();drawHdr();
  document.body.classList.toggle('inchat',tab=='chat'&&!!chatTo);
  const sb=$('#sbtn');if(sb)sb.style.display=tab=='home'?'':'none';
  if(tab!='home')$('#sp').classList.remove('open');
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));
  $('#main').innerHTML=await({home,chat:chatV,transaksi:trx,akun}[tab])()+footH();
}

const sec=(t,h)=>`<h4>${t}</h4>${h}`;
const kids=id=>cats.filter(c=>c.parent_id==id);
const within=id=>[id,...kids(id).flatMap(c=>within(c.id))];
const path=c=>c.parent_id?path(cats.find(x=>x.id==c.parent_id)||{name:'?'})+' › '+c.name:c.name;
function disc(p){return p.discount_percent||0}
const fp=p=>Math.round(p.price*(100-disc(p))/100);
const priceH=p=>disc(p)?`<span class="pr">${rp(fp(p))}</span> <small style="display:inline"><s>${rp(p.price)}</s> −${disc(p)}%</small>`:`<span class="pr">${rp(p.price)}</span>`;
const card=p=>`<div class="card" onclick="openP(${p.id})"><img src="${esc(safeUrl(p.image_url))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="n">${esc(p.name)}</div><div>${priceH(p)}</div><small>Terjual ${p.sold_count||0}</small></div>`;
const empty=t=>`<p class="mut">${t}</p>`;

function bannerH(){
  if(!banners.length)return `<div class="banner"><b>Tiket emas minggu ini</b><span>Diskon dan event terbaru tampil di sini.</span></div>`;
  return `<div class="bn">${banners.map(b=>`<img src="${esc(safeUrl(b.image_url))}" alt="Banner promo">`).join('')}</div>`;
}
function home(){
  const k=q.toLowerCase(),ids=cat?within(cat):null,cur=cats.find(c=>c.id==cat);
  const list=prods.filter(p=>(!ids||ids.includes(p.category_id))&&(!k||p.name.toLowerCase().includes(k)));
  const cl=k?cats.filter(c=>c.name.toLowerCase().includes(k)):kids(cat);
  let h=bannerH();
  if(cur)h+=`<button class="btn alt" onclick="cat=${cur.parent_id||'null'};render()">‹ Kembali dari ${esc(cur.name)}</button>`;
  if(cat||k)h+=sec(cur?esc(cur.name):'Hasil pencarian',`<div class="grid">${list.map(card).join('')||empty('Item tidak ditemukan.')}</div>`);
  else h+=sec('Top Seller',`<div class="scroll">${prods.slice(0,8).map(card).join('')||empty('Belum ada item. Seller bisa menambah item di tab Akun.')}</div>`);
  h+=sec(cur?'Sub-kategori':'Kategori',`<div class="cats">${cl.map(c=>`<button class="cat" onclick="cat=${c.id};q='';$('#q').value='';render()">${c.image_url?`<img src="${esc(safeUrl(c.image_url))}" alt="" loading="lazy">`:''}${esc(c.name)}</button>`).join('')||empty(cur?'Tidak ada sub-kategori.':'Belum ada kategori.')}</div>`);
  return h;
}

function openP(id){
  const p=prods.find(x=>x.id==id),sl=sellers[p.seller_id];
  const mn=p.min_qty||1;bq={id:p.id,min:mn,max:p.kind=='joki'?999999:Math.max(p.stock,mn),n:mn};
  setTimeout(()=>chQty(0),0);
  modal(`<img src="${esc(safeUrl(p.image_url))}" alt="" onerror="this.remove()"><h3>${esc(p.name)}</h3><p>${priceH(p)}</p><small>${p.kind=='joki'?'Joki · Kuota ':'Stok '}${p.stock}${mn>1?' · Minimal pesan '+mn:''} · ${starsH(prating[p.id])}</small>${p.kind=='joki'?`<div class="mut" style="margin:8px 0">Estimasi: <b>${esc(p.eta||'-')}</b>${p.terms?`<br>Syarat: ${esc(p.terms)}`:''}</div><small style="margin-bottom:6px">Joki biasanya butuh akses login akun. Banyak game melarang berbagi akun dan akun bisa terkena sanksi. Disarankan mengganti password setelah selesai.</small>`:''}${p.description?`<p style="margin:10px 0">${esc(p.description)}</p>`:''}${p.seller_id?`<div class="who sel" style="cursor:pointer" onclick="sellerProfile('${p.seller_id}')">${av(sl)}<div><b>${esc(sl?.name||'Penjual')}</b><small>Penjual · ${starsH(ratings[p.seller_id])}</small></div></div>`:''}<div class="buyrow"><div class="qty"><button onclick="chQty(-1)" aria-label="Kurangi">−</button><b id="qn">${bq.n}</b><button onclick="chQty(1)" aria-label="Tambah">+</button></div><button class="btn" onclick="buy(${p.id})">${p.kind=='joki'?'Pesan joki':'Beli sekarang'}</button></div><small id="qt"></small>${p.seller_id&&p.seller_id!=me?.id?`<button class="btn alt" onclick="openChat('${p.seller_id}')">Chat penjual</button>`:''}`+manage(p));
}
async function buy(id){
  if(!me){modal(`<h3>Login diperlukan</h3><p style="margin:8px 0">Untuk membeli, kamu harus masuk jika sudah punya akun. Jika belum punya akun, silakan daftar atau buat akun dulu.</p><button class="btn" onclick="authMode='masuk';go('akun')">Masuk</button><button class="btn alt" onclick="authMode='daftar';go('akun')">Daftar</button>`);return}
  const p=prods.find(x=>x.id==id);
  if(p.stock<1)return toast('Stok habis');
  if(p.kind!='joki'&&bq.n>p.stock)return toast('Jumlah melebihi stok');
  if(window._b)return;window._b=true;setTimeout(()=>{window._b=false},3000);
  const{data,error}=await SB.from('orders').insert({buyer_id:me.id,product_id:p.id,qty:bq.id==p.id?bq.n:1}).select().single();
  if(error)return toast(error.message);
  toast('Pesanan dibuat');payPop(p,data);
}

const ST={pending:'Menunggu pembayaran',sent:'Menunggu konfirmasi seller',paid:'Menunggu dikirim',shipped:'Sudah terkirim',done:'Selesai',working:'Sedang dikerjakan',review:'Menunggu konfirmasi pembeli',dispute:'Dilaporkan, ditinjau admin',cancelled:'Dibatalkan'};
let tf='all';
const SEL='*,products(name,image_url,sold_count,payment_qr_url,eta,terms,kind)';
let tk='item',jid=null;
const stLabel=o=>o.kind=='joki'&&o.status=='paid'?'Menunggu dikerjakan':(ST[o.status]||o.status);
async function trx(){
  if(!me)return auth('Masuk untuk melihat transaksi.');
  const{data}=await SB.from('orders').select(SEL).order('created_at',{ascending:false});
  orders=(data||[]).filter(o=>o.buyer_id==me.id||o.seller_id==me.id);
  if(jid&&!orders.find(o=>o.id==jid)&&prof?.role=='admin'){const r=await SB.from('orders').select(SEL).eq('id',jid).single();if(r.data)orders.push(r.data)}
  const{data:rv}=await SB.from('reviews').select('order_id').eq('buyer_id',me.id);
  rated=new Set((rv||[]).map(r=>r.order_id));
  if(jid&&orders.find(o=>o.id==jid))return jokiV();
  jid=null;
  const opts=tk=='joki'?[['all','Semua'],['pending','Menunggu pembayaran'],['sent','Menunggu konfirmasi seller'],['paid','Menunggu dikerjakan'],['working','Sedang dikerjakan'],['review','Menunggu konfirmasi'],['done','Selesai'],['dispute','Masalah']]:[['all','Semua'],['pending','Menunggu pembayaran'],['sent','Menunggu konfirmasi seller'],['paid','Menunggu dikirim'],['shipped','Sudah terkirim'],['done','Selesai'],['dispute','Masalah']];
  const l=orders.filter(o=>o.kind==tk&&(tf=='all'||o.status==tf));
  const seg=`<div class="seg"><button class="${tk=='item'?'on':''}" onclick="tk='item';tf='all';render()">Item game</button><button class="${tk=='joki'?'on':''}" onclick="tk='joki';tf='all';render()">Joki</button></div>`;
  const chips=opts.map(([k,v])=>`<button class="chip ${tf==k?'on':''}" onclick="tf='${k}';render()">${v}</button>`).join('');
  return seg+`<div class="chips">${chips}</div>`+(l.map(o=>`<div class="row" onclick="${o.kind=='joki'?`jid=${o.id};render()`:`openO(${o.id})`}"><img src="${esc(safeUrl(o.products?.image_url))}" alt="" onerror="this.style.visibility='hidden'"><div><b>${esc(o.products?.name||'Item dihapus')}</b><small>${rp(o.amount)}${o.qty>1?' · x'+o.qty:''} · ${stLabel(o)} · ${o.buyer_id==me.id?'Beli':'Jual'}</small></div></div>`).join('')||empty('Belum ada transaksi di status ini.'));
}
function hintO(o,b){
  const m={pending:b?'Bayar lewat QR, lalu tekan Saya sudah bayar.':'Menunggu pembeli membayar.',sent:b?'Menunggu penjual memastikan uang masuk.':'Pembeli sudah membayar. Cek uangmu, lalu tekan Uang sudah diterima.',paid:b?'Penjual sedang menyiapkan pesananmu.':'Kirim pesanan ke pembeli, lalu tekan Pesanan sudah dikirim.',shipped:b?'Periksa pesananmu, lalu tekan Pesanan diterima.':'Menunggu pembeli menerima pesanan.',done:'Transaksi selesai.',dispute:'Laporan sedang ditinjau admin.',cancelled:'Pesanan dibatalkan.'};
  return m[o.status]||'';
}
const reportBtn=id=>`<button class="btn alt" onclick="reportO(${id})">Laporkan masalah</button>`;
async function reportO(id){
  if(!confirm('Laporkan masalah ke admin? Admin akan meninjau pesanan ini.'))return;
  setSt(id,'dispute');
}
function adminBtns(o){return prof?.role=='admin'&&o.status=='dispute'?`<button class="btn" onclick="setSt(${o.id},'done')">Selesaikan (tandai selesai)</button><button class="btn" style="${RED}" onclick="setSt(${o.id},'cancelled')">Batalkan pesanan</button>`:''}
function openO(id){
  const o=orders.find(x=>x.id==id),buyer=o.buyer_id==me.id,sel=o.seller_id==me.id;
  let b='';
  if(buyer&&o.status=='pending')b+=`<button class="btn alt" onclick="payPop({payment_qr_url:orders.find(x=>x.id==${o.id}).products?.payment_qr_url,seller_id:'${o.seller_id}'},orders.find(x=>x.id==${o.id}))">Lihat QR pembayaran</button><button class="btn" onclick="setSt(${o.id},'sent')">Saya sudah bayar</button>`;
  if(sel&&o.status=='sent')b+=`<button class="btn" onclick="confirmO(${o.id})">Uang sudah diterima</button>`;
  if(sel&&o.status=='paid')b+=`<button class="btn" onclick="setSt(${o.id},'shipped')">Pesanan sudah dikirim</button>`;
  if(buyer&&o.status=='shipped')b+=`<button class="btn" onclick="setSt(${o.id},'done')">Pesanan diterima</button>`;
  if(buyer&&o.status=='done'&&o.seller_id&&!rated.has(o.id))b+=`<button class="btn alt" onclick="rateBox(${o.id})">Beri bintang dan ulasan</button>`;
  if((buyer||sel)&&['paid','shipped'].includes(o.status))b+=reportBtn(o.id);
  b+=adminBtns(o);
  modal(`<h3>Detail transaksi</h3><p>${esc(o.products?.name||'Item dihapus')}</p><p class="pr">${rp(o.amount)}</p><small>${stLabel(o)} · ${new Date(o.created_at).toLocaleString('id-ID')}</small><p class="mut" style="margin:8px 0">${hintO(o,buyer)}</p>`+b);
}
async function setSt(id,st){
  const{error}=await SB.from('orders').update({status:st}).eq('id',id);
  if(error)return toast(error.message);
  toast('Status diperbarui');render();
}
async function confirmO(id){
  const{error}=await SB.rpc('confirm_order',{oid:id});
  if(error)return toast(error.message);
  closeM();await load();await setUser(me);toast('Uang diterima, lanjut kirim pesanan');render();
}

function auth(msg){return `<div class="authwrap"><div class="authbox">${authInner(msg)}</div></div>`}
function authInner(msg){
  if(authMode=='mfa')return `<h3>Verifikasi 2 langkah</h3><small>Masukkan 6 angka dari aplikasi autentikator di HP.</small><input id="mc" inputmode="numeric" maxlength="6" placeholder="6 angka" autocomplete="one-time-code"><button class="btn" onclick="mfaLogin()">Verifikasi</button><button class="btn alt" onclick="mfaCancel()">Batal</button>`;
  if(authMode=='lupa')return `<h3>Lupa password</h3><small>Masukkan email akunmu. Kami kirim tautan untuk membuat password baru.</small><input id="em" type="email" placeholder="Email" autocomplete="email"><button class="btn" onclick="sendReset()">Kirim tautan reset</button><button class="btn alt" onclick="authMode='masuk';render()">Kembali</button>`;
  if(authMode=='reset')return `<h3>Buat password baru</h3><small>Minimal 8 karakter.</small><div class="pw"><input id="np" type="password" placeholder="Password baru" autocomplete="new-password"><button type="button" onclick="togglePw(this)">Lihat</button></div><div class="pw"><input id="np2" type="password" placeholder="Ulangi password baru" autocomplete="new-password"><button type="button" onclick="togglePw(this)">Lihat</button></div><button class="btn" onclick="doReset()">Simpan password</button>`;
  if(!authMode)return `<h3>Selamat datang</h3><small>${msg||'Masuk atau daftar untuk mulai belanja.'}</small><button class="btn" onclick="authMode='masuk';render()">Masuk</button><button class="btn alt" onclick="authMode='daftar';render()">Daftar</button>${savedRows()}`;
  const d=authMode=='daftar';
  return `<h3>${d?'Daftar':'Masuk'}</h3>${d?'<input id="nm" placeholder="Nama" autocomplete="name">':''}<input id="em" type="email" placeholder="Email" autocomplete="email"><div class="pw"><input id="pw" type="password" placeholder="Password" autocomplete="${d?'new-password':'current-password'}"><button type="button" onclick="togglePw(this)">Lihat</button></div><button class="btn" onclick="${d?'signup':'login'}()">${d?'Daftar':'Masuk'}</button>${d?'':'<button class="btn alt" onclick="authMode=\'lupa\';render()">Lupa password?</button>'}<button class="btn alt" onclick="authMode=null;adding=false;render()">Kembali</button>`;
}
function togglePw(b){const i=b.previousElementSibling,h=i.type=='password';i.type=h?'text':'password';b.textContent=h?'Sembunyi':'Lihat'}
async function login(){
  const{error}=await SB.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
  if(error)return toast(error.message);
  if(await needMfa()){authMode='mfa';adding=false;render();return}
  const{data:{session}}=await SB.auth.getSession();authMode=null;adding=false;await setUser(session.user);await load();render();
}
async function signup(){
  const name=$('#nm').value.trim();
  if(!name)return toast('Nama wajib diisi');
  if($('#pw').value.length<8)return toast('Password minimal 8 karakter');
  const{data,error}=await SB.auth.signUp({email:$('#em').value.trim(),password:$('#pw').value,options:{data:{name}}});
  if(error)return toast(error.message);
  if(!data.session)return toast('Cek email untuk konfirmasi, lalu masuk.');
  authMode=null;await setUser(data.session.user);await load();render();
}
async function logout(){if(me)forgetAcct(me.id);await SB.auth.signOut({scope:'local'});await setUser(null);adding=false;render()}

const av=u=>u?.avatar_url?`<img class="av" src="${esc(safeUrl(u.avatar_url))}" alt="">`:`<div class="av">${esc((u?.name||'?').slice(0,1).toUpperCase())}</div>`;
async function saveName(){
  const v=$('#pnm').value.trim();if(!v)return toast('Nama wajib diisi');
  const{error}=await SB.from('profiles').update({name:v}).eq('id',me.id);
  if(error)return toast(error.message);
  await setUser(me);toast('Nama disimpan');render();
}
async function upAvatar(el){
  const f=el.files[0];if(!f)return;
  if(f.size>5*1024*1024)return toast('Ukuran gambar maksimal 5 MB');
  toast('Mengunggah foto...');
  const pt='avatars/'+me.id+'/'+Date.now()+'.'+(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const{error}=await SB.storage.from('images').upload(pt,f,{contentType:f.type});
  if(error)return toast(error.message);
  const url=SB.storage.from('images').getPublicUrl(pt).data.publicUrl;
  const r=await SB.from('profiles').update({avatar_url:url}).eq('id',me.id);
  if(r.error)return toast(r.error.message);
  await setUser(me);toast('Foto profil diperbarui');render();
}
const FEATS=[['cat','Tambah kategori','Buat kategori baru'],['item','Tambah item','Jual item baru'],['mine','Item saya','Ubah atau hapus item'],['cats','Kelola kategori','Ubah nama, gambar, hapus'],['banner','Banner','Promo di beranda']];
const permBox=()=>`<h3>Atur peran seller</h3><small>Centang fitur yang boleh dipakai seller di panel mereka. Admin selalu punya semua fitur.</small>`+FEATS.map(([k,t,d])=>`<label class="chk"><input type="checkbox" id="pm${k}" ${perms.includes(k)?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')+`<button class="btn" onclick="savePerms()">Simpan</button>`;
async function savePerms(){
  const v=FEATS.map(f=>f[0]).filter(k=>document.getElementById('pm'+k).checked);
  const{error}=await SB.from('settings').upsert({key:'seller_perms',value:JSON.stringify(v)});
  if(error)return toast(error.message);
  perms=v;toast('Pengaturan seller disimpan');render();
}
const tile=(k,t,d)=>`<button class="tile" onclick="openBox('${k}')"><b>${t}</b><small>${d}</small></button>`;
const PEN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.828 2.828 0 1 0-4-4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/></svg>';
function editName(){modal(`<h3>Ubah nama</h3><input id="pnm" value="${esc(prof?.name||'')}" placeholder="Nama"><button class="btn" onclick="saveName()">Simpan</button>`)}
function chatAdmin(){
  const a=Object.values(sellers).find(x=>x.role=='admin');
  if(!a)return toast('Admin belum tersedia');
  chatTo={b:me.id,s:a.id};go('chat');
}
async function openBox(k){
  const f={cat:catForm,item:itemForm,mine,cats:catsBox,banner:bannerBox,users:usersBox,perm:permBox,mfa:mfaBox,disp:dispBox}[k];
  modal(await f());
}
async function akun(){
  if(!me||adding||authMode=='reset')return auth();
  const r=prof?.role||'buyer';
  let h=`<div class="who"><label class="avl" aria-label="Ganti foto profil">${av(prof)}<input type="file" accept="image/*" onchange="upAvatar(this)" hidden></label><div><div class="nm"><h3>${esc(prof?.name||'Pengguna')}</h3><button class="ic" onclick="editName()" aria-label="Ubah nama">${PEN}</button></div><small>${esc(me.email)} · ${esc(r)}</small></div></div>`;
  if(r!='buyer')h+=`<div class="wallet"><small>Dompetku</small><b>${rp(prof?.coins)}</b></div><h4>Penjualan</h4><div class="tiles">${FEATS.filter(f=>r=='admin'||perms.includes(f[0])).map(f=>tile(...f)).join('')}</div>`;
  if(r=='admin')h+=`<h4>Admin</h4><div class="tiles">${tile('users','Pengguna','Peran, koin, akun')}${tile('perm','Atur peran seller','Pilih fitur seller')}${tile('mfa','Keamanan','Verifikasi 2 langkah')}${tile('disp','Laporan','Masalah pesanan')}</div>`;
  h+=acctList();
  h+=`<h4>Keamanan</h4><div class="row" onclick="pwBox()"><div><b>Ganti password</b><small>Ubah password akunmu</small></div></div>`;
  h+=`<h4>Bantuan</h4>`+(r!='admin'?`<div class="row" onclick="chatAdmin()"><div><b>Chat admin</b><small>Tanya atau laporkan masalah</small></div></div>`:'')+`<button class="btn alt" onclick="logout()">Keluar</button>`;
  return h;
}
const catForm=()=>`<h3>Tambah kategori</h3><input id="cn" placeholder="Nama kategori atau game"><select id="cp"><option value="">Kategori utama (tanpa induk)</option>${cats.map(c=>`<option value="${c.id}">Di dalam ${esc(path(c))}</option>`).join('')}</select><label class="btn alt">Pilih gambar kategori<input type="file" accept="image/*" onchange="upImg(this,'ci')" hidden></label><input id="ci" placeholder="Link gambar (terisi otomatis)"><button class="btn" onclick="addCat()">Tambah kategori</button>`;
const itemForm=()=>`<h3>Tambah item</h3><select id="pc">${cats.map(c=>`<option value="${c.id}">${esc(path(c))}</option>`).join('')}</select><select id="pk" onchange="$('#jk').style.display=this.value=='joki'?'block':'none'"><option value="item">Jenis: Item game</option><option value="joki">Jenis: Joki</option></select><div id="jk" style="display:none"><input id="pe" placeholder="Estimasi pengerjaan, contoh 2-3 hari"><input id="pt" placeholder="Syarat dan kebijakan refund"></div><input id="pn" placeholder="Nama item"><input id="pd" placeholder="Deskripsi item"><input id="pp" type="number" placeholder="Harga (Rp)"><input id="ps" type="number" placeholder="Stok atau kuota"><input id="pmq" type="number" min="1" placeholder="Minimal beli (kosong = 1)"><label class="btn alt">Pilih foto dari galeri<input id="pf" type="file" accept="image/*" onchange="upImg(this,'pi')" hidden></label><input id="pi" placeholder="Link gambar (terisi otomatis)"><label class="btn alt">Pilih gambar QR pembayaran<input type="file" accept="image/*" onchange="upImg(this,'pq')" hidden></label><input id="pq" placeholder="Link QR pembayaran (terisi otomatis)"><button class="btn" onclick="addProd()">Simpan item</button>`;
async function upImg(el,target){
  const f=el.files[0];if(!f)return;
  if(f.size>5*1024*1024)return toast('Ukuran gambar maksimal 5 MB');
  toast('Mengunggah gambar...');
  const ext=(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const path=me.id+'/'+Date.now()+'.'+ext;
  const{error}=await SB.storage.from('images').upload(path,f,{contentType:f.type});
  if(error)return toast(error.message);
  $('#'+target).value=SB.storage.from('images').getPublicUrl(path).data.publicUrl;
  toast('Gambar terunggah. Lanjut simpan item.');
}
const RED='background:#b3261e;color:#fff';
const manage=p=>(prof&&prof.role!='buyer'&&(prof.role=='admin'||p.seller_id==me?.id))?`<h4>Atur item</h4><input id="en" value="${esc(p.name)}" placeholder="Nama item"><input id="ep" type="number" value="${p.price}" placeholder="Harga"><input id="es" type="number" value="${p.stock}" placeholder="Stok"><input id="emq" type="number" min="1" value="${p.min_qty||1}" placeholder="Minimal beli"><input id="edd" value="${esc(p.description||'')}" placeholder="Deskripsi">${p.kind=='joki'?`<input id="eeta" value="${esc(p.eta||'')}" placeholder="Estimasi pengerjaan"><input id="eter" value="${esc(p.terms||'')}" placeholder="Syarat dan kebijakan refund">`:''}<label class="btn alt">Ganti foto<input id="ef" type="file" accept="image/*" onchange="upImg(this,'ei')" hidden></label><input id="ei" value="${esc(safeUrl(p.image_url))}" placeholder="Link gambar"><label class="btn alt">Ganti QR pembayaran<input type="file" accept="image/*" onchange="upImg(this,'eq')" hidden></label><input id="eq" value="${esc(safeUrl(p.payment_qr_url||''))}" placeholder="Link QR pembayaran"><input id="ed" type="number" min="0" max="100" value="${p.discount_percent||0}" placeholder="Diskon item (%)"><button class="btn alt" onclick="editProd(${p.id})">Simpan perubahan</button><button class="btn" style="${RED}" onclick="delProd(${p.id})">Hapus item</button>`:'';
const mine=()=>{
  const l=prods.filter(p=>p.seller_id==me.id);
  return `<h3>Item saya</h3><br>`+(l.map(p=>`<div class="uc"><div class="who" onclick="openP(${p.id})" style="cursor:pointer"><img class="av" style="border-radius:10px" src="${esc(safeUrl(p.image_url))}" alt="" onerror="this.style.visibility='hidden'"><div style="flex:1"><b>${esc(p.name)}</b><small>${priceH(p)} · stok ${p.stock}</small></div></div><div class="urow" style="margin-top:8px"><small>Diskon ${disc(p)}%</small><div class="urow"><button class="btn alt" style="${B2}" onclick="stepDisc(${p.id},-10)">−10%</button><button class="btn alt" style="${B2}" onclick="stepDisc(${p.id},10)">+10%</button></div></div><div class="urow" style="margin-top:6px"><button class="btn alt" style="${B2}" onclick="stepDisc(${p.id},0)">Hapus diskon</button><button class="btn" style="${B2};${RED}" onclick="delProd(${p.id})">Hapus item</button></div></div>`).join('')||empty('Belum ada item. Tambah lewat kotak Tambah item.'));
};
async function stepDisc(id,d){
  const p=prods.find(x=>x.id==id),v=d==0?0:Math.min(100,Math.max(0,(p.discount_percent||0)+d));
  const{error}=await SB.from('products').update({discount_percent:v}).eq('id',id);
  if(error)return toast(error.message);
  p.discount_percent=v;toast(v?'Diskon '+v+'%':'Diskon dihapus');openBox('mine');
}
async function editProd(id){
  const row={name:$('#en').value.trim(),price:+$('#ep').value,stock:+$('#es').value,min_qty:Math.max(1,Math.floor(+$('#emq').value)||1),image_url:$('#ei').value.trim(),description:$('#edd').value.trim(),payment_qr_url:$('#eq').value.trim()||null};
  if($('#eeta')){row.eta=$('#eeta').value.trim()||null;row.terms=$('#eter').value.trim()||null}
  if($('#ed'))row.discount_percent=Math.min(100,Math.max(0,+$('#ed').value||0));
  if(!row.name||!row.price)return toast('Isi nama dan harga');
  const{error}=await SB.from('products').update(row).eq('id',id);
  if(error)return toast(error.message);
  closeM();await load();toast('Item diperbarui');render();
}
async function delProd(id){
  if(!confirm('Hapus item ini? Riwayat transaksi tetap tersimpan.'))return;
  const{error}=await SB.from('products').update({active:false}).eq('id',id);
  if(error)return toast(error.message);
  closeM();await load();toast('Item dihapus');render();
}
async function addCat(){
  const name=$('#cn').value.trim();if(!name)return toast('Isi nama kategori');
  const{error}=await SB.from('categories').insert({name,created_by:me.id,parent_id:+$('#cp').value||null,image_url:$('#ci').value.trim()||null});
  if(error)return toast(error.message);
  await load();toast('Kategori ditambahkan');render();
}
async function addProd(){
  const row={seller_id:me.id,category_id:+$('#pc').value,name:$('#pn').value.trim(),price:+$('#pp').value,stock:+$('#ps').value,image_url:$('#pi').value.trim(),description:$('#pd').value.trim(),payment_qr_url:$('#pq').value.trim()||null,kind:$('#pk').value,min_qty:Math.max(1,Math.floor(+$('#pmq').value)||1),eta:$('#pk').value=='joki'?$('#pe').value.trim()||null:null,terms:$('#pk').value=='joki'?$('#pt').value.trim()||null:null};
  if(!row.category_id||!row.name||!row.price)return toast('Isi kategori, nama, dan harga');
  if(!row.payment_qr_url)return toast('Upload QR pembayaran dulu');
  if(row.kind=='joki'&&!row.eta)return toast('Isi estimasi pengerjaan joki');
  const{error}=await SB.from('products').insert(row);
  if(error)return toast(error.message);
  await load();toast('Item ditambahkan');render();
}
const catsBox=()=>`<h3>Kelola kategori</h3>`+(cats.map(c=>`<div class="uc"><small>${esc(path(c))}</small><input id="cnm${c.id}" value="${esc(c.name)}" placeholder="Nama"><label class="btn alt">Ganti gambar<input type="file" accept="image/*" onchange="upImg(this,'cim${c.id}')" hidden></label><input id="cim${c.id}" value="${esc(safeUrl(c.image_url||''))}" placeholder="Link gambar"><div class="urow"><button class="btn" style="${B2}" onclick="saveCat(${c.id})">Simpan</button><button class="btn" style="${B2};${RED}" onclick="delCat(${c.id})">Hapus</button></div></div>`).join('')||empty('Belum ada kategori.'));
async function bannerBox(){
  const{data:b}=await SB.from('banners').select('*').order('sort').order('id');
  return `<h3>Banner promo</h3><label class="btn alt">Upload banner<input type="file" accept="image/*" onchange="addBanner(this)" hidden></label>`+(b||[]).map(x=>`<div class="row"><img src="${esc(safeUrl(x.image_url))}" alt=""><div style="flex:1"><small>Banner ${x.id}</small></div><button class="btn" style="width:auto;margin:0;padding:8px 12px;${RED}" onclick="delBanner(${x.id})">Hapus</button></div>`).join('');
}
async function usersBox(){
  const{data:u}=await SB.from('profiles').select('*').order('name');users=u||[];
  return `<h3>Pengguna</h3><input id="us" placeholder="Cari nama akun" oninput="drawUsers()"><div id="ul">${usersH()}</div>`;
}
async function saveCat(id){
  const{error}=await SB.from('categories').update({name:document.getElementById('cnm'+id).value.trim(),image_url:document.getElementById('cim'+id).value.trim()||null}).eq('id',id);
  if(error)return toast(error.message);
  await load();toast('Kategori disimpan');render();
}
async function delCat(id){
  const ids=within(id),n=prods.filter(p=>ids.includes(p.category_id)).length,sub=ids.length-1;
  const nm=cats.find(c=>c.id==id)?.name;
  if(n>0){
    if(!confirm('Yakin ingin menghapus kategori "'+nm+'"?'))return;
    if(!confirm('Kategori ini masih berisi '+n+' item'+(sub?' dan '+sub+' sub-kategori':'')+'. Yakin ingin menghapus?'))return;
    if(!confirm('Verifikasi terakhir: semua isinya ikut terhapus dan tidak bisa dikembalikan. Hapus sekarang?'))return;
  }
  const{error}=await SB.rpc('delete_category',{cid:id,force:n>0});
  if(error)return toast(error.message);
  await load();toast('Kategori dihapus');render();
}
const B2='width:auto;margin:0;padding:10px 12px';
const usersH=()=>{const k=(document.getElementById('us')?.value||'').toLowerCase();return users.filter(u=>!k||(u.name||'').toLowerCase().includes(k)).map(u=>`<div class="uc"><div class="urow"><b>${esc(u.name||u.id.slice(0,8))}</b>${u.role=='admin'?'<small>Admin</small>':`<select onchange="setRole('${u.id}',this.value)">${['buyer','seller'].map(r=>`<option ${u.role==r?'selected':''}>${r}</option>`).join('')}</select>`}</div>`+(u.role!='buyer'?`<small>Koin ${rp(u.coins)} · bagi hasil ${u.share_percent}%</small><div class="urow"><input id="sp${u.id}" type="number" min="0" max="100" value="${u.share_percent}"><button class="btn" style="${B2}" onclick="saveShare('${u.id}')">Simpan %</button></div><div class="urow"><input id="cc${u.id}" type="number" min="1" placeholder="Jumlah koin"></div><div class="urow"><button class="btn" style="${B2}" onclick="adjCoin('${u.id}',1)">Tambah</button><button class="btn alt" style="${B2}" onclick="adjCoin('${u.id}',-1)">Kurangi</button><button class="btn alt" style="${B2}" onclick="coinLog('${u.id}')">Riwayat</button></div>`:'')+(u.role=='seller'?`<button class="btn" style="${RED}" onclick="blockU('${u.id}')">Blok seller</button>`:'')+(u.blocked?`<small>Akun diblokir</small><button class="btn alt" onclick="unblockU('${u.id}')">Buka blokir</button>`:'')+(u.id!=me.id?`<button class="btn" style="${RED}" onclick="delUser('${u.id}')">Hapus akun permanen</button>`:'')+`</div>`).join('')||empty('Akun tidak ditemukan.')};
const drawUsers=()=>{document.getElementById('ul').innerHTML=usersH()};
async function saveShare(id){
  const v=Math.min(100,Math.max(0,+document.getElementById('sp'+id).value||0));
  const{error}=await SB.from('profiles').update({share_percent:v}).eq('id',id);
  if(error)return toast(error.message);
  users.find(x=>x.id==id).share_percent=v;drawUsers();toast('Persen disimpan');
}
async function adjCoin(id,sg){
  const n=Math.abs(Math.trunc(+document.getElementById('cc'+id).value))*sg;
  if(!n)return toast('Isi jumlah koin');
  const u=users.find(x=>x.id==id);
  if((u.coins||0)+n<0)return toast('Koin tidak cukup');
  const{error}=await SB.rpc('admin_adjust_coins',{uid:id,n,note:sg>0?'Ditambah admin':'Dikurangi admin'});
  if(error)return toast(error.message);
  u.coins=(u.coins||0)+n;drawUsers();toast(sg>0?'Koin ditambah':'Koin dikurangi');
}
async function delUser(id){
  if(!confirm('Hapus akun ini secara permanen? Tindakan ini tidak bisa dibatalkan.'))return;
  const{error}=await SB.rpc('admin_delete_user',{uid:id});
  if(error)return toast(error.message);
  users=users.filter(x=>x.id!=id);drawUsers();await load();toast('Akun dihapus');
}
async function blockU(id){
  if(!confirm('Blok seller ini? Perannya jadi buyer.'))return;
  const{error}=await SB.from('profiles').update({role:'buyer',blocked:true}).eq('id',id);
  if(error)return toast(error.message);
  toast('Seller diblokir');render();
}
async function unblockU(id){
  const{error}=await SB.from('profiles').update({blocked:false}).eq('id',id);
  if(error)return toast(error.message);
  toast('Blokir dibuka');render();
}
async function addBanner(el){
  const f=el.files[0];if(!f)return;
  if(f.size>5*1024*1024)return toast('Ukuran gambar maksimal 5 MB');
  toast('Mengunggah banner...');
  const pt='banners/'+Date.now()+'.'+(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const{error}=await SB.storage.from('images').upload(pt,f,{contentType:f.type});
  if(error)return toast(error.message);
  const url=SB.storage.from('images').getPublicUrl(pt).data.publicUrl;
  const r=await SB.from('banners').insert({image_url:url});
  if(r.error)return toast(r.error.message);
  await load();toast('Banner ditambahkan');render();
}
async function delBanner(id){
  if(!confirm('Hapus banner ini?'))return;
  const{error}=await SB.from('banners').delete().eq('id',id);
  if(error)return toast(error.message);
  await load();toast('Banner dihapus');render();
}

async function setRole(id,role){
  const{error}=await SB.from('profiles').update({role,blocked:false}).eq('id',id);
  toast(error?error.message:'Peran diubah');
}
const ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M5 12l6 6"/><path d="M5 12l6-6"/></svg>';
const PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
const SEND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14l11-11"/><path d="M21 3l-6.5 18a.55.55 0 0 1-1 0l-3.5-7l-7-3.5a.55.55 0 0 1 0-1l18-6.5"/></svg>';
function baseT(){try{let v=localStorage.getItem('wk_base_'+me.id);if(!v){v=new Date().toISOString();localStorage.setItem('wk_base_'+me.id,v)}return v}catch(e){return new Date().toISOString()}}
const readT=o=>{try{return localStorage.getItem('wk_read_'+me.id+'_'+o)||baseT()}catch(e){return baseT()}};
function markRead(o,t){try{localStorage.setItem('wk_read_'+me.id+'_'+o,t)}catch(e){}}
let unread={};
async function refreshChatBadge(){
  const b=$('#cb');if(!b)return;
  if(!me){b.hidden=true;return}
  const{data}=await SB.from('messages').select('sender_id,created_at').neq('sender_id',me.id).order('created_at',{ascending:false}).limit(200);
  unread={};
  (data||[]).forEach(x=>{if(new Date(x.created_at)>new Date(readT(x.sender_id)))unread[x.sender_id]=(unread[x.sender_id]||0)+1});
  const n=Object.values(unread).reduce((a,c)=>a+c,0);
  b.hidden=!n;b.textContent=n>9?'9+':n;
}
let nlist=[];
const seenKey=()=>'wk_seen_'+(me?.id||'');
function seen(){try{let v=localStorage.getItem(seenKey());if(!v){v=new Date().toISOString();localStorage.setItem(seenKey(),v)}return v}catch(e){return new Date(0).toISOString()}}
async function getNotifs(){
  if(!me)return[];
  const[m,o,u,ou]=await Promise.all([
    SB.from('messages').select('*').neq('sender_id',me.id).order('created_at',{ascending:false}).limit(15),
    SB.from('orders').select('*,products(name)').order('updated_at',{ascending:false}).limit(15),
    SB.from('user_info').select('*'),
    SB.from('order_updates').select('*,orders(products(name))').order('created_at',{ascending:false}).limit(15)
  ]);
  uinfo=Object.fromEntries((u.data||[]).map(x=>[x.id,x]));
  const a=[];
  (m.data||[]).forEach(x=>a.push({t:x.created_at,txt:'Pesan dari '+(uinfo[x.sender_id]?.name||'pengguna')+': '+(x.body||'Gambar'),chat:{b:x.buyer_id,s:x.seller_id}}));
  (o.data||[]).forEach(x=>{
    const n=x.products?.name||'Item',buyer=x.buyer_id==me.id;
    if(!buyer&&x.seller_id!=me.id)return;
    if(buyer&&x.status=='pending')return;
    a.push({t:x.updated_at||x.created_at,txt:!buyer&&x.status=='pending'?'Pesanan baru: '+n:n+': '+ST[x.status]});
  });
  (ou.data||[]).forEach(x=>{if(x.author_id==me.id)return;a.push({t:x.created_at,txt:'Update joki '+(x.orders?.products?.name||'')+': '+(x.text?x.text.slice(0,40):'Bukti baru'),jok:x.order_id})});
  return a.sort((x,y)=>new Date(y.t)-new Date(x.t)).slice(0,20);
}
async function refreshNotif(){
  const b=$('#nb');if(!b)return;
  if(!me){b.hidden=true;return}
  nlist=await getNotifs();
  const sn=new Date(seen()),n=nlist.filter(x=>new Date(x.t)>sn).length;
  b.hidden=!n;b.textContent=n>9?'9+':n;
}
async function openNotif(){
  if(!me){toast('Masuk dulu untuk melihat notifikasi');return go('akun')}
  nlist=await getNotifs();
  const sn=new Date(seen());
  modal(`<h3>Notifikasi</h3><br>`+(nlist.map((x,i)=>`<div class="row" onclick="goNotif(${i})"><div style="flex:1"><b>${esc(x.txt)}</b><small>${new Date(x.t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${new Date(x.t)>sn?' · baru':''}</small></div></div>`).join('')||empty('Belum ada notifikasi.')));
  try{localStorage.setItem(seenKey(),new Date().toISOString())}catch(e){}
  $('#nb').hidden=true;
}
function goNotif(i){const x=nlist[i];closeM();if(x.chat){chatTo=x.chat;go('chat')}else if(x.jok){tk='joki';jid=x.jok;go('transaksi')}else go('transaksi')}
function toggleSearch(){
  const p=$('#sp'),open=p.classList.toggle('open');
  if(open)$('#q').focus();else{q='';$('#q').value='';render()}
}
async function coinLog(id){
  const{data}=await SB.from('coin_log').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(30);
  const u=users.find(x=>x.id==id);
  modal(`<h3>Riwayat koin</h3><small>${esc(u?.name||'')}</small><br>`+((data||[]).map(x=>`<div class="row"><div style="flex:1"><b>${x.change>0?'+':'−'}${rp(Math.abs(x.change))}</b><small>${esc(x.note||'')} · ${new Date(x.created_at).toLocaleString('id-ID')}</small></div></div>`).join('')||empty('Belum ada riwayat.')));
}
let adding=false,mfaF='';
const ACC='wk_accts';
const accts=()=>{try{return JSON.parse(localStorage.getItem(ACC)||'{}')}catch(e){return{}}};
const putAccts=o=>{try{localStorage.setItem(ACC,JSON.stringify(o))}catch(e){}};
function saveAcct(sess){
  if(!sess?.user)return;
  const a=accts(),u=sess.user,old=a[u.id]||{},mine=prof&&prof.id==u.id;
  a[u.id]={...old,email:u.email,at:sess.access_token,rt:sess.refresh_token,name:mine?prof.name:old.name,avatar:mine?prof.avatar_url:old.avatar};
  putAccts(a);
}
function forgetAcct(id){const a=accts();delete a[id];putAccts(a)}
SB.auth.onAuthStateChange((ev,sess)=>{if(ev==='PASSWORD_RECOVERY'){authMode='reset';tab='akun';adding=false;setTimeout(render,0)}if(sess&&ev!=='SIGNED_OUT')saveAcct(sess)});
async function needMfa(){
  const{data}=await SB.auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.nextLevel==='aal2'&&data.currentLevel!=='aal2';
}
function savedRows(){
  const a=accts(),ids=Object.keys(a).filter(id=>!me||id!=me.id);
  if(!ids.length)return '';
  return `<h4>Akun tersimpan</h4>`+ids.map(id=>`<div class="row" onclick="switchAcct('${id}')">${av({name:a[id].name||a[id].email,avatar_url:a[id].avatar})}<div style="flex:1"><b>${esc(a[id].name||a[id].email)}</b><small>${esc(a[id].email)}</small></div><button class="ic" style="font-size:22px;line-height:1" onclick="event.stopPropagation();forgetAcct('${id}');render()" aria-label="Hapus dari daftar">×</button></div>`).join('');
}
const acctList=()=>`${savedRows()?savedRows().replace('Akun tersimpan','Pindah akun'):''}<button class="btn alt" onclick="adding=true;authMode=null;render()">Tambah akun</button>`;
async function switchAcct(id){
  const a=accts()[id];if(!a)return;
  const{data,error}=await SB.auth.setSession({access_token:a.at,refresh_token:a.rt});
  if(error||!data?.session){forgetAcct(id);toast('Sesi akun habis. Masuk lagi untuk akun ini.');return render()}
  adding=false;
  if(await needMfa()){authMode='mfa';await setUser(null);return render()}
  await setUser(data.session.user);await load();toast('Beralih ke '+(a.name||a.email));render();
}
async function mfaLogin(){
  const{data:f}=await SB.auth.mfa.listFactors();
  const fac=f?.totp?.[0];if(!fac)return toast('Faktor 2 langkah tidak ditemukan');
  const{data:c,error:e1}=await SB.auth.mfa.challenge({factorId:fac.id});
  if(e1)return toast(e1.message);
  const{error}=await SB.auth.mfa.verify({factorId:fac.id,challengeId:c.id,code:$('#mc').value.trim()});
  if(error)return toast('Kode salah. Coba lagi.');
  const{data:{session}}=await SB.auth.getSession();
  authMode=null;adding=false;await setUser(session.user);await load();render();
}
async function mfaCancel(){
  const{data:{session}}=await SB.auth.getSession();
  if(session)forgetAcct(session.user.id);
  await SB.auth.signOut({scope:'local'});authMode=null;adding=false;await setUser(null);render();
}
async function mfaBox(){
  const{data:f}=await SB.auth.mfa.listFactors();
  const on=(f?.totp||[]).length>0;
  return `<h3>Verifikasi 2 langkah</h3>`+(on?`<p style="margin:8px 0">Status: <b style="color:var(--cy)">Aktif</b>. Setiap masuk, kamu diminta 6 angka dari aplikasi autentikator.</p><button class="btn" style="${RED}" onclick="mfaOff()">Matikan</button>`:`<small>Pasang aplikasi Google Authenticator atau Authy di HP, lalu tekan Aktifkan.</small><button class="btn" onclick="mfaStart()">Aktifkan</button>`);
}
async function mfaStart(){
  const{data:f}=await SB.auth.mfa.listFactors();
  for(const x of (f?.all||[]))if(x.status!=='verified')await SB.auth.mfa.unenroll({factorId:x.id});
  const{data,error}=await SB.auth.mfa.enroll({factorType:'totp',friendlyName:'Whale '+Date.now()});
  if(error)return toast(error.message);
  mfaF=data.id;
  modal(`<h3>Aktifkan 2 langkah</h3><small>1. Buka aplikasi autentikator, pilih tambah akun. Scan kode QR ini, atau pilih "masukkan kunci setelan" lalu tempel kode rahasia di bawah.</small><img src="${data.totp.qr_code}" alt="Kode QR" style="background:#fff;max-width:220px;margin:10px auto;display:block"><div class="code" style="font-size:14px;letter-spacing:1px;word-break:break-all">${esc(data.totp.secret)}</div><button class="btn alt" onclick="navigator.clipboard.writeText('${esc(data.totp.secret)}').then(()=>toast('Kode rahasia disalin'))">Salin kode rahasia</button><small>2. Masukkan 6 angka yang tampil di aplikasi.</small><input id="mc" inputmode="numeric" maxlength="6" placeholder="6 angka"><button class="btn" onclick="mfaConfirm()">Aktifkan sekarang</button>`);
}
async function mfaConfirm(){
  const{data:c,error:e1}=await SB.auth.mfa.challenge({factorId:mfaF});
  if(e1)return toast(e1.message);
  const{error}=await SB.auth.mfa.verify({factorId:mfaF,challengeId:c.id,code:$('#mc').value.trim()});
  if(error)return toast('Kode salah. Coba lagi.');
  closeM();toast('Verifikasi 2 langkah aktif');
}
async function mfaOff(){
  if(!confirm('Matikan verifikasi 2 langkah? Akun admin jadi kurang aman.'))return;
  const{data:f}=await SB.auth.mfa.listFactors();
  for(const x of (f?.totp||[])){const{error}=await SB.auth.mfa.unenroll({factorId:x.id});if(error)return toast(error.message)}
  closeM();toast('Verifikasi 2 langkah dimatikan');
}
async function sendReset(){
  const em=$('#em').value.trim();if(!em)return toast('Isi email dulu');
  const{error}=await SB.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/'});
  if(error)return toast(error.message);
  authMode='masuk';toast('Jika email terdaftar, tautan reset sudah dikirim. Cek inbox dan folder spam.');render();
}
async function doReset(){
  const a=$('#np').value,b=$('#np2').value;
  if(a.length<8)return toast('Password minimal 8 karakter');
  if(a!==b)return toast('Konfirmasi password tidak sama');
  const{error}=await SB.auth.updateUser({password:a});
  if(error)return toast(/session/i.test(error.message)?'Tautan sudah kedaluwarsa. Minta tautan reset baru.':error.message);
  history.replaceState(null,'',location.pathname);
  authMode=null;
  const{data:{session}}=await SB.auth.getSession();
  await setUser(session?.user);await load();toast('Password berhasil diganti');render();
}
const HJ={pending:[ 'Bayar lewat QR lalu tekan Saya sudah bayar.','Menunggu pembeli membayar.'],sent:['Menunggu penjual memastikan uang masuk.','Pembeli sudah membayar. Cek uangmu lalu tekan Uang sudah diterima.'],paid:['Pembayaran dikonfirmasi. Kirim data yang dibutuhkan ke penjual lewat chat.','Minta data yang dibutuhkan lewat chat, lalu tekan Mulai dikerjakan.'],working:['Joki sedang dikerjakan. Pantau progres di bawah.','Kirim update progres dan screenshot secara berkala.'],review:['Periksa hasilnya. Jika sesuai, tekan Terima hasil joki.','Menunggu pembeli menerima hasil.'],done:['Transaksi selesai.','Transaksi selesai.'],dispute:['Laporan sedang ditinjau admin.','Laporan sedang ditinjau admin.'],cancelled:['Pesanan dibatalkan.','Pesanan dibatalkan.']};
function chatWith(b,s){chatTo={b,s};go('chat')}
async function jokiV(){
  const o=orders.find(x=>x.id==jid);
  const buyer=o.buyer_id==me.id,sel=o.seller_id==me.id,p=o.products||{};
  const{data}=await SB.from('order_updates').select('*').eq('order_id',o.id).order('created_at',{ascending:false});
  let b='';
  if(buyer&&o.status=='pending')b+=`<button class="btn alt" onclick="payPop({payment_qr_url:orders.find(x=>x.id==${o.id}).products?.payment_qr_url,seller_id:'${o.seller_id}'},orders.find(x=>x.id==${o.id}))">Lihat QR pembayaran</button><button class="btn" onclick="setSt(${o.id},'sent')">Saya sudah bayar</button>`;
  if(sel&&o.status=='sent')b+=`<button class="btn" onclick="confirmO(${o.id})">Uang sudah diterima</button>`;
  if(sel&&o.status=='paid')b+=`<button class="btn" onclick="setSt(${o.id},'working')">Mulai dikerjakan</button>`;
  if(sel&&o.status=='working')b+=`<button class="btn" onclick="setSt(${o.id},'review')">Joki selesai, minta pembeli periksa</button>`;
  if(buyer&&o.status=='review')b+=`<button class="btn" onclick="setSt(${o.id},'done')">Terima hasil joki</button>`;
  if(buyer&&o.status=='done'&&o.seller_id&&!rated.has(o.id))b+=`<button class="btn alt" onclick="rateBox(${o.id})">Beri bintang dan ulasan</button>`;
  if((buyer||sel)&&['paid','working','review'].includes(o.status))b+=reportBtn(o.id);
  b+=adminBtns(o);
  if(buyer||sel)b+=`<button class="btn alt" onclick="chatWith('${o.buyer_id}','${o.seller_id}')">Chat ${buyer?'penjual':'pembeli'}</button>`;
  const post=sel&&['working','review'].includes(o.status)?`<h4>Kirim update</h4><input id="ut" maxlength="500" placeholder="Keterangan, contoh: naik ke level 40"><label class="btn alt">Lampirkan screenshot<input type="file" accept="image/*" onchange="upImg(this,'ui')" hidden></label><input id="ui" placeholder="Link screenshot (terisi otomatis)"><input id="up" type="number" min="0" max="100" placeholder="Progres (%), opsional"><button class="btn" onclick="postUpdate(${o.id})">Kirim update</button>`:'';
  const ups=(data||[]).map(u=>`<div class="row" style="cursor:default;align-items:flex-start"><div style="flex:1"><small>${new Date(u.created_at).toLocaleString('id-ID')}${u.progress!=null?' · '+u.progress+'%':''}</small>${u.text?`<p>${esc(u.text)}</p>`:''}${u.image_url?`<img class="mimg" src="${esc(safeUrl(u.image_url))}" alt="Bukti" onclick="openImg(this.src)">`:''}</div></div>`).join('')||empty('Belum ada update dari penjual.');
  return `<button class="btn alt" onclick="jid=null;render()">‹ Kembali</button><h3 style="margin-top:10px">${esc(p.name||'Joki')}</h3><small>${stLabel(o)} · ${rp(o.amount)}</small><div class="bar"><i style="width:${o.progress||0}%"></i></div><small>${o.progress||0}% selesai</small><p class="mut" style="margin:10px 0">${(HJ[o.status]||['',''])[buyer?0:1]}</p><div class="uc"><small>Estimasi: <b>${esc(p.eta||'-')}</b></small>${p.terms?`<small>Syarat: ${esc(p.terms)}</small>`:''}</div>`+b+post+`<h4>Progres dan bukti</h4>`+ups;
}
async function postUpdate(oid){
  const txt=$('#ut').value.trim(),img=$('#ui').value.trim(),pr=$('#up').value;
  if(!txt&&!img)return toast('Isi keterangan atau lampirkan screenshot');
  const row={order_id:oid,text:txt||null,image_url:img||null};
  if(pr!=='')row.progress=Math.min(100,Math.max(0,+pr));
  const{error}=await SB.from('order_updates').insert(row);
  if(error)return toast(error.message);
  toast('Update terkirim');render();
}
async function dispBox(){
  const{data}=await SB.from('orders').select(SEL).eq('status','dispute').order('updated_at',{ascending:false});
  orders=data||[];
  return `<h3>Laporan masalah</h3><br>`+(orders.map(o=>`<div class="row" onclick="${o.kind=='joki'?`tk='joki';jid=${o.id};go('transaksi')`:`openO(${o.id})`}"><div style="flex:1"><b>${esc(o.products?.name||'Item')}</b><small>${rp(o.amount)} · ${o.kind=='joki'?'Joki':'Item game'}</small></div></div>`).join('')||empty('Tidak ada laporan masalah.'));
}
function pwBox(){
  modal(`<h3>Ganti password</h3><small>Minimal 8 karakter. Gunakan campuran huruf dan angka.</small><div class="pw"><input id="np" type="password" placeholder="Password baru" autocomplete="new-password"><button type="button" onclick="togglePw(this)">Lihat</button></div><div class="pw"><input id="np2" type="password" placeholder="Ulangi password baru" autocomplete="new-password"><button type="button" onclick="togglePw(this)">Lihat</button></div><button class="btn" onclick="savePw()">Simpan password</button>`);
}
async function savePw(){
  const a=$('#np').value,b=$('#np2').value;
  if(a.length<8)return toast('Password minimal 8 karakter');
  if(a!==b)return toast('Konfirmasi password tidak sama');
  const{error}=await SB.auth.updateUser({password:a});
  if(error)return toast(/reauth/i.test(error.message)?'Demi keamanan, keluar lalu masuk lagi, kemudian coba ganti password.':/same/i.test(error.message)?'Password baru harus berbeda dari yang lama.':error.message);
  closeM();toast('Password berhasil diganti');
}
let bq={id:0,min:1,max:1,n:1};
function chQty(d){
  const p=prods.find(x=>x.id==bq.id);if(!p)return;
  bq.n=Math.min(bq.max,Math.max(bq.min,bq.n+d));
  const n=$('#qn'),t=$('#qt');
  if(n)n.textContent=bq.n;
  if(t)t.textContent='Total '+rp(fp(p)*bq.n)+(bq.n>1?' ('+bq.n+' x '+rp(fp(p))+')':'');
}
const THEMES=[['Ungu (bawaan)','#7c5cff','#22d3ee'],['Samudra','#2563eb','#38bdf8'],['Hijau','#16a34a','#4ade80'],['Mawar','#db2777','#f9a8d4'],['Oranye','#ea580c','#fbbf24'],['Lembut','#52607a','#9fb3d1']];
function applyTheme(i){const t=THEMES[i]||THEMES[0],r=document.documentElement.style;r.setProperty('--vio',t[1]);r.setProperty('--cy',t[2])}
function curTheme(){try{return +(localStorage.getItem('wk_theme')||0)}catch(e){return 0}}
function setTheme(i){try{localStorage.setItem('wk_theme',i)}catch(e){}applyTheme(i);openMenu()}
function openMenu(){
  const cur=curTheme();
  modal(`<h3>Pengaturan</h3><h4>Warna website</h4><small>Pilih warna utama. Hanya sebagian warna yang berubah.</small><div class="sw">${THEMES.map((t,i)=>`<button class="swb ${i==cur?'on':''}" onclick="setTheme(${i})"><i style="background:${t[1]}"></i><i style="background:${t[2]}"></i><span>${t[0]}</span></button>`).join('')}</div>`);
}
const USER_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>';
function drawHdr(){const e=$('#hav');if(e)e.innerHTML=me&&prof?av(prof):USER_ICON}
function acctPop(){
  if(!me){modal(`<h3>Akun</h3><small>Masuk atau daftar untuk berbelanja.</small><button class="btn" onclick="authMode='masuk';go('akun')">Login</button><button class="btn alt" onclick="authMode='daftar';go('akun')">Sign Up</button>${savedRows()}`);return}
  modal(`<div class="who">${av(prof)}<div><h3>${esc(prof?.name||'Pengguna')}</h3><small>${esc(me.email)}</small></div></div>${savedRows().replace('Akun tersimpan','Pindah akun')}<button class="btn alt" onclick="adding=true;authMode=null;go('akun')">Tambah akun</button><button class="btn" onclick="go('akun')">Buka halaman akun</button>`);
}
function showIntroBtns(){
  const has=me||Object.keys(accts()).length;
  $('#ibtn').innerHTML=`<button class="btn" onclick="closeIntro()">Open Store</button>${has?'':`<button class="btn alt" onclick="closeIntro('masuk')">Login</button><button class="btn alt" onclick="closeIntro('daftar')">Sign Up</button>`}`;
  $('#ibtn').classList.add('show');
}
function closeIntro(m){
  try{sessionStorage.setItem('wk_intro','1')}catch(e){}
  const e=$('#intro');e.classList.add('out');setTimeout(()=>e.remove(),350);
  if(m){authMode=m;tab='akun';render()}
}
function openChat(sid){
  if(!me){closeM();toast('Masuk dulu untuk chat');return go('akun')}
  chatTo={b:me.id,s:sid};closeM();go('chat');
}
async function chatV(){
  if(!me)return auth('Masuk untuk chat dengan penjual.');
  const{data:u}=await SB.from('user_info').select('*');
  uinfo=Object.fromEntries((u||[]).map(x=>[x.id,x]));
  if(chatTo){
    const o=uinfo[me.id==chatTo.b?chatTo.s:chatTo.b];
    setTimeout(()=>{drawMsgs(true);chatT=setInterval(()=>{if(!document.hidden)drawMsgs()},4000)},0);
    return `<div class="ctop"><button class="ic" onclick="chatTo=null;render()" aria-label="Kembali">${ARW}</button>${av(o)}<div><b>${esc(o?.name||'Pengguna')}</b><small>Ketuk pesanmu untuk menghapus</small></div></div><div id="msgs"></div><div class="cbar"><label class="ic plus" aria-label="Kirim gambar">${PLUS}<input type="file" accept="image/*" onchange="sendImg(this)" hidden></label><input id="mi" maxlength="2000" placeholder="Tulis pesan" onkeydown="if(event.key=='Enter')sendMsg()"><button class="ic send" onclick="sendMsg()" aria-label="Kirim">${SEND}</button></div>`;
  }
  await refreshChatBadge();
  const{data}=await SB.from('messages').select('*').order('created_at',{ascending:false});
  const seen={},rows=[];
  (data||[]).forEach(m=>{const o=m.buyer_id==me.id?m.seller_id:m.buyer_id;if(!seen[o]){seen[o]=1;rows.push([o,m])}});
  return `<h3>Chat</h3><br>`+(rows.map(([o,m])=>`<div class="row" onclick="chatTo={b:${m.buyer_id==me.id?`'${me.id}'`:`'${m.buyer_id}'`},s:'${m.seller_id}'};render()">${av(uinfo[o])}<div style="flex:1"><b>${esc(uinfo[o]?.name||'Pengguna')}</b><small>${esc(m.body?m.body.slice(0,40):'Gambar')}</small></div>${unread[o]?`<span class="nb inl">${unread[o]}</span>`:''}</div>`).join('')||empty('Belum ada chat. Buka item lalu tekan Chat penjual.'));
}
async function drawMsgs(first){
  const e=$('#msgs');if(!e||!chatTo)return;
  const{data}=await SB.from('messages').select('*').eq('buyer_id',chatTo.b).eq('seller_id',chatTo.s).order('created_at');
  msgs=data||[];
  const inc=(data||[]).filter(m=>m.sender_id!=me.id).pop();
  if(inc){markRead(me.id==chatTo.b?chatTo.s:chatTo.b,inc.created_at);refreshChatBadge()}
  const atEnd=first===true||innerHeight+scrollY>=document.body.scrollHeight-140;
  e.innerHTML=(data||[]).map(m=>{const me_=m.sender_id==me.id;return `<div class="msg ${me_?'me':''}" ${me_?`onclick="msgMenu(${m.id})"`:''}>${m.image_url?`<img class="mimg" src="${esc(safeUrl(m.image_url))}" alt="Gambar" ${me_?'':'onclick="openImg(this.src)"'}>`:''}${esc(m.body)}</div>`}).join('')||empty('Belum ada pesan.');
  if(atEnd)scrollTo(0,document.body.scrollHeight);
}
let msgs=[],ratings={},prating={},rated=new Set();
const starsH=r=>r?`<span style="color:#fbbf24">★ ${Number(r.avg).toFixed(1)}</span> (${r.n})`:'Belum ada penilaian';
const TPL=['Pengiriman sangat cepat','Penjual responsif','Penjual ramah','Sesuai deskripsi','Harga sepadan','Sangat direkomendasikan'];
let rv={id:0,stars:0,tpl:[],txt:''};
function rateBox(id){rv={id,stars:0,tpl:[],txt:''};drawRate()}
function togTpl(i){const k=rv.tpl.indexOf(i);k<0?rv.tpl.push(i):rv.tpl.splice(k,1);drawRate()}
function drawRate(){
  const el=$('#rvt');if(el)rv.txt=el.value;
  modal(`<h3>Beri penilaian</h3><small>Seberapa baik penjual dan pesananmu?</small><div class="stars">${[1,2,3,4,5].map(n=>`<button onclick="rv.stars=${n};drawRate()" aria-label="${n} bintang" style="${n<=rv.stars?'':'opacity:.35'}">★</button>`).join('')}</div><small>Pilih ulasan cepat</small><div class="chips" style="flex-wrap:wrap;margin-top:6px">${TPL.map((t,i)=>`<button class="chip ${rv.tpl.includes(i)?'on':''}" onclick="togTpl(${i})">${t}</button>`).join('')}</div><input id="rvt" maxlength="200" placeholder="Tulis ulasan (opsional)" value="${esc(rv.txt)}"><button class="btn" onclick="rate()">Kirim penilaian</button>`);
}
async function rate(){
  if(!rv.stars)return toast('Pilih jumlah bintang dulu');
  const o=orders.find(x=>x.id==rv.id),txt=($('#rvt')?.value||'').trim();
  const comment=[...rv.tpl.map(i=>TPL[i]),...(txt?[txt]:[])].join(' · ').slice(0,300);
  const{error}=await SB.from('reviews').insert({order_id:rv.id,seller_id:o.seller_id,buyer_id:me.id,stars:rv.stars,comment:comment||null});
  if(error)return toast(error.message);
  closeM();await load();toast('Terima kasih atas penilaiannya');render();
}
const revH=r=>`<div class="row" style="cursor:default"><div style="flex:1"><b><span style="color:#fbbf24">${'★'.repeat(r.stars)}</span><span style="color:var(--mut)">${'★'.repeat(5-r.stars)}</span></b><small>${esc(r.buyer_name||'Pembeli')} · ${new Date(r.created_at).toLocaleDateString('id-ID')}</small>${r.comment?`<p style="margin-top:4px">${esc(r.comment)}</p>`:''}</div></div>`;
async function sellerProfile(id){
  const sl=sellers[id];if(!sl)return;
  const mine=prods.filter(p=>p.seller_id==id),sold=mine.reduce((a,p)=>a+(p.sold_count||0),0);
  const top=[...mine].sort((a,b)=>(b.sold_count||0)-(a.sold_count||0)).slice(0,6);
  const{data}=await SB.from('review_public').select('*').eq('seller_id',id).order('created_at',{ascending:false}).limit(10);
  modal(`<div class="who">${av(sl)}<div><h3>${esc(sl.name||'Penjual')}</h3><small>${starsH(ratings[id])}</small></div></div><div class="tiles" style="margin-top:12px"><div class="wallet" style="margin:0"><small>Terjual</small><b>${sold}</b></div><div class="wallet" style="margin:0"><small>Item dijual</small><b>${mine.length}</b></div></div><h4>Terlaris</h4><div class="scroll">${top.map(card).join('')||empty('Belum ada item.')}</div><h4>Ulasan</h4>`+((data||[]).map(revH).join('')||empty('Belum ada ulasan.')));
}
function msgMenu(id){
  const m=msgs.find(x=>x.id==id);if(!m)return;
  modal(`<h3>Pesan</h3>${m.image_url?`<img src="${esc(safeUrl(m.image_url))}" alt="Gambar">`:''}${m.body?`<p style="margin:8px 0">${esc(m.body)}</p>`:''}<button class="btn" style="${RED}" onclick="delMsg(${m.id})">Hapus pesan</button>`);
}
async function delMsg(id){
  const{data,error}=await SB.from('messages').delete().eq('id',id).select();
  closeM();
  if(error)return toast(error.message);
  if(!data?.length)return toast('Gagal menghapus. Jalankan SQL izin hapus chat di Supabase.');
  toast('Pesan dihapus');drawMsgs();
}
async function sendMsg(){
  const i=$('#mi'),body=i.value.trim();if(!body)return;
  const{error}=await SB.from('messages').insert({buyer_id:chatTo.b,seller_id:chatTo.s,sender_id:me.id,body});
  if(error)return toast(error.message);
  i.value='';drawMsgs();
}
function payPop(p,o){
  const u=safeUrl(p.payment_qr_url);qrUrl=u;
  modal(`<h3>Bayar pesanan</h3><p class="pr">${rp(o.amount)}</p>${u?`<img src="${esc(u)}" alt="QR pembayaran" style="background:#fff;max-height:300px;object-fit:contain">`:'<p class="mut">Penjual belum menambahkan QR pembayaran. Hubungi penjual lewat chat.</p>'}<small>Screenshot atau unduh QR ini, bayar sesuai nominal, lalu kirim bukti pembayaran lewat chat penjual.</small>${u?`<button class="btn alt" onclick="dlQR()">Unduh QR</button>`:''}<button class="btn" onclick="setSt(${o.id},'sent')">Saya sudah bayar</button><button class="btn alt" onclick="openChat('${p.seller_id}')">Chat penjual</button><button class="btn alt" onclick="go('transaksi')">Lihat transaksi</button>`);
}
let qrUrl='';
function openImg(u){if(safeUrl(u))window.open(u,'_blank','noopener')}
async function dlQR(){
  const u=qrUrl;if(!u)return;
  try{const b=await(await fetch(u)).blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='qr-pembayaran.png';a.click()}
  catch(e){window.open(u,'_blank','noopener')}
}
async function sendImg(el){
  const f=el.files[0];if(!f)return;
  if(f.size>5*1024*1024)return toast('Ukuran gambar maksimal 5 MB');
  toast('Mengirim gambar...');
  const pt='chat/'+me.id+'/'+Date.now()+'.'+(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const{error}=await SB.storage.from('images').upload(pt,f,{contentType:f.type});
  if(error)return toast(error.message);
  const url=SB.storage.from('images').getPublicUrl(pt).data.publicUrl;
  const r=await SB.from('messages').insert({buyer_id:chatTo.b,seller_id:chatTo.s,sender_id:me.id,body:'',image_url:url});
  if(r.error)return toast(r.error.message);
  el.value='';drawMsgs();
}
setInterval(()=>{if(document.hidden)return;refreshNotif();refreshChatBadge()},10000);
setInterval(()=>{
  const e=$('.bn');
  if(!e||banners.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const w=e.clientWidth,n=(Math.round(e.scrollLeft/w)+1)%banners.length;
  e.scrollTo({left:n*w,behavior:'smooth'});
},3000);
applyTheme(curTheme());
(function(){
  let seen;try{seen=sessionStorage.getItem('wk_intro')}catch(e){}
  if(seen){const e=$('#intro');if(e)e.remove();init();return}
  $('#intro').hidden=false;
  const wait=new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?200:2600));
  Promise.all([init(),wait]).then(showIntroBtns);
})();
