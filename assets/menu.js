/* Menu mobile: thu gọn thành nút hamburger (≤900px). Desktop không dùng.
   Class "js" đã gắn sẵn trong <head> mỗi trang (tránh xô lệch bố cục). */
(function(){
  var nav=document.querySelector('nav.menu');if(!nav)return;
  var ul=nav.querySelector('ul');if(!ul)return;
  ul.id=ul.id||'menu-list';
  var cur=ul.querySelector('[aria-current="page"]');
  var b=document.createElement('button');
  b.type='button';b.className='menu-toggle';
  b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',ul.id);
  b.setAttribute('aria-label','Mở menu');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="l1" d="M4 7h16"/><path class="l2" d="M4 12h16"/><path class="l3" d="M4 17h16"/></svg>'+(cur?'<span class="menu-cur">'+cur.textContent.trim()+'</span>':'');
  nav.insertBefore(b,ul);
  function set(o){nav.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Đóng menu':'Mở menu')}
  b.addEventListener('click',function(){set(!nav.classList.contains('open'))});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){set(false);b.focus()}});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))set(false)});
  ul.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  window.matchMedia('(min-width:901px)').addEventListener('change',function(m){if(m.matches)set(false)});
})();
