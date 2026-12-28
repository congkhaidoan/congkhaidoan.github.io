/* Menu mobile (≤900px): nút hamburger mở menu toàn màn hình (Dự án / Tóm tắt / Hoạt động,
   mũi tên phải, vạch đứt) + nút X để đóng + nút chọn giao diện Hệ thống/Sáng/Tối. Desktop không dùng.
   Class "js" đã gắn sẵn trong <head> mỗi trang (tránh xô lệch bố cục). */
(function(){
  /* Bản tiếng Anh (trang có <html lang="en">, thư mục en/): đổi chữ do JS tạo ra */
  var EN=document.documentElement.lang==="en";
  var nav=document.querySelector('nav.menu');if(!nav)return;
  var ul=nav.querySelector('ul');if(!ul)return;
  var cur=ul.querySelector('[aria-current="page"]');
  var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m0 0-6-6m6 6-6 6"/></svg>';

  /* Nút mở */
  var b=document.createElement('button');
  b.type='button';b.className='menu-toggle';
  b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','mnav');
  b.setAttribute('aria-label',(EN?'Open menu':'Mở menu')+(cur?(EN?', current section: ':', đang ở mục ')+cur.textContent.trim():''));
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'+(cur?'<span class="menu-cur">'+cur.textContent.trim()+'</span>':'');
  nav.insertBefore(b,ul);

  /* Menu toàn màn hình */
  var m=document.createElement('div');
  m.className='mnav';m.id='mnav';m.hidden=true;
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',EN?'Main menu':'Menu chính');
  var items=[].map.call(ul.querySelectorAll('a'),function(a,i){
    var c=a.getAttribute('aria-current')?' aria-current="page"':'';
    return '<li style="--n:'+i+'"><a href="'+a.getAttribute('href')+'"'+c+'><span>'+a.textContent.trim()+'</span>'+ARROW+'</a></li>';
  }).join('');
  m.innerHTML='<i class="mnav-bg" aria-hidden="true"></i><div class="mnav-top"><div class="mnav-theme" data-theme-slot-m></div><button type="button" class="mnav-x" aria-label="'+(EN?'Close menu':'Đóng menu')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
    '<nav aria-label="'+(EN?'Pages':'Trang')+'"><ul class="mnav-list">'+items+'</ul></nav>';
  document.body.appendChild(m);
  /* Dải mỏng mép trên để thanh trạng thái iPhone cùng màu với menu (xem .mnav-edge trong mobile.css) */
  var edge=document.createElement('div');edge.className='mnav-edge';edge.hidden=true;edge.setAttribute('aria-hidden','true');
  document.body.appendChild(edge);
  var x=m.querySelector('.mnav-x'),slot=m.querySelector('[data-theme-slot-m]');
  if(window.mountThemeSeg)window.mountThemeSeg(slot);

  var root=document.documentElement,t,te;
  /* Hàng trên cùng (giao diện trái, X phải đúng chỗ nút hamburger) ngang hàng nút hamburger; menu mở lan ra từ tâm nút hamburger */
  function place(){
    var q=b.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight,r=new DOMRect(q.left+(q.width-w)/2,q.top+(q.height-h)/2,w,h); /* cỡ thật, không tính lúc nút đang thu nhỏ */
    if(r.top<0)r=new DOMRect(r.left,8,r.width,r.height); /* thanh đang trượt vào dở thì lấy vị trí khi đã đứng yên */
    var cs=getComputedStyle(m),top=m.querySelector('.mnav-top');
    top.style.marginTop=(r.top+(r.height-44)/2-parseFloat(cs.paddingTop))+'px';
    top.style.marginRight=(innerWidth-r.right-parseFloat(cs.paddingRight))+'px';
    var cx=r.left+r.width/2,cy=r.top+r.height/2;
    m.style.setProperty('--cx',cx+'px');m.style.setProperty('--cy',cy+'px');
    /* Nền tròn cỡ gốc 200px (bán kính 100), phóng tới khi phủ kín góc xa nhất */
    m.style.setProperty('--s',(Math.ceil(Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy)))+8)/100);
  }
  function open(){
    clearTimeout(t);m.classList.remove('out','go');m.hidden=false;place();root.classList.add('mnav-lock');
    requestAnimationFrame(function(){requestAnimationFrame(function(){m.classList.add('on');x.focus({preventScroll:true})})});
    root.classList.add('mnav-open');
    clearTimeout(te);te=setTimeout(function(){edge.hidden=false},120); /* chờ menu lan qua mép trên rồi mới hiện dải */
    b.setAttribute('aria-expanded','true');
  }
  /* 28/12 – Xoay máy khi menu đang mở: đặt lại tâm và cỡ nền tròn cho phủ kín màn hình mới, không chạy hiệu ứng */
  var bg=m.querySelector('.mnav-bg');
  addEventListener('resize',function(){
    if(m.hidden||!m.classList.contains('on'))return;
    bg.style.transition='none';place();void bg.offsetWidth;
    requestAnimationFrame(function(){bg.style.transition=''});
  });
  var RM=matchMedia('(prefers-reduced-motion:reduce)');
  /* Đóng: chữ trượt lên và mờ dần (mục dưới đi trước), vạch đứt rút lại, rồi menu thu tròn về nút hamburger */
  function close(back){
    if(m.hidden)return;
    clearTimeout(te);edge.hidden=true;
    m.classList.add('out');m.classList.remove('on','go');root.classList.remove('mnav-lock','mnav-open');b.setAttribute('aria-expanded','false');
    t=setTimeout(function(){m.hidden=true;m.classList.remove('out')},RM.matches?0:480);
    if(back!==false)b.focus({preventScroll:true});
  }
  /* Mục đang sáng chưa chắc là trang đang mở (trang dự án thuộc mục Dự án, trang CV thuộc mục Tóm tắt): chỉ đóng menu khi đúng là cùng một trang */
  function path(u){return new URL(u,location.href).pathname.replace(/index\.html$/,'')}
  function samePage(u){return path(u)===path(location.href)}
  /* Chọn trang khác: mục được chọn đẩy sang phải, các mục còn lại lùi đi, rồi menu tan ra để lộ trang mới (html.vt-menu trong mobile.css). Chuyển trang ngay sau nhịp phản hồi ngắn, không bắt chờ hết hiệu ứng */
  m.addEventListener('click',function(e){
    var a=e.target.closest('.mnav-list a');if(!a)return;
    if(samePage(a.href)){e.preventDefault();close(false);return}
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||RM.matches)return;
    e.preventDefault();a.parentNode.classList.add('pick');m.classList.add('go');
    setTimeout(function(){location.href=a.href},110);
  });
  b.addEventListener('click',open);
  x.addEventListener('click',function(){close()});
  document.addEventListener('keydown',function(e){
    if(m.hidden)return;
    if(e.key==='Escape'){close();return}
    if(e.key==='Tab'){ /* giữ focus trong menu khi đang mở */
      var f=m.querySelectorAll('a[href],button');var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  matchMedia('(min-width:901px)').addEventListener('change',function(q){if(q.matches){close(false);m.hidden=true}});
  /* Quay lại trang bằng nút Back (bfcache): đảm bảo menu đã đóng */
  addEventListener('pageshow',function(){m.classList.remove('on','out','go');[].forEach.call(m.querySelectorAll('.pick'),function(l){l.classList.remove('pick')});m.hidden=true;clearTimeout(te);edge.hidden=true;root.classList.remove('mnav-lock','mnav-open');b.setAttribute('aria-expanded','false')});

  /* Thanh trên cùng (mobile): tạm ẩn khi cuộn xuống đọc, hiện lại ngay khi cuộn lên hoặc về đầu trang */
  var bar=document.querySelector('.case3>aside')||nav,mob=matchMedia('(max-width:900px)'),lastY=scrollY,tick=false;
  function hide(h){bar.classList.toggle('bar-hide',h)}
  function onScroll(){
    tick=false;
    /* Chặn hai đầu trang: iPhone nảy khi cuộn quá mép, không tính là đổi hướng cuộn */
    var y=Math.min(Math.max(0,scrollY),Math.max(0,root.scrollHeight-innerHeight)),d=y-lastY;
    if(!mob.matches||!m.hidden||bar.querySelector(':focus-visible')||y<bar.offsetHeight+8){hide(false);lastY=y;return}
    if(d>6){hide(true);lastY=y}else if(d<-6){hide(false);lastY=y}
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  bar.addEventListener('focusin',function(){hide(false)});
  /* Safari iPhone chỉ áp kiểu :active (nhấn lún) khi trang có lắng nghe chạm */
  document.addEventListener('touchstart',function(){},{passive:true});
})();
