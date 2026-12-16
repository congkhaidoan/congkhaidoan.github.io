/* Chọn giao diện sáng/tối (trang Electric Bird). Giá trị màu lấy từ ZEN Kaiz PRO › Mode Colors (Semantic), mode Dark. */
(function(){
  var root=document.documentElement,box=document.querySelector("[data-theme-toggle]");
  if(!box)return;
  var btns=box.querySelectorAll("button[data-set]");
  function sync(){var t=root.dataset.theme==="dark"?"dark":"light";btns.forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.set===t))})}
  function set(t){
    var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
    if(!calm){root.classList.add("theme-anim");setTimeout(function(){root.classList.remove("theme-anim")},300)}
    root.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}
    sync();
  }
  btns.forEach(function(b){b.addEventListener("click",function(){set(b.dataset.set)})});
  sync();
})();
