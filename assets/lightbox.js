/* Bấm ảnh có [data-zoom] để phóng to; Esc hoặc nút X để đóng. */
(function(){
  var last;
  function close(l){l.remove();document.removeEventListener("keydown",onKey);if(last)last.focus()}
  function onKey(e){if(e.key==="Escape"){var l=document.querySelector(".lb");if(l)close(l)}}
  function open(w){
    var src=w.querySelector("img");if(!src)return;last=w;
    var l=document.createElement("div");l.className="lb";l.setAttribute("role","dialog");l.setAttribute("aria-modal","true");l.setAttribute("aria-label","Ảnh phóng to");
    var im=new Image();im.src=src.currentSrc&&src.srcset?src.srcset.split(",").pop().trim().split(" ")[0]:src.src;
    if(src.srcset){var parts=src.srcset.split(",").map(function(x){return x.trim().split(" ")[0]});im.src=parts[parts.length-1]}
    im.alt=src.alt;
    var x=document.createElement("button");x.className="lb-x";x.type="button";x.setAttribute("aria-label","Đóng");
    x.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>';
    l.appendChild(im);l.appendChild(x);document.body.appendChild(l);x.focus();
    l.addEventListener("click",function(e){if(e.target!==im)close(l)});
    document.addEventListener("keydown",onKey);
  }
  document.querySelectorAll("[data-zoom]").forEach(function(w){
    w.tabIndex=0;w.setAttribute("role","button");w.setAttribute("aria-label","Phóng to ảnh");
    w.addEventListener("click",function(){open(w)});
    w.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open(w)}});
  });
})();
