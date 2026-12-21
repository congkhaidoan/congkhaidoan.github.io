/* Bấm ảnh có [data-zoom] để phóng to; Esc hoặc nút X để đóng.
   21/12 – Desktop: ảnh bay từ vị trí gốc ra giữa màn hình và bay về khi đóng (FLIP); nền mờ dần. */
(function(){
  var last,RM=matchMedia("(prefers-reduced-motion:reduce)"),DESK=matchMedia("(min-width:901px)");
  function anim(){return !RM.matches&&DESK.matches&&!!Element.prototype.animate}
  /* Tính transform đưa ảnh lớn về đúng khung ảnh gốc */
  function flip(im,from){
    var a=from.getBoundingClientRect(),b=im.getBoundingClientRect();if(!b.width||!a.width)return null;
    return "translate("+(a.left+a.width/2-(b.left+b.width/2))+"px,"+(a.top+a.height/2-(b.top+b.height/2))+"px) scale("+(a.width/b.width)+")";
  }
  function close(l){
    document.removeEventListener("keydown",onKey);
    var im=l.querySelector("img"),src=last&&last.querySelector("img"),t=src&&anim()?flip(im,src):null;
    if(t){
      l.classList.add("lb-pre");l.style.overflow="hidden";
      var a=im.animate([{transform:"none"},{transform:t}],{duration:420,easing:"cubic-bezier(.65,0,.35,1)",fill:"forwards"});
      a.onfinish=function(){l.remove()};
    }else l.remove();
    if(last)last.focus({preventScroll:true});
  }
  function onKey(e){if(e.key==="Escape"){var l=document.querySelector(".lb");if(l)close(l)}}
  function open(w){
    var src=w.querySelector("img");if(!src)return;last=w;
    var l=document.createElement("div");l.className="lb";l.setAttribute("role","dialog");l.setAttribute("aria-modal","true");l.setAttribute("aria-label","Ảnh phóng to");
    var im=new Image();im.src=src.currentSrc||src.src;
    if(src.srcset){var parts=src.srcset.split(",").map(function(x){return x.trim().split(" ")[0]});im.src=parts[parts.length-1]}
    im.alt=src.alt;
    /* Giữ đúng tỉ lệ ngay từ đầu để tính vị trí bay khi ảnh lớn chưa tải xong */
    if(src.naturalWidth){im.width=src.naturalWidth;im.height=src.naturalHeight;im.style.aspectRatio=src.naturalWidth+"/"+src.naturalHeight}
    var x=document.createElement("button");x.className="lb-x";x.type="button";x.setAttribute("aria-label","Đóng");
    x.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>';
    l.appendChild(im);l.appendChild(x);
    var go=anim();if(go)l.classList.add("lb-pre");
    document.body.appendChild(l);x.focus({preventScroll:true});
    if(go){
      var t=flip(im,src);
      if(t)im.animate([{transform:t},{transform:"none"}],{duration:520,easing:"cubic-bezier(.16,1,.3,1)"});
      requestAnimationFrame(function(){l.classList.remove("lb-pre")});
    }
    l.addEventListener("click",function(e){if(e.target!==im)close(l)});
    document.addEventListener("keydown",onKey);
  }
  document.querySelectorAll("[data-zoom]").forEach(function(w){
    w.tabIndex=0;w.setAttribute("role","button");w.setAttribute("aria-label","Phóng to ảnh");
    w.addEventListener("click",function(){open(w)});
    w.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open(w)}});
  });
})();
