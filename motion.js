/* Animasi Whale Store. Dimuat setelah app.js dan fix.js.
   Hanya menambah gerakan: tidak mengubah data, isi halaman, atau perubahan yang dibuat lewat ikon pensil admin.
   Kalau "kurangi gerakan" menyala di HP, semua gerakan di file ini dimatikan. */
(function(){
  const RM=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>RM.matches;
  const EASE='cubic-bezier(.34,1.45,.64,1)';
  const can=el=>!!el&&typeof el.animate==='function';
  const main=document.getElementById('main');
  const sheet=document.getElementById('sheet');
  const modalEl=document.getElementById('modal');
  const ITEMS='.card,.cat,.row';
  const tryDo=f=>{try{f()}catch(e){}};

  /* 1) Stagger: kartu muncul berurutan saat pindah halaman atau kategori.
     2) Layout animation: saat filter atau pencarian berubah, kartu yang tersisa bergeser mulus. */
  tryDo(()=>{
    if(!main||typeof render!=='function')return;
    let lastKey=null;
    const viewKey=()=>{
      const t=typeof tab==='undefined'?'':tab;
      if(t==='home')return 'home|'+(typeof cat==='undefined'?'':cat);
      if(t==='transaksi')return 'transaksi|'+(typeof tk==='undefined'?'':tk)+'|'+(typeof jid==='undefined'||!jid?'':jid);
      if(t==='chat')return 'chat|'+(typeof chatTo==='undefined'||!chatTo?'':chatTo.b+'-'+chatTo.s);
      return t;
    };
    const snap=()=>{
      const m=new Map();
      if(reduced())return m;
      const sx=scrollX,sy=scrollY;
      main.querySelectorAll(ITEMS).forEach(el=>{
        const k=el.getAttribute('onclick');
        if(!k||m.has(k))return;
        const r=el.getBoundingClientRect();
        m.set(k,{x:r.left+sx,y:r.top+sy});
      });
      return m;
    };
    const play=old=>{
      const key=viewKey(),same=key===lastKey;
      lastKey=key;
      if(reduced())return;
      const sx=scrollX,sy=scrollY;
      const list=[...main.querySelectorAll(ITEMS)].map(el=>{
        const k=el.getAttribute('onclick');
        const o=same&&k?old.get(k):null;
        return{el,o,r:o?el.getBoundingClientRect():null};
      });
      let n=0;
      list.forEach(({el,o,r})=>{
        if(o){
          const dx=o.x-(r.left+sx),dy=o.y-(r.top+sy);
          if((Math.abs(dx)>1||Math.abs(dy)>1)&&can(el))el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:400,easing:EASE});
          return;
        }
        el.style.setProperty('--i',n++);
        el.classList.add(same?'mo-new':'mo-in');
        el.addEventListener('animationend',()=>{el.classList.remove('mo-in','mo-new');el.style.removeProperty('--i')},{once:true});
      });
    };
    const r0=render;
    render=function(){
      let s;
      try{s=snap()}catch(e){s=new Map()}
      const p=r0.apply(this,arguments);
      Promise.resolve(p).then(()=>tryDo(()=>play(s)),()=>{});
      return p;
    };
  });

  /* 3) Shared element: foto produk terbang dari kartu ke popup detail. */
  tryDo(()=>{
    if(!sheet)return;
    let sh=null;
    document.addEventListener('click',e=>{
      sh=null;
      if(reduced())return;
      const c=e.target.closest&&e.target.closest('.card');
      if(!c)return;
      const img=c.querySelector('img');
      if(!img||!img.complete||!img.naturalWidth||img.style.visibility==='hidden')return;
      const r=img.getBoundingClientRect();
      if(!r.width||!r.height)return;
      sh={x:r.left,y:r.top,w:r.width,h:r.height,t:Date.now()};
    },true);
    new MutationObserver(()=>{
      if(!sh)return;
      const s=sh;sh=null;
      if(Date.now()-s.t>800||reduced()||!can(sheet))return;
      const img=sheet.querySelector(':scope > img:not(.av)');
      if(!img)return;
      if(sheet.scrollHeight>sheet.clientHeight+1)return;
      sheet.style.animation='none';
      const f=img.getBoundingClientRect();
      if(!f.width||!f.height)return;
      const dx=s.x-f.left,dy=s.y-f.top,sx=s.w/f.width,sy=s.h/f.height;
      const prev=sheet.style.overflow;
      sheet.style.overflow='visible';
      sheet.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
      const a=img.animate([
        {transformOrigin:'0 0',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},
        {transformOrigin:'0 0',transform:'none'}
      ],{duration:420,easing:EASE});
      const back=()=>{sheet.style.overflow=prev};
      a.onfinish=back;a.oncancel=back;
    }).observe(sheet,{childList:true});
  });

  /* 4) Rolling numbers: jumlah dan total di popup beli menggulung naik atau turun. */
  tryDo(()=>{
    if(!sheet)return;
    const last=new WeakMap();
    const num=s=>{const m=String(s).match(/\d[\d.]*/);return m?parseInt(m[0].replace(/\./g,''),10):null};
    const seed=()=>sheet.querySelectorAll('#qn,#qt').forEach(e=>last.set(e,e.textContent));
    new MutationObserver(ms=>{
      ms.forEach(m=>{
        if(m.target===sheet){seed();return}
        const el=m.target.nodeType===1?m.target:m.target.parentElement;
        if(!el||(el.id!=='qn'&&el.id!=='qt'))return;
        const txt=el.textContent,prev=last.get(el);
        last.set(el,txt);
        if(reduced()||prev==null||prev===txt||!can(el))return;
        const a=num(prev),b=num(txt);
        if(a==null||b==null||a===b)return;
        el.animate([{transform:'translateY('+(b>a?'55%':'-55%')+')',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:EASE});
      });
    }).observe(sheet,{subtree:true,childList:true,characterData:true});
  });

  /* 5) Morph: ikon cari berubah bentuk menjadi X saat kolom cari terbuka. */
  tryDo(()=>{
    const btn=document.getElementById('sbtn'),sp=document.getElementById('sp');
    if(!btn||!sp)return;
    const SEARCH=btn.innerHTML;
    const CLOSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6l-12 12"/></svg>';
    let open=sp.classList.contains('open');
    new MutationObserver(()=>{
      const now=sp.classList.contains('open');
      if(now===open)return;
      open=now;
      btn.setAttribute('aria-label',open?'Tutup pencarian':'Cari');
      const swap=()=>{
        btn.innerHTML=open?CLOSE:SEARCH;
        const n=btn.querySelector('svg');
        if(!reduced()&&can(n))n.animate([{transform:'rotate(-90deg) scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:EASE});
      };
      const svg=btn.querySelector('svg');
      if(reduced()||!can(svg)){swap();return}
      svg.animate([{transform:'none',opacity:1},{transform:'rotate(90deg) scale(.4)',opacity:0}],{duration:110,easing:'ease-in',fill:'forwards'}).onfinish=swap;
    }).observe(sp,{attributes:true,attributeFilter:['class']});
  });

  /* 6) Exit animation: popup menutup dengan memudar dan turun, tidak langsung hilang. */
  tryDo(()=>{
    if(!sheet||!modalEl||typeof closeM!=='function'||typeof modal!=='function')return;
    const c0=closeM,m0=modal;
    let timer=null,aM=null,aS=null;
    const finish=()=>{
      timer=null;
      c0();
      sheet.style.animation='';
      modalEl.style.pointerEvents='';
      if(aM)aM.cancel();
      if(aS)aS.cancel();
      aM=aS=null;
    };
    closeM=function(){
      if(timer)return;
      if(!modalEl.classList.contains('show')||reduced()||!can(sheet)||!can(modalEl)){
        c0();
        sheet.style.animation='';
        return;
      }
      modalEl.style.pointerEvents='none';
      aM=modalEl.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
      aS=sheet.animate([{transform:'none',opacity:1},{transform:'translateY(28px) scale(.94)',opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
      timer=setTimeout(finish,200);
    };
    modal=function(h){
      if(timer){
        clearTimeout(timer);timer=null;
        if(aM)aM.cancel();
        if(aS)aS.cancel();
        aM=aS=null;
        modalEl.style.pointerEvents='';
      }
      return m0(h);
    };
  });
})();
