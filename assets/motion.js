/* 21/12 – Motion desktop (≥901px, có chuột). 27/12 – Mobile dùng chung: hướng chuyển trang, hiện dần khi cuộn, nền trượt nút CV, tải sẵn trang.
   Gồm: chuyển trang (View Transitions, ảnh bìa card bay sang ảnh bìa case study), nhãn "Xem dự án" đi theo chuột trên card,
   thanh tiến độ đọc ở case study, đèn rọi theo chuột trên thẻ "Dự án tiếp theo", hiện dần khi cuộn ở Về tôi/Hoạt động,
   nền trượt của nút chọn ngôn ngữ CV. Tắt hết khi người dùng bật "giảm chuyển động". */
(function(){
  /* Bản tiếng Anh (trang có <html lang="en">, thư mục en/): đổi chữ do JS tạo ra */
  var EN=document.documentElement.lang==="en";
  var RM=matchMedia('(prefers-reduced-motion:reduce)'),DESK=matchMedia('(min-width:901px)'),FINE=matchMedia('(hover:hover) and (pointer:fine)');
  var root=document.documentElement;

  /* Chuyển trang: chỉ ghép ảnh bìa khi ảnh đang nằm trong màn hình, tránh ảnh bay từ ngoài khung vào */
  /* 28/12: phải thấy từ 40% ảnh trở lên; cửa sổ thấp thì ảnh bìa trang dự án nằm dưới mép màn hình, bay xuống đó là mất hút (script trong <head> kiểm phía trang mới) */
  function inView(el){var r=el.getBoundingClientRect();return Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>=r.height*.4}
  /* Safari cũ không cho biết trang sắp mở, nên nhớ thêm link vừa bấm */
  var clicked='';document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');clicked=a?a.href:''},true);
  function bare(u){return u?u.split(/[?#]/)[0].replace(/index\.html$/,''):''}
  /* Hướng chuyển trang (mobile.css dùng): menu = từ menu đang mở, same = đổi ngôn ngữ, fwd = vào sâu hơn, back = trở ra, tab = cùng cấp */
  /* Desktop: đi xuống trong menu thì nội dung trượt lên, đi ngược lên thì nội dung trượt xuống (class vt-up, style.css) */
  function order(p){p=p.replace(/index\.html$/,'');var a=[].slice.call(document.querySelectorAll('.side .menu ul a'));for(var i=0;i<a.length;i++)if(a[i].pathname.replace(/index\.html$/,'')===p)return i;return -1}
  function level(p){return /\/(du-an|projects)\/|\/cv\.html$/.test(p)?1:0}
  function dir(dest,trav){
    if(root.classList.contains('mnav-open'))return 'menu';
    var here=location.pathname,to;try{to=new URL(dest).pathname}catch(x){return 'tab'}
    if(/^\/en\//.test(here)!==/^\/en\//.test(to))return 'same';
    var d=level(to)-level(here);return d>0||(!d&&level(to)&&!trav)?'fwd':d<0?'back':order(to)>-1&&order(to)<order(here)?'up':'tab';
  }
  /* Desktop: bấm khi hiệu ứng rê chuột còn dang dở thì giữ nguyên đúng hình đang thấy để chụp. Không có bước này Safari chụp lại trạng thái trước lúc rê chuột, trang cũ nháy về rồi mới chuyển */
  var frozen=[];
  function freeze(){
    var run=document.getAnimations?document.getAnimations():[];
    run.forEach(function(a){
      var el=a.effect&&a.effect.target;if(!el||a.effect.pseudoElement||!a.commitStyles)return;
      if(!frozen.some(function(f){return f[0]===el}))frozen.push([el,el.getAttribute('style')]);
      try{a.commitStyles()}catch(x){}
    });
    root.classList.add('vt-still');
    run.forEach(function(a){try{a.cancel()}catch(x){}});
  }
  /* Quay lại trang bằng nút Back: trả kiểu dáng như trước khi giữ hình */
  function thaw(){frozen.forEach(function(f){if(f[1]===null)f[0].removeAttribute('style');else f[0].setAttribute('style',f[1])});frozen=[]}
  addEventListener('pageswap',function(e){
    if(!e.viewTransition)return;
    if(DESK.matches){
      freeze();
      /* Trang mới so chữ và cỡ khung cột trái với trang cũ (script trong <head>): giống nhau thì trượt tới chỗ mới, khác nhau thì mờ ra rồi mờ vào */
      var sd={};['display','bio','contact'].forEach(function(k){var n=document.querySelector('.side .profile>.'+k);if(n)sd[k]=[n.textContent,n.offsetWidth,n.offsetHeight]});
      try{sessionStorage.setItem('vt-side',JSON.stringify(sd))}catch(x){}
    }
    /* Safari chụp menu ở trạng thái đầu của hiệu ứng đang chạy (chữ vừa mờ lại hiện lên): dừng hiệu ứng ở trạng thái cuối trước khi chụp */
    root.classList.add('vt-still');
    root.classList.remove('vt-plain');
    var dest=bare(e.activation&&e.activation.entry&&e.activation.entry.url||clicked),home=document.querySelector('.btn-work'),pair=false;
    document.querySelectorAll('[data-vt-cover]').forEach(function(el){
      var card=el.closest('a.card'),to=card?card.href:home?home.href:'';
      if(inView(el)&&dest&&bare(to)===dest)pair=true;else el.style.viewTransitionName='none';
    });
    /* Trang mới đọc dấu này (script trong <head>) để biết ảnh bìa có bay sang hay không */
    try{sessionStorage.setItem('vt-pair',pair?'1':'0');sessionStorage.setItem('vt-dir',dir(dest,e.activation&&e.activation.navigationType==='traverse'))}catch(x){}
  });
  addEventListener('pageshow',function(){thaw();root.classList.remove('vt-still');document.querySelectorAll('[data-vt-cover]').forEach(function(el){el.style.viewTransitionName=''})});
  var COVER={'.home .card[data-p=eb] .cover':1,'.home .card[data-p=bc] .cover':1,'.bc3 .q-cover':1,'.eb .eb-cover img':1};
  Object.keys(COVER).forEach(function(s){var el=document.querySelector(s);if(el)el.setAttribute('data-vt-cover','')});

  /* 28/12 – Bấm tiếp khi hiệu ứng chuyển trang chưa chạy hết: trình duyệt chặn bấm trong lúc đó, nên kết thúc hiệu ứng ngay và chuyển cú bấm cho đúng nút nằm dưới con trỏ */
  document.addEventListener('click',function(e){
    var vt=window.vtNow; /* script trong <head> đặt, hết hiệu ứng thì về null */
    if(!vt||e.target!==root||!e.isTrusted||e.button)return;
    vt.finished.finally(function(){var n=document.elementFromPoint(e.clientX,e.clientY);n=n&&n.closest('a[href],button');if(n)n.click()});
    vt.skipTransition();
  },true);

  if(RM.matches)return;
  /* Cửa sổ đang hẹp thì chờ tới lần đầu kéo rộng ≥901px mới dựng phần desktop; thu hẹp lại thì CSS ẩn các phần tử này */
  if(DESK.matches)desk();else DESK.addEventListener('change',desk,{once:true});
  common();

  function desk(){

  /* 1. Card dự án: nhãn "Xem dự án" đi theo chuột (có độ trễ nhẹ cho mượt) */
  var covers=document.querySelectorAll('.home .card .cover');
  if(covers.length&&FINE.matches){
    var chip=document.createElement('span');chip.className='cur-chip';chip.setAttribute('aria-hidden','true');
    chip.innerHTML=(EN?'View project':'Xem dự án')+'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10h13m0 0-5-5m5 5-5 5"/></svg>';
    document.body.appendChild(chip);document.body.classList.add('has-chip');
    var tx=0,ty=0,cx=0,cy=0,raf=0,on=false;
    /* Tính theo thời gian thật giữa hai khung hình: màn hình 60Hz và 120Hz trượt cùng một nhịp */
    var prev=0;
    function loop(t){var k=1-Math.pow(.78,(prev?Math.min(t-prev,64):16.7)/16.7);prev=t;cx+=(tx-cx)*k;cy+=(ty-cy)*k;chip.style.transform='translate3d('+cx+'px,'+cy+'px,0)';
      if(on||Math.abs(tx-cx)>.3||Math.abs(ty-cy)>.3)raf=requestAnimationFrame(loop);else raf=prev=0}
    covers.forEach(function(c){
      function show(e){if(!DESK.matches)return;tx=cx=e.clientX;ty=cy=e.clientY;on=true;chip.classList.add('on');if(!raf)raf=requestAnimationFrame(loop)}
      c.addEventListener('pointerenter',show);
      /* Cuộn trang làm nhãn ẩn đi: nhích chuột trên card là hiện lại, không để mất cả con trỏ lẫn nhãn */
      c.addEventListener('pointermove',function(e){if(!on)show(e);tx=e.clientX;ty=e.clientY});
      c.addEventListener('pointerleave',function(){on=false;chip.classList.remove('on')});
    });
    addEventListener('scroll',function(){if(on){on=false;chip.classList.remove('on')}},{passive:true});
    addEventListener('pagehide',function(){on=false;chip.classList.remove('on')});
  }

  /* 2. Case study: thanh tiến độ đọc trên cùng */
  if(document.querySelector('.q')){
    var bar=document.createElement('div');bar.className='read-prog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
    var tick=false,h=0;
    /* Chiều cao trang chỉ đo lại khi trang đổi cỡ, không đo ở từng nhịp cuộn */
    function size(){h=document.documentElement.scrollHeight-innerHeight;upd()}
    function upd(){tick=false;bar.style.transform='scaleX('+(h>0?Math.min(1,Math.max(0,scrollY/h)):0)+')'}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
    addEventListener('resize',size);if('ResizeObserver' in window)new ResizeObserver(size).observe(document.body);size();
  }

  /* 3. Thẻ "Dự án tiếp theo": đèn rọi nhẹ theo vị trí chuột */
  if(FINE.matches)document.querySelectorAll('.z-next').forEach(function(z){
    z.addEventListener('pointermove',function(e){var r=z.getBoundingClientRect();z.style.setProperty('--mx',(e.clientX-r.left)+'px');z.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  }

  /* Phần dùng chung cho desktop và mobile */
  function common(){
  /* 4. Về tôi + Hoạt động: khối nằm dưới màn hình đầu hiện dần khi cuộn tới (khối ở màn đầu đã có hiệu ứng lúc tải trang) */
  if('IntersectionObserver' in window){
    var els=[].slice.call(document.querySelectorAll('.about .tl-item,.grid3 figure'+(DESK.matches?'':',.home .card'))).filter(function(el){return el.getBoundingClientRect().top>innerHeight*.92});
    var batch=0,bt;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
      el.style.transitionDelay=(DESK.matches?Math.min(batch++,4)*60:Math.min(batch++,3)*50)+'ms';clearTimeout(bt);bt=setTimeout(function(){batch=0},60);
      ready(el,function(){
        el.classList.add('in');
        setTimeout(function(){el.classList.remove('mv-rv','in');el.style.transitionDelay=''},1200);
      });
    })},DESK.matches?{threshold:.08,rootMargin:'0px 0px -6% 0px'}:{threshold:0,rootMargin:'0px 0px -3% 0px'});
    /* Chờ ảnh tải xong (tối đa 0,6 giây) rồi mới hiện, để ảnh không bật ra sau khung */
    function ready(el,go){
      var im=el.querySelector('img');if(!im||im.complete){go();return}
      var done=false;function once(){if(!done){done=true;go()}}
      im.addEventListener('load',once);im.addEventListener('error',once);setTimeout(once,600);
    }
    els.forEach(function(el){el.classList.add('mv-rv');io.observe(el)});
  }

  /* 5. CV: nền trượt dưới nút đang chọn + ảnh CV đổi bằng mờ dần */
  var seg=document.querySelector('.cv-bar .seg'),pages=[].slice.call(document.querySelectorAll('.cv-page'));
  if(seg){
    var th=document.createElement('span');th.className='seg-glide';th.setAttribute('aria-hidden','true');seg.insertBefore(th,seg.firstChild);seg.classList.add('has-glide');
    function place(){var b=seg.querySelector('[aria-pressed=true]');if(!b)return;th.style.width=b.offsetWidth+'px';th.style.transform='translateX('+(b.offsetLeft-3)+'px)'}
    place();requestAnimationFrame(function(){th.classList.add('ready')});
    new MutationObserver(place).observe(seg,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
    addEventListener('resize',place);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
    if(pages.length){
      seg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;pages.forEach(function(p){p.classList.add('swap')})},true);
      pages.forEach(function(p){var im=p.querySelector('img');['load','error'].forEach(function(n){im.addEventListener(n,function(){requestAnimationFrame(function(){p.classList.remove('swap')})})})});
    }
  }
  }
})();

/* BlueChain "Các quyết định khác đến từ nghiên cứu" (desktop): dải thẻ tràn hết chiều ngang màn hình,
   chạy sang trái đều 40px/giây như một dòng chảy vô tận, không dừng khi rê chuột (24/12, Khải).
   Chạy bằng JS (không dùng biến CSS trong keyframes vì Safari không cập nhật), số bản sao tự tính theo bề rộng màn hình
   nên màn rộng tới đâu cũng không có khoảng trống. Giảm chuyển động: giữ cuộn tay như cũ. */
(function(){
  var DESK=matchMedia('(min-width:901px)');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(DESK.matches)init();else DESK.addEventListener('change',init,{once:true});
  function init(){document.querySelectorAll('.q-rail').forEach(function(rail){
    var items=[].slice.call(rail.children);if(items.length<2)return;
    var wrap=document.createElement('div');wrap.className='q-marquee';
    rail.parentNode.insertBefore(wrap,rail);wrap.appendChild(rail);
    rail.classList.add('q-rail-auto');rail.removeAttribute('tabindex');rail.setAttribute('aria-label',document.documentElement.lang==='en'?'Decisions that came from research':'Các quyết định đến từ nghiên cứu');
    var W=0,x=0,last=0,run=false,started=false,seen=!('IntersectionObserver' in window);
    function addSet(){items.forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.classList.add('q-card-dup');rail.appendChild(c)})}
    /* Đo bề rộng 1 bộ thẻ (kể cả khoảng cách) và thêm bản sao tới khi phủ kín màn hình + 1 bộ */
    function measure(){
      if(!DESK.matches)return;
      if(!rail.querySelector('.q-card-dup'))addSet();
      W=rail.children[items.length].offsetLeft-items[0].offsetLeft;
      while(rail.scrollWidth<innerWidth+W*2)addSet();
      if(!started){started=true;x=wrap.parentNode.getBoundingClientRect().left-wrap.getBoundingClientRect().left;} /* thẻ đầu thẳng hàng tiêu đề */
      while(x>0)x-=W;
    }
    function frame(t){
      if(!run)return;
      var dt=last?Math.min(t-last,64):16;last=t;
      x-=dt*.04;if(x<=-W)x+=W;
      rail.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
      requestAnimationFrame(frame);
    }
    function play(on){on=on&&DESK.matches;if(on===run)return;run=on;last=0;if(on)requestAnimationFrame(frame)}
    measure();rail.style.transform='translate3d('+x+'px,0,0)';
    addEventListener('resize',measure);if(document.fonts)document.fonts.ready.then(measure);
    /* Chỉ chạy khi dải thẻ đang trong màn hình */
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;play(seen)}).observe(wrap);else play(true);
    /* Xoay iPad hoặc thu cửa sổ xuống ≤900px: dừng chạy, trả dải thẻ về kiểu vuốt tay; rộng lại thì chạy tiếp */
    DESK.addEventListener('change',function(){
      if(DESK.matches){rail.scrollLeft=0;rail.removeAttribute('tabindex');measure();play(seen)}
      else{play(false);rail.style.transform='';rail.setAttribute('tabindex','0')}
    });
  })}
})();

/* 22/12 – Menu trái desktop: bấm sang trang khác thì mũi tên ở mục cũ rút đi mượt (cùng nhịp lúc xuất hiện) */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var links=[].slice.call(document.querySelectorAll('.side .menu ul a'));if(!links.length)return;
  var orig=links.filter(function(a){return a.getAttribute('aria-current')})[0];
  links.forEach(function(a){a.addEventListener('click',function(e){
    if(!matchMedia('(min-width:901px)').matches||a.getAttribute('aria-current')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    /* 28/12 – Đang rê chuột thì mũi tên đã ở đúng mục từ trước: chuyển trang ngay. Chạm (iPad) hoặc bàn phím: chờ một nhịp ngắn cho mũi tên chạy sang */
    var hov=matchMedia('(hover:hover)').matches&&a.matches(':hover');
    links.forEach(function(l){l.removeAttribute('aria-current')});a.setAttribute('aria-current','page');
    if(hov)return;
    e.preventDefault();
    setTimeout(function(){location.href=a.href},120);
  })});
  /* Quay lại bằng nút Back (bfcache): trả menu về đúng trang hiện tại */
  addEventListener('pageshow',function(){links.forEach(function(l){l.removeAttribute('aria-current')});if(orig)orig.setAttribute('aria-current','page')});
})();

/* 27/12 – Khi trang đã tải xong và đang rảnh, tải sẵn các mục khác trong menu (HTML + ảnh ở màn đầu) để lúc chuyển trang ảnh có ngay, không bật ra sau.
   Safari không có Speculation Rules nên làm bằng JS; bỏ qua khi máy bật tiết kiệm dữ liệu. */
(function(){
  if(!window.fetch||!window.DOMParser||(navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType))))return;
  /* Mobile chỉ tải ảnh thật sự nằm ở màn đầu: ảnh bìa trang dự án nằm dưới phần chữ nên bỏ qua, đỡ tốn dữ liệu */
  var DESK=matchMedia('(min-width:901px)').matches,TOUCH=matchMedia('(hover:none)').matches;
  var keep=[]; /* giữ ảnh trong bộ nhớ để không phải giải nén lại */
  function warm(url){
    return fetch(url,{credentials:'same-origin'}).then(function(r){return r.ok?r.text():''}).then(function(h){
      var d=new DOMParser().parseFromString(h,'text/html');
      var list=[].slice.call(d.querySelectorAll(DESK?'.cards img,.portrait img,.cv-page img,.eb-cover img,.grid3 .col figure:nth-child(-n+4) img':'.cards img,.portrait img,.cv-page:first-child img,.grid3 .col figure:nth-child(-n+2) img'));
      /* Ảnh bìa video BlueChain khai báo ở dòng preload trong <head> */
      if(DESK)d.querySelectorAll('link[rel=preload][as=image]').forEach(function(l){if(!l.media||matchMedia(l.media).matches){var i=new Image();i.src=new URL(l.getAttribute('href'),url).href;keep.push(i)}});
      return Promise.all(list.map(function(s){
        var im=new Image();if(s.getAttribute('sizes'))im.sizes=s.getAttribute('sizes');
        function abs(u){return new URL(u,url).href}
        if(s.getAttribute('srcset'))im.srcset=s.getAttribute('srcset').split(',').map(function(x){x=x.trim().split(/\s+/);return abs(x[0])+' '+x[1]}).join(', ');
        im.src=abs(s.getAttribute('src'));keep.push(im);
        return DESK&&!TOUCH&&im.decode?im.decode().catch(function(){}):0; /* mobile, iPad: chỉ tải về, không giải nén sẵn (tốn máy, dễ khựng) */
      }));
    }).catch(function(){});
  }
  /* Đang chạm, cuộn hoặc mở menu thì chờ tay nghỉ 1,2 giây mới tải tiếp, không chen vào hiệu ứng đang chạy */
  var busy=0;['touchstart','click','scroll'].forEach(function(n){addEventListener(n,function(){busy=Date.now()},{passive:true,capture:true})});
  function quiet(){return new Promise(function(r){(function c(){var w=busy+1200-Date.now();if(w>0)setTimeout(c,w);else r()})()})}
  function go(){
    var seen={},q=Promise.resolve();seen[location.pathname.replace(/index\.html$/,'')]=1;
    document.querySelectorAll(DESK?'.side .menu ul a,.cv-pick a,.cards .card':'nav.menu ul a,.cv-pick a,.cards .card').forEach(function(a){
      var p=a.pathname.replace(/index\.html$/,'');if(seen[p]||a.origin!==location.origin)return;seen[p]=1;
      q=q.then(quiet).then(function(){return warm(a.href)}); /* lần lượt từng trang, không giành băng thông với trang đang xem */
    });
  }
  function later(){setTimeout(function(){window.requestIdleCallback?requestIdleCallback(go,{timeout:2000}):go()},900)}
  if(document.readyState==='complete')later();else addEventListener('load',later);
})();
