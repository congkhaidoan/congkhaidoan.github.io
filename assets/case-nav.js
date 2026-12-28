/* Trang chi tiết dự án: nút "Work" cố định góc trái và cụm giao diện + ngôn ngữ (.prefs-fix, theme.js) góc phải, chỉ hiện khi đã cuộn qua nút Work ở đầu trang (desktop). */
(function(){
  var top=document.querySelector('.btn-work:not(.btn-work-fix)');
  var fix=document.querySelector('.btn-work-fix');
  if(!top||!fix||!('IntersectionObserver' in window))return;
  new IntersectionObserver(function(es){
    var hidden=!es[0].isIntersecting&&es[0].boundingClientRect.top<0;
    fix.classList.toggle('show',hidden);
    var pf=document.querySelector('.prefs-fix');if(pf)pf.classList.toggle('show',hidden);
    if(hidden){fix.removeAttribute('tabindex');fix.removeAttribute('aria-hidden')}
    else{fix.setAttribute('tabindex','-1');fix.setAttribute('aria-hidden','true')}
  }).observe(top);
})();

/* 28/12 – Mục lục đi theo khi đọc trang dự án: lấy các mục từ hàng nút 01, 02… ở đầu trang (.q-jump).
   Từ 1426px: danh sách ở lề trái, dưới nút "Dự án". Hẹp hơn: một nút nhỏ ghi mục đang đọc, bấm để mở danh sách (điện thoại: nằm trên thanh trên cùng). */
(function(){
  var jump=document.querySelector('.q-jump'),bar=document.querySelector('.case3>aside');if(!jump||!bar)return;
  var EN=document.documentElement.lang==='en',MOB=matchMedia('(max-width:900px)'),RM=matchMedia('(prefers-reduced-motion:reduce)');
  var NAME=EN?'Contents':'Mục lục';
  var nav=document.createElement('nav');nav.className='toc';nav.setAttribute('aria-label',NAME);
  nav.innerHTML='<button type="button" class="toc-b" aria-expanded="false" aria-controls="toc-l"><span class="toc-n"></span><span class="toc-t">'+NAME+'</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button><ul class="toc-l" id="toc-l"></ul>';
  var btn=nav.firstChild,ul=nav.lastChild,num=btn.children[0],txt=btn.children[1],secs=[],links=[],cur=null;
  function add(id,n,t){
    var li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span');
    a.href='#'+id;s.textContent=n;a.appendChild(s);a.appendChild(document.createTextNode(t));li.appendChild(a);ul.appendChild(li);links.push(a);return a;
  }
  add('main','↑',EN?'Back to top':'Đầu trang');
  [].forEach.call(jump.querySelectorAll('a'),function(j){
    var id=j.hash.slice(1),el=document.getElementById(id),m=/^(\d+)\s+(.*)$/.exec(j.textContent.trim());if(!el||!m)return;
    secs.push({el:el,a:add(id,m[1],m[2]),n:m[1],t:m[2]});
  });
  function put(){if(MOB.matches)bar.insertBefore(nav,bar.querySelector('nav.menu'));else document.body.appendChild(nav);toggle(false)}
  function toggle(on){nav.classList.toggle('open',on);btn.setAttribute('aria-expanded',String(on))}
  btn.addEventListener('click',function(){toggle(!nav.classList.contains('open'))});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))toggle(false)});
  nav.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);btn.focus()}});
  nav.addEventListener('focusout',function(e){if(e.relatedTarget&&!nav.contains(e.relatedTarget))toggle(false)});
  /* Không ghi vào lịch sử: bấm Back là về trang trước, không đi ngược qua từng mục */
  ul.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();toggle(false);
    var s=secs.filter(function(x){return x.a===a})[0],el=s?s.el:document.getElementById('main'),how=RM.matches?'instant':'smooth';
    el.setAttribute('tabindex','-1');el.focus({preventScroll:true});
    if(s)el.scrollIntoView({behavior:how,block:'start'});else scrollTo({top:0,behavior:how});
  });
  var tick=false,oy=0;
  function upd(){
    tick=false;
    nav.classList.toggle('show',jump.getBoundingClientRect().bottom<0);
    var c=null;secs.forEach(function(s){if(s.el.getBoundingClientRect().top<=innerHeight*.4)c=s});
    if(Math.abs(scrollY-oy)>40&&nav.classList.contains('open'))toggle(false);
    if(!nav.classList.contains('open'))oy=scrollY;
    if(c===cur)return;cur=c;
    links.forEach(function(a){a.removeAttribute('aria-current')});if(c)c.a.setAttribute('aria-current','location');
    num.textContent=c?c.n:'';txt.textContent=c?c.t:NAME;btn.setAttribute('aria-label',NAME+(c?': '+c.n+' '+c.t:''));
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',upd);
  MOB.addEventListener('change',put);
  btn.setAttribute('aria-label',NAME);put();upd();
  /* Dải thẻ tràn ngang màn hình chạy qua lề trái: danh sách lùi đi cho tới khi dải thẻ qua hết */
  var band=document.querySelector('.q-rail');
  if(band&&'IntersectionObserver' in window)new IntersectionObserver(function(es){nav.classList.toggle('away',es[es.length-1].isIntersecting)},{rootMargin:'-80px 0px '+-Math.max(0,innerHeight-340)+'px 0px'}).observe(band.closest('.q-marquee')||band);
})();

/* 28/12 – Bản demo BlueChain nhúng trong trang: lăn chuột hay vuốt ngang qua thì trang vẫn cuộn bình thường, bấm vào mới dùng thử được.
   Đưa chuột ra ngoài hoặc cuộn qua khỏi khung thì trở lại như cũ. */
(function(){
  var box=document.querySelector('.q-demo'),fr=box&&box.querySelector('iframe');if(!fr||!('IntersectionObserver' in window))return;
  var EN=document.documentElement.lang==='en',t;
  var b=document.createElement('button');b.type='button';b.className='q-demo-on';
  b.innerHTML='<span>'+(EN?'Click to try the demo':'Bấm để dùng thử')+'</span>';
  box.insertBefore(b,fr);fr.tabIndex=-1;
  function live(on){clearTimeout(t);box.classList.toggle('is-live',on);fr.tabIndex=on?0:-1;if(!on&&document.activeElement===fr){var sec=box.closest('.q-sec');sec.setAttribute('tabindex','-1');sec.focus({preventScroll:true})}} /* trả phím cuộn về cho trang */
  /* Safari chuyển lăn chuột thẳng cho vùng cuộn bên trong khung demo, kể cả khi có lớp phủ ở trên. Có bộ lắng nghe không passive thì Safari mới tính theo lớp phủ và cuộn trang như thường */
  b.addEventListener('wheel',function(){},{passive:false});
  b.addEventListener('click',function(){live(true);fr.focus({preventScroll:true})});
  box.addEventListener('pointerenter',function(){clearTimeout(t)});
  box.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&box.classList.contains('is-live'))t=setTimeout(function(){live(false)},500)});
  new IntersectionObserver(function(es){if(!es[es.length-1].isIntersecting)live(false)}).observe(box);
})();
