/* 14/12 – Câu tuyên bố BlueChain: dòng nhỏ hiện từng từ, dòng lớn chỉ mờ dần. Mỗi lần xem chạy 1 lần. */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var words=document.querySelector('[data-word-reveal]'),fade=document.querySelector('[data-fade-reveal]');
  if(!words)return;
  var text=words.textContent.trim(),full=document.createElement('span');
  full.className='sr-only';full.textContent=text;words.textContent='';words.appendChild(full);
  text.split(/\s+/).forEach(function(w,i){
    var s=document.createElement('span');s.className='wr';s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);s.textContent=w;
    if(i)words.appendChild(document.createTextNode(' '));words.appendChild(s);
  });
  if(fade)fade.classList.add('fr');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2,rootMargin:'0px 0px -10% 0px'});
  io.observe(words);if(fade)io.observe(fade);
})();
