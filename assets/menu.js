/* Menu mobile (≤900px): nút hamburger mở menu toàn màn hình (Dự án / Về tôi / Hoạt động,
   mũi tên phải, vạch đứt) + nút X để đóng + nút chọn giao diện Hệ thống/Sáng/Tối. Desktop không dùng.
   Class "js" đã gắn sẵn trong <head> mỗi trang (tránh xô lệch bố cục). */
(function(){
  var nav=document.querySelector('nav.menu');if(!nav)return;
  var ul=nav.querySelector('ul');if(!ul)return;
  var cur=ul.querySelector('[aria-current="page"]');
  var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m0 0-6-6m6 6-6 6"/></svg>';

  /* Nút mở */
  var b=document.createElement('button');
  b.type='button';b.className='menu-toggle';
  b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','mnav');
  b.setAttribute('aria-label','Mở menu');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'+(cur?'<span class="menu-cur">'+cur.textContent.trim()+'</span>':'');
  nav.insertBefore(b,ul);

  /* Menu toàn màn hình */
  var m=document.createElement('div');
  m.className='mnav';m.id='mnav';m.hidden=true;
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Menu chính');
  var items=[].map.call(ul.querySelectorAll('a'),function(a){
    var c=a.getAttribute('aria-current')?' aria-current="page"':'';
    return '<li><a href="'+a.getAttribute('href')+'"'+c+'><span>'+a.textContent.trim()+'</span>'+ARROW+'</a></li>';
  }).join('');
  m.innerHTML='<div class="mnav-top"><button type="button" class="mnav-x" aria-label="Đóng menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
    '<nav aria-label="Trang"><ul class="mnav-list">'+items+'</ul></nav>'+
    '<div class="mnav-theme"><p class="cap">Giao diện</p><div data-theme-slot-m></div></div>';
  document.body.appendChild(m);
  var x=m.querySelector('.mnav-x'),slot=m.querySelector('[data-theme-slot-m]');
  if(window.mountThemeSeg)window.mountThemeSeg(slot);

  var root=document.documentElement,t;
  /* Nút X nằm đúng chỗ nút hamburger vừa bấm (trái ở trang chủ/Về tôi, phải ở trang dự án) */
  function place(){
    var r=b.getBoundingClientRect(),top=m.querySelector('.mnav-top');
    x.style.marginTop=(r.top+(r.height-44)/2-parseFloat(getComputedStyle(m).paddingTop))+'px';
    top.style.justifyContent=r.left+r.width/2<innerWidth/2?'flex-start':'flex-end';
  }
  function open(){
    clearTimeout(t);m.hidden=false;place();root.classList.add('mnav-lock');
    requestAnimationFrame(function(){requestAnimationFrame(function(){m.classList.add('on')})});
    b.setAttribute('aria-expanded','true');x.focus();
  }
  function close(back){
    if(m.hidden)return;
    m.classList.remove('on');root.classList.remove('mnav-lock');b.setAttribute('aria-expanded','false');
    t=setTimeout(function(){m.hidden=true},matchMedia('(prefers-reduced-motion:reduce)').matches?0:220);
    if(back!==false)b.focus();
  }
  b.addEventListener('click',open);
  x.addEventListener('click',function(){close()});
  m.addEventListener('click',function(e){if(e.target.closest('.mnav-list a'))close(false)});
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
  addEventListener('pageshow',function(){m.classList.remove('on');m.hidden=true;root.classList.remove('mnav-lock');b.setAttribute('aria-expanded','false')});
})();
