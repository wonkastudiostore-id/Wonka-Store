/* Halaman bayar penuh (gaya Shopee). Dimuat setelah paypal-checkout.js.
   Tidak mengubah app.js: popup "Bayar pesanan" yang lama dibungkus jadi satu halaman penuh,
   semua tombol lamanya (QR, Saya sudah bayar, Chat penjual) tetap berfungsi. */
(function(){
  if(typeof payPop!=='function'||typeof modal!=='function')return;
  const M=document.getElementById('modal'),S=document.getElementById('sheet');
  if(!M||!S)return;
  const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let inPay=false,pushed=false,skip=false;

  const m0=modal;
  modal=function(){
    if(!inPay)M.classList.remove('paypage');
    return m0.apply(this,arguments);
  };

  const p1=payPop;
  payPop=function(p,o){
    inPay=true;
    try{p1.apply(this,arguments)}finally{inPay=false}
    try{build(p||{},o||{})}catch(e){}
  };

  function build(p,o){
    const kids=[...S.children].filter(el=>!el.classList.contains('x'));
    const body=document.createElement('div');
    body.className='pp-body';
    kids.forEach(k=>body.appendChild(k));
    const nm=p.name||(o.products&&o.products.name)||'';
    const sum='<div class="pp-sum">'+(nm?'<div class="pp-name">'+E(nm)+'</div>':'')+
      '<div class="pp-meta">Pesanan #'+E(o.id)+' · Jumlah '+E(o.qty||1)+'</div></div>';
    const pr=body.querySelector('.pr');
    if(pr)pr.insertAdjacentHTML('beforebegin',sum+'<div class="pp-lbl">Total pembayaran</div>');
    else body.insertAdjacentHTML('afterbegin',sum);
    const hasPP=!!body.querySelector('#ppbox');
    const anchor=body.querySelector('#ppnote')||pr;
    if(anchor)anchor.insertAdjacentHTML('afterend','<div class="pp-or"><span>'+(hasPP?'atau bayar lewat QR':'Bayar lewat QR')+'</span></div>');
    S.insertAdjacentHTML('afterbegin','<div class="pp-top"><button class="pp-back" onclick="closeM()" aria-label="Kembali">‹</button><b>Pembayaran</b></div>');
    S.appendChild(body);
    M.classList.add('paypage');
    S.scrollTop=0;
    if(!pushed){try{history.pushState({pp:1},'');pushed=true}catch(e){}}
  }

  /* Halaman "Pembayaran berhasil": tetap di halaman bayar, tidak dilempar ke tempat lain. */
  window.showPaySuccess=function(o){
    const body=S.querySelector('.pp-body');
    if(!body)return;
    const f=(typeof orders!=='undefined'&&orders.find(x=>x.id==o.id))||o;
    const nm=(f.products&&f.products.name)||'';
    const stt=(typeof ST!=='undefined'&&ST[f.status])||'';
    const sid=f.seller_id||o.seller_id||'';
    body.innerHTML='<div class="pp-ok"><div class="pp-check">✓</div><h2>Pembayaran berhasil</h2>'+
      '<p class="pp-meta">Pesanan #'+E(o.id)+(nm?' · '+E(nm):'')+' sudah lunas.</p>'+
      (stt?'<p class="pp-stat">Status: '+E(stt)+'</p>':'')+'</div>'+
      '<button class="btn" onclick="closeM();go(\'transaksi\')">Lihat pesanan</button>'+
      '<button class="btn alt" onclick="closeM();go(\'home\')">Lanjut belanja</button>'+
      (sid?'<button class="btn alt" onclick="openChat(\''+E(sid)+'\')">Chat penjual</button>':'');
    const t=S.querySelector('.pp-top b');
    if(t)t.textContent='Selesai';
    S.scrollTop=0;
  };

  /* Saat halaman ditutup: kembalikan tampilan popup biasa, dan rapikan riwayat tombol Kembali HP. */
  new MutationObserver(()=>{
    if(!M.classList.contains('show')&&M.classList.contains('paypage')){
      M.classList.remove('paypage');
      if(pushed){pushed=false;skip=true;setTimeout(()=>{skip=false},600);try{history.back()}catch(e){skip=false}}
    }
  }).observe(M,{attributes:true,attributeFilter:['class']});
  addEventListener('popstate',()=>{
    if(skip){skip=false;return}
    if(pushed&&M.classList.contains('paypage')){pushed=false;closeM()}
  });
})();
