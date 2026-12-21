/* 14/12 – Câu tuyên bố BlueChain: dòng nhỏ hiện từng từ, dòng lớn chỉ mờ dần. Mỗi lần xem chạy 1 lần. */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var words=document.querySelector('[data-word-reveal]'),fade=document.querySelector('[data-fade-reveal]');
  if(!words)return;
  /* Tách từng từ, giữ nguyên thẻ con (vd <em> tô màu) để chữ nhấn vẫn đúng màu khi hiện. */
  var text=words.textContent.replace(/\s+/g,' ').trim(),full=document.createElement('span'),n=0;
  full.className='sr-only';full.textContent=text;
  function split(src,dst){[].slice.call(src.childNodes).forEach(function(c){
    if(c.nodeType===3){c.textContent.split(/(\s+)/).forEach(function(w){
      if(!w)return;if(/^\s+$/.test(w)){dst.appendChild(document.createTextNode(' '));return}
      var s=document.createElement('span');s.className='wr';s.style.setProperty('--i',n++);s.textContent=w;dst.appendChild(s);
    })}else if(c.nodeType===1){var e=c.cloneNode(false);dst.appendChild(e);split(c,e)}
  })}
  var vis=document.createElement('span');vis.setAttribute('aria-hidden','true');split(words,vis);
  words.textContent='';words.appendChild(full);words.appendChild(vis);
  if(fade)fade.classList.add('fr');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2,rootMargin:'0px 0px -10% 0px'});
  io.observe(words);if(fade)io.observe(fade);
})();

/* 15/12 – Nội dung case study hiện dần nhẹ khi cuộn tới (mờ + trượt lên vài px). Chạy 1 lần mỗi khối, tắt khi giảm chuyển động hoặc không có JS. */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var q=document.querySelector('.q');if(!q)return;
  var all=[].slice.call(q.querySelectorAll('.q-sec .q-sh,.q-sec>.q-g8,.q-sec>.q-g12,.q-sec>.q-g16,.q-sec>.q-g24,.q-sec>.q-ps,.q-sec>.q-p,.q-sec>.q-group,.q-sec>.q-tiles,.q-sec>figure,.q-block .q-sum,.q-block .q-group,.q-more,.z-more'));
  /* 21/12 – Desktop: ảnh lớn và khung demo cũng hiện dần */
  if(matchMedia('(min-width:901px)').matches)all=all.concat([].slice.call(q.querySelectorAll('.q-sec>img,.q-sec>.q-demo')));
  var vh=innerHeight,list=all.filter(function(el){
    if(el.parentElement.closest('.rv-c'))return false;
    el.classList.add('rv-c');return true;
  });
  list=list.filter(function(el){return el.getBoundingClientRect().top>vh*.9});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    var el=e.target;io.unobserve(el);el.classList.add('in');
    setTimeout(function(){el.classList.remove('rv','in','rv-stg')},1500);
  })},{threshold:.06,rootMargin:'0px 0px -8% 0px'});
  /* 21/12 – Desktop: lưới thẻ (tiles, tóm tắt, card ngang) hiện từng thẻ lần lượt thay vì cả khối */
  var desk=matchMedia('(min-width:901px)').matches;
  list.forEach(function(el){
    el.classList.add('rv');
    if(desk&&el.matches('.q-tiles,.q-sum')){el.classList.add('rv-stg');[].forEach.call(el.children,function(c,i){c.style.setProperty('--si',Math.min(i,6))})}
    io.observe(el);
  });
})();
