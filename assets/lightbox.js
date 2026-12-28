/* Bấm ảnh có [data-zoom] để phóng to; Esc hoặc nút X để đóng.
   21/12 – Ảnh bay từ vị trí gốc ra giữa màn hình và bay về khi đóng (FLIP); nền mờ dần. 27/12: mobile dùng chung. */
(function(){
  /* Bản tiếng Anh (trang có <html lang="en">, thư mục en/): đổi chữ do JS tạo ra */
  var EN=document.documentElement.lang==="en";
  var last,RM=matchMedia("(prefers-reduced-motion:reduce)");
  /* [data-zoom] đặt ở khung bọc ảnh (Electric Bird) hoặc ở chính ảnh (BlueChain) */
  function pic(w){return w.matches("img")?w:w.querySelector("img")}
  function anim(){return !RM.matches&&!!Element.prototype.animate}
  /* Tính transform đưa ảnh lớn về đúng khung ảnh gốc */
  function flip(im,from){
    var a=from.getBoundingClientRect(),b=im.getBoundingClientRect();if(!b.width||!a.width)return null;
    return "translate("+(a.left+a.width/2-(b.left+b.width/2))+"px,"+(a.top+a.height/2-(b.top+b.height/2))+"px) scale("+(a.width/b.width)+")";
  }
  /* Khoá cuộn trang phía sau; bù bề rộng thanh cuộn để trang không xô ngang */
  function lock(on){
    var r=document.documentElement,w=innerWidth-r.clientWidth;
    document.body.style.paddingRight=on&&w>0?w+"px":"";r.classList.toggle("lb-open",on);
  }
  function close(l){
    document.removeEventListener("keydown",onKey);lock(false);
    var im=l.querySelector("img"),src=last&&pic(last),now="none",t=null;
    if(src&&anim()){
      /* Đóng khi ảnh còn đang bay ra: bay về từ đúng chỗ đang đứng, không giật về giữa màn hình trước */
      now=getComputedStyle(im).transform;im.getAnimations().forEach(function(a){a.cancel()});t=flip(im,src);
    }
    if(t){
      l.classList.add("lb-pre");l.style.overflow="hidden";
      var a=im.animate([{transform:now},{transform:t}],{duration:420,easing:"cubic-bezier(.65,0,.35,1)",fill:"forwards"});
      a.onfinish=function(){l.remove()};
    }else l.remove();
    if(last)last.focus({preventScroll:true});
  }
  function onKey(e){if(e.key==="Escape"){var l=document.querySelector(".lb");if(l)close(l)}
    else if(e.key==="Tab"){var x=document.querySelector(".lb-x");if(x){e.preventDefault();x.focus()}}} /* giữ focus trong khung ảnh */
  function open(w){
    var src=pic(w);if(!src)return;last=w;
    var l=document.createElement("div");l.className="lb";l.setAttribute("role","dialog");l.setAttribute("aria-modal","true");l.setAttribute("aria-label",EN?"Zoomed image":"Ảnh phóng to");
    var im=new Image();im.src=src.currentSrc||src.src;
    /* Bề rộng thật của bản ảnh lớn nhất: naturalWidth của ảnh có srcset chỉ trả về bề rộng đang hiển thị, dùng nó thì ảnh không to lên */
    var full=src.naturalWidth;
    if(src.srcset){var big=src.srcset.split(",").map(function(x){x=x.trim().split(/\s+/);return [x[0],parseInt(x[1],10)||0]}).sort(function(a,b){return b[1]-a[1]})[0];im.src=big[0];full=big[1]||full}
    im.alt=src.alt;
    /* Trong lúc ảnh lớn đang tải thì hiện tạm bản nhỏ đã có, để ảnh bay ra không bị trắng */
    im.style.background='#fff url("'+(src.currentSrc||src.src)+'") center/100% 100% no-repeat';
    /* Giữ đúng tỉ lệ ngay từ đầu để tính vị trí bay khi ảnh lớn chưa tải xong */
    if(src.naturalWidth){im.style.setProperty("--lb-w",full+"px");im.style.aspectRatio=src.naturalWidth+"/"+src.naturalHeight}
    var x=document.createElement("button");x.className="lb-x";x.type="button";x.setAttribute("aria-label",EN?"Close":"Đóng");
    x.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>';
    l.appendChild(im);l.appendChild(x);
    var go=anim();if(go)l.classList.add("lb-pre");
    lock(true);document.body.appendChild(l);x.focus({preventScroll:true});
    if(go){
      var t=flip(im,src);
      if(t)im.animate([{transform:t},{transform:"none"}],{duration:520,easing:"cubic-bezier(.16,1,.3,1)"});
      requestAnimationFrame(function(){l.classList.remove("lb-pre")});
    }
    l.addEventListener("click",function(e){if(e.target!==im)close(l)});
    document.addEventListener("keydown",onKey);
  }
  document.querySelectorAll("[data-zoom]").forEach(function(w){
    w.tabIndex=0;w.setAttribute("role","button");w.setAttribute("aria-label",(EN?"Zoom image":"Phóng to ảnh")+(w.alt?": "+w.alt:""));
    w.addEventListener("click",function(){open(w)});
    w.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open(w)}});
  });
})();
