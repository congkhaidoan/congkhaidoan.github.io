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

/* 15/12 – Nội dung case study hiện dần nhẹ khi cuộn tới (mờ + trượt lên vài px). Chạy 1 lần mỗi khối, tắt khi giảm chuyển động hoặc không có JS. */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var q=document.querySelector('.q');if(!q)return;
  var all=[].slice.call(q.querySelectorAll('.q-sec .q-sh,.q-sec>.q-g8,.q-sec>.q-g12,.q-sec>.q-p,.q-sec>.q-group,.q-sec>.q-tiles,.q-sec>figure,.q-block .q-sum,.q-block .q-group,.q-more,.z-more'));
  var vh=innerHeight,list=all.filter(function(el){
    if(el.parentElement.closest('.rv-c'))return false;
    el.classList.add('rv-c');return true;
  });
  list=list.filter(function(el){return el.getBoundingClientRect().top>vh*.9});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    var el=e.target;io.unobserve(el);el.classList.add('in');
    setTimeout(function(){el.classList.remove('rv','in')},1000);
  })},{threshold:.06,rootMargin:'0px 0px -8% 0px'});
  list.forEach(function(el){el.classList.add('rv');io.observe(el)});
})();
