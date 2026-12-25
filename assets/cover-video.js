/* 25/12 – Video bìa case study: tự phát không tiếng, lặp lại. Điều khiển chỉ dùng icon: phát/tạm dừng, thanh tua, tiếng, toàn màn hình.
   Đang phát mà không thao tác thì điều khiển ẩn đi, chỉ còn nút tiếng. Ra khỏi màn hình hoặc sang tab khác thì tạm dừng.
   "Giảm chuyển động" hoặc trình duyệt chặn tự phát (vd iPhone ở chế độ nguồn điện thấp): đứng ở ảnh bìa, chờ bấm phát. */
(function(){
  var box=document.querySelector('.q-video');if(!box)return;
  var v=box.querySelector('video'),bar=box.querySelector('.q-ctl');
  if(!v||!bar||!('IntersectionObserver' in window))return;
  var bPlay=bar.querySelector('.q-play'),bMute=bar.querySelector('.q-mute'),bFull=bar.querySelector('.q-full'),
      seek=bar.querySelector('.q-seek'),time=bar.querySelector('.q-time');
  var T=document.documentElement.lang==='en'
    ?{play:'Play video',pause:'Pause video',unmute:'Unmute video',mute:'Mute video',full:'Enter full screen',exit:'Exit full screen'}
    :{play:'Phát video',pause:'Tạm dừng video',unmute:'Bật tiếng video',mute:'Tắt tiếng video',full:'Xem toàn màn hình',exit:'Thoát toàn màn hình'};
  var seen=false,held=matchMedia('(prefers-reduced-motion:reduce)').matches,resume=false,timer;
  v.muted=true;v.controls=false;bar.hidden=false;

  function set(b,on,text){b.classList.toggle('is-on',on);b.setAttribute('aria-label',text);b.title=text}
  function clock(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
  function total(){return isFinite(v.duration)?v.duration:+seek.max}
  function paint(){
    var d=total(),t=v.currentTime;
    seek.max=d;seek.value=t;seek.style.setProperty('--p',t/d*100+'%');
    time.textContent=clock(t)+' / '+clock(d);seek.setAttribute('aria-valuetext',time.textContent);
  }
  function isFull(){return (document.fullscreenElement||document.webkitFullscreenElement)===box}

  /* Điều khiển hiện khi có thao tác, tự ẩn sau 2,5 giây nếu video đang phát */
  function wake(){
    box.classList.remove('is-idle');clearTimeout(timer);
    timer=setTimeout(rest,2500);
  }
  function rest(){
    clearTimeout(timer);
    if(!v.paused&&!bar.querySelector(':focus-visible'))box.classList.add('is-idle');
  }

  function play(){
    var p=v.play();if(!p)return;
    p.catch(function(e){
      if(e.name!=='NotAllowedError')return;
      if(!v.muted){v.muted=true;play()}else{held=true;wake()}
    });
  }
  function sync(){if(seen&&!document.hidden&&!held)play();else v.pause()}
  function toggle(){held=!v.paused;if(held)v.pause();else play();wake()}

  function full(){
    if(isFull())(document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(box.requestFullscreen)box.requestFullscreen().catch(function(){});
    else if(box.webkitRequestFullscreen)box.webkitRequestFullscreen();
    else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen(); /* iPhone: trình phát của máy */
  }
  function onFull(){var f=isFull();set(bFull,f,f?T.exit:T.full);wake()}

  bPlay.addEventListener('click',toggle);
  bMute.addEventListener('click',function(){v.muted=!v.muted;wake()});
  bFull.addEventListener('click',full);
  document.addEventListener('fullscreenchange',onFull);
  document.addEventListener('webkitfullscreenchange',onFull);

  /* Tua: dừng tạm khi đang kéo, thả ra thì chạy tiếp nếu trước đó đang phát */
  seek.addEventListener('pointerdown',function(){resume=!v.paused;v.pause()});
  function drop(){if(resume){resume=false;play()}}
  seek.addEventListener('pointerup',drop);seek.addEventListener('pointercancel',drop);
  seek.addEventListener('input',function(){v.currentTime=+seek.value;paint();wake()});
  seek.addEventListener('keydown',function(e){
    var step={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[e.key];if(!step)return;
    e.preventDefault();v.currentTime=Math.max(0,Math.min(total()-.1,v.currentTime+step));paint();wake();
  });

  /* Chuột: bấm vào video để phát/tạm dừng. Cảm ứng: chạm để hiện/ẩn điều khiển. */
  var touch=false;
  box.addEventListener('pointerdown',function(e){touch=e.pointerType==='touch'});
  v.addEventListener('click',function(){
    if(!touch)toggle();else if(box.classList.contains('is-idle'))wake();else rest();
  });
  box.addEventListener('pointermove',function(e){if(e.pointerType!=='touch')wake()});
  box.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch')rest()});
  bar.addEventListener('focusin',wake);

  v.addEventListener('play',function(){set(bPlay,true,T.pause);wake()});
  v.addEventListener('pause',function(){set(bPlay,false,T.play);wake()});
  v.addEventListener('volumechange',function(){set(bMute,!v.muted,v.muted?T.unmute:T.mute)});
  v.addEventListener('timeupdate',paint);v.addEventListener('loadedmetadata',paint);
  set(bPlay,false,T.play);set(bMute,false,T.unmute);set(bFull,false,T.full);paint();

  new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;sync()},{threshold:.25}).observe(box);
  document.addEventListener('visibilitychange',sync);
})();
