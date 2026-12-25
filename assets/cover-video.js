/* 25/12 – Video bìa case study: tự phát không tiếng, lặp lại; nút icon bật/tắt tiếng.
   Ra khỏi màn hình hoặc sang tab khác thì tạm dừng. Khi người dùng bật "giảm chuyển động" hoặc trình duyệt chặn tự phát
   (vd iPhone ở chế độ nguồn điện thấp) thì giữ ảnh bìa và hiện thanh điều khiển có sẵn của trình duyệt. */
(function(){
  var box=document.querySelector('.q-video');if(!box)return;
  var v=box.querySelector('video'),btn=box.querySelector('.q-mute');
  if(!v||!btn||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var en=document.documentElement.lang==='en',seen=false,native=false;
  v.muted=true;v.controls=false;btn.hidden=false;

  function label(){
    var t=v.muted?(en?'Unmute video':'Bật tiếng video'):(en?'Mute video':'Tắt tiếng video');
    btn.setAttribute('aria-label',t);btn.title=t;btn.classList.toggle('is-on',!v.muted);
  }
  function fallback(){native=true;v.controls=true;btn.hidden=true}
  function play(){
    var p=v.play();if(!p)return;
    p.catch(function(e){
      if(e.name!=='NotAllowedError')return;
      if(!v.muted){v.muted=true;play()}else fallback();
    });
  }
  function sync(){if(native)return;if(seen&&!document.hidden)play();else v.pause()}

  btn.addEventListener('click',function(){v.muted=!v.muted;sync()});
  v.addEventListener('volumechange',label);label();
  new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;sync()},{threshold:.25}).observe(box);
  document.addEventListener('visibilitychange',sync);
})();
