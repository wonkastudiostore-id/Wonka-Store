/* Menyambungkan tombol PayPal ke popup "Bayar pesanan" Whale Store.
   Dimuat setelah app.js dan paypal-button.js. Tidak mengubah app.js.
   QR pembayaran lama tetap ada sebagai cadangan. */
(function(){
  // Isi dengan Client ID PayPal (BUKAN Secret). Client ID memang boleh terlihat di browser.
  // Saat uji coba pakai Client ID Sandbox. Saat siap terima uang sungguhan, ganti ke Client ID Live
  // dan ubah PAYPAL_ENV di wrangler.jsonc menjadi "live".
  const CLIENT_ID='AdJJTYN5TwVVs8DiwCp-TcLaMOfxOXFNJsdHoQVAM0AMLzej5eSNCk8T91_Jm2F-9twEI7X00Oh3WqoA';

  if(typeof payPop!=='function'||typeof renderPaypalButton!=='function')return;
  let sdk=null;
  const loadSdk=()=>sdk||(sdk=new Promise((ok,no)=>{
    if(window.paypal)return ok();
    const s=document.createElement('script');
    s.src='https://www.paypal.com/sdk/js?client-id='+encodeURIComponent(CLIENT_ID)+'&currency=USD&intent=capture';
    s.onload=()=>ok();
    s.onerror=()=>{sdk=null;no(new Error('SDK PayPal gagal dimuat'))};
    document.head.appendChild(s);
  }));

  const p0=payPop;
  payPop=function(p,o){
    p0.apply(this,arguments);
    try{
      if(!o||!o.id||(o.status&&o.status!=='pending'))return;
      if(!CLIENT_ID||CLIENT_ID.indexOf('ISI_')===0)return;
      const pr=document.querySelector('#sheet .pr');
      if(!pr)return;
      pr.insertAdjacentHTML('afterend','<div id="ppbox" style="margin:10px 0;min-height:48px"></div><small id="ppnote">Bayar otomatis lewat PayPal. Jumlah dolar dihitung dari kurs hari ini, dan pesananmu langsung lunas setelah bayar. Atau pakai QR di bawah.</small>');
      loadSdk().then(()=>{
        if(!document.getElementById('ppbox'))return;
        renderPaypalButton({
          container:'#ppbox',
          orderId:o.id,
          getToken:async()=>{
            const r=await SB.auth.getSession();
            const s=r&&r.data&&r.data.session;
            if(!s)throw new Error('Silakan masuk dulu');
            return s.access_token;
          },
          onSuccess:async()=>{
            try{await load();if(typeof setUser==='function')await setUser(me)}catch(e){}
            if(typeof showPaySuccess==='function'){showPaySuccess(o);return}
            closeM();
            toast('Pembayaran berhasil, pesananmu sudah lunas');
            go('transaksi');
          },
          onError:e=>toast((e&&e.message)||'Pembayaran PayPal gagal')
        });
      }).catch(()=>{
        const n=document.getElementById('ppnote');
        if(n)n.textContent='PayPal tidak bisa dimuat sekarang. Pakai QR di bawah.';
      });
    }catch(e){}
  };
})();
