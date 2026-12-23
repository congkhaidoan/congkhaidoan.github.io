/* 21/12 – Motion desktop (≥901px, có chuột). Mobile giữ nguyên hiệu ứng cũ.
   Gồm: chuyển trang (View Transitions, ảnh bìa card bay sang ảnh bìa case study), nhãn "Xem dự án" đi theo chuột trên card,
   thanh tiến độ đọc ở case study, đèn rọi theo chuột trên thẻ "Dự án tiếp theo", hiện dần khi cuộn ở Về tôi/Hoạt động,
   nền trượt của nút chọn ngôn ngữ CV. Tắt hết khi người dùng bật "giảm chuyển động". */
(function(){
  var RM=matchMedia('(prefers-reduced-motion:reduce)'),DESK=matchMedia('(min-width:901px)'),FINE=matchMedia('(hover:hover) and (pointer:fine)');
  var root=document.documentElement;

  /* Chuyển trang: chỉ ghép ảnh bìa khi ảnh đang nằm trong màn hình, tránh ảnh bay từ ngoài khung vào */
  function inView(el){var r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
  addEventListener('pageswap',function(e){
    if(!e.viewTransition)return;
    var dest=e.activation&&e.activation.entry&&e.activation.entry.url;
    document.querySelectorAll('[data-vt-cover]').forEach(function(el){
      var card=el.closest('a.card');
      if(!inView(el)||(card&&dest&&card.href!==dest))el.style.viewTransitionName='none';
    });
  });
  addEventListener('pageshow',function(){document.querySelectorAll('[data-vt-cover]').forEach(function(el){el.style.viewTransitionName=''})});
  var COVER={'.home .card[data-p=eb] .cover':1,'.home .card[data-p=bc] .cover':1,'.bc3 .q-cover':1,'.eb .eb-cover img':1};
  Object.keys(COVER).forEach(function(s){var el=document.querySelector(s);if(el)el.setAttribute('data-vt-cover','')});

  if(RM.matches||!DESK.matches)return;

  /* 1. Card dự án: nhãn "Xem dự án" đi theo chuột (có độ trễ nhẹ cho mượt) */
  var covers=document.querySelectorAll('.home .card .cover');
  if(covers.length&&FINE.matches){
    var chip=document.createElement('span');chip.className='cur-chip';chip.setAttribute('aria-hidden','true');
    chip.innerHTML='Xem dự án<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10h13m0 0-5-5m5 5-5 5"/></svg>';
    document.body.appendChild(chip);document.body.classList.add('has-chip');
    var tx=0,ty=0,cx=0,cy=0,raf=0,on=false;
    function loop(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;chip.style.transform='translate3d('+cx+'px,'+cy+'px,0)';
      if(on||Math.abs(tx-cx)>.3||Math.abs(ty-cy)>.3)raf=requestAnimationFrame(loop);else raf=0}
    covers.forEach(function(c){
      c.addEventListener('pointerenter',function(e){tx=cx=e.clientX;ty=cy=e.clientY;on=true;chip.classList.add('on');if(!raf)raf=requestAnimationFrame(loop)});
      c.addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY});
      c.addEventListener('pointerleave',function(){on=false;chip.classList.remove('on')});
    });
    addEventListener('scroll',function(){if(on){on=false;chip.classList.remove('on')}},{passive:true});
    addEventListener('pagehide',function(){on=false;chip.classList.remove('on')});
  }

  /* 2. Case study: thanh tiến độ đọc trên cùng */
  if(document.querySelector('.q')){
    var bar=document.createElement('div');bar.className='read-prog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
    var tick=false;
    function upd(){tick=false;var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,Math.max(0,scrollY/h)):0)+')'}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
    addEventListener('resize',upd);upd();
  }

  /* 3. Thẻ "Dự án tiếp theo": đèn rọi nhẹ theo vị trí chuột */
  if(FINE.matches)document.querySelectorAll('.z-next').forEach(function(z){
    z.addEventListener('pointermove',function(e){var r=z.getBoundingClientRect();z.style.setProperty('--mx',(e.clientX-r.left)+'px');z.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  /* 4. Về tôi + Hoạt động: khối nằm dưới màn hình đầu hiện dần khi cuộn tới (khối ở màn đầu đã có hiệu ứng lúc tải trang) */
  if('IntersectionObserver' in window){
    var els=[].slice.call(document.querySelectorAll('.about .tl-item,.grid3 figure')).filter(function(el){return el.getBoundingClientRect().top>innerHeight*.92});
    var batch=0,bt;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
      el.style.transitionDelay=(batch++*70)+'ms';clearTimeout(bt);bt=setTimeout(function(){batch=0},60);
      el.classList.add('in');
      setTimeout(function(){el.classList.remove('mv-rv','in');el.style.transitionDelay=''},1200);
    })},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){el.classList.add('mv-rv');io.observe(el)});
  }

  /* 5. CV: nền trượt dưới nút đang chọn + ảnh CV đổi bằng mờ dần */
  var seg=document.querySelector('.cv-bar .seg'),pages=[].slice.call(document.querySelectorAll('.cv-page'));
  if(seg){
    var th=document.createElement('span');th.className='seg-glide';th.setAttribute('aria-hidden','true');seg.insertBefore(th,seg.firstChild);seg.classList.add('has-glide');
    function place(){var b=seg.querySelector('[aria-pressed=true]');if(!b)return;th.style.width=b.offsetWidth+'px';th.style.transform='translateX('+(b.offsetLeft-3)+'px)'}
    place();requestAnimationFrame(function(){th.classList.add('ready')});
    new MutationObserver(place).observe(seg,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
    if(pages.length){
      seg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;pages.forEach(function(p){p.classList.add('swap')})},true);
      pages.forEach(function(p){p.querySelector('img').addEventListener('load',function(){requestAnimationFrame(function(){p.classList.remove('swap')})})});
    }
  }
})();

/* 21/12 – BlueChain "Các quyết định khác đến từ nghiên cứu" (desktop): dải thẻ tràn hết chiều ngang màn hình,
   tự chạy sang trái đều và tuyến tính, lặp vô tận; dừng khi rê chuột hoặc focus. Giảm chuyển động: giữ cuộn tay như cũ. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(min-width:901px)').matches)return;
  document.querySelectorAll('.q-rail').forEach(function(rail){
    var items=[].slice.call(rail.children);if(items.length<2)return;
    var wrap=document.createElement('div');wrap.className='q-marquee';
    rail.parentNode.insertBefore(wrap,rail);wrap.appendChild(rail);
    /* Nhân đôi dải thẻ (bản sao ẩn với trình đọc màn hình) để chạy vòng không có chỗ hở */
    items.forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.classList.add('q-card-dup');rail.appendChild(c)});
    rail.classList.add('q-rail-auto');rail.removeAttribute('tabindex');rail.setAttribute('aria-label','Các quyết định đến từ nghiên cứu');
    function speed(){var w=rail.scrollWidth/2,L=w+6,col=wrap.parentNode.getBoundingClientRect().left;
      rail.style.setProperty('--loop',w+'px');rail.style.setProperty('--dur',(L/40)+'s'); /* 40px mỗi giây */
      rail.style.animationDelay=(-(L-col)/40)+'s'} /* lúc đầu thẻ đầu tiên thẳng hàng với tiêu đề */
    speed();addEventListener('resize',speed);if(document.fonts)document.fonts.ready.then(speed);
  });
})();

/* 22/12 – Menu trái desktop: bấm sang trang khác thì mũi tên ở mục cũ rút đi mượt (cùng nhịp lúc xuất hiện) rồi mới chuyển trang */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var links=[].slice.call(document.querySelectorAll('.side .menu a'));if(!links.length)return;
  var orig=links.filter(function(a){return a.getAttribute('aria-current')})[0];
  links.forEach(function(a){a.addEventListener('click',function(e){
    if(!matchMedia('(min-width:901px)').matches||a.getAttribute('aria-current')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    links.forEach(function(l){l.removeAttribute('aria-current')});a.setAttribute('aria-current','page');
    setTimeout(function(){location.href=a.href},200);
  })});
  /* Quay lại bằng nút Back (bfcache): trả menu về đúng trang hiện tại */
  addEventListener('pageshow',function(){links.forEach(function(l){l.removeAttribute('aria-current')});if(orig)orig.setAttribute('aria-current','page')});
})();
