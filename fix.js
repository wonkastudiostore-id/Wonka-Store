/* Perbaikan kecil, dimuat setelah app.js. Gabungkan ke app.js kapan saja. */
/* Halaman kategori: tombol "Kembali" dan "Keluar kategori" */
(function(){
  const h0=home;
  home=function(){
    return h0().replace(/<button class="btn alt" onclick="cat=([^;"]+);render\(\)">‹ Kembali dari [^<]*<\/button>/,(m,p)=>
      '<div class="crow"><button class="btn alt" onclick="cat='+p+';render()">‹ Kembali</button>'+
      (p!=='null'?'<button class="btn alt" onclick="cat=null;render()">Keluar kategori</button>':'')+'</div>');
  };
})();
