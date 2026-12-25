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
