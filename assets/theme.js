/* Cụm cài đặt chung: chọn giao diện + nút chuyển ngôn ngữ (25/12), đặt cạnh nhau trên menu và trong menu mobile.
   Chọn giao diện: Hệ thống (mặc định) | Sáng | Tối. Màu tối theo ZEN Kaiz PRO › Mode Colors (Semantic).
   Lưu localStorage "theme" = light | dark; không có giá trị = theo hệ thống. Script trong <head> mỗi trang áp màu trước khi vẽ. */
(function(){
  /* Bản tiếng Anh (trang có <html lang="en">, thư mục en/): đổi chữ do JS tạo ra */
  var EN=document.documentElement.lang==="en";
  var root=document.documentElement,mq=matchMedia("(prefers-color-scheme:dark)");
  function pref(){try{var t=localStorage.getItem("theme");return t==="light"||t==="dark"?t:"system"}catch(e){return"system"}}
  function apply(){var p=pref();root.dataset.theme=p==="system"?(mq.matches?"dark":"light"):p}
  var ICON={
    system:'<path d="M3.5 4.5h13a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1ZM7 16.5h6M10 13.5v3"/>',
    light:'<circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M15.3 4.7 14 6M6 14l-1.3 1.3"/>',
    dark:'<path d="M16.5 11.6A6.6 6.6 0 0 1 8.4 3.5a6.6 6.6 0 1 0 8.1 8.1Z"/>'};
  var LABEL=EN?{system:"Use system setting",light:"Light theme",dark:"Dark theme"}:{system:"Theo hệ thống",light:"Giao diện sáng",dark:"Giao diện tối"};
  var KEYS=["system","light","dark"],boxes=[];
  /* Tạo 1 nút segmented chỉ icon; mobile = bản trong menu mobile toàn màn hình (có nền trượt theo lựa chọn) */
  function make(mobile){
    var box=document.createElement("div");box.className="theme-seg"+(mobile?" seg-m":"");box.setAttribute("role","group");box.setAttribute("aria-label",EN?"Choose theme":"Chọn giao diện");
    box.innerHTML='<span class="seg-thumb" aria-hidden="true"></span>';
    KEYS.forEach(function(k){
      var b=document.createElement("button");b.type="button";b.dataset.set=k;
      b.setAttribute("aria-label",LABEL[k]);b.title=LABEL[k];
      b.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg>';
      b.addEventListener("click",function(e){set(k,e,b)});box.appendChild(b);
    });
    boxes.push(box);sync();return box;
  }
  function sync(){var p=pref();boxes.forEach(function(box){box.style.setProperty("--i",KEYS.indexOf(p));box.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.set===p))})})}
  function set(k,ev,btn){
    var rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
    try{if(k==="system")localStorage.removeItem("theme");else localStorage.setItem("theme",k)}catch(e){}
    var before=root.dataset.theme;
    /* Desktop (21/12): màu mới lan tròn từ nút vừa bấm (View Transitions). Trình duyệt không hỗ trợ thì đổi màu mờ dần như cũ. */
    if(!rm&&document.startViewTransition&&btn){
      sync();
      var desk=matchMedia("(min-width:901px) and (hover:hover)").matches;
      var r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      var rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      apply();var after=root.dataset.theme;root.dataset.theme=before;
      if(after===before)return;
      root.classList.add("vt-theme");
      var vt=document.startViewTransition(function(){root.dataset.theme=after});
      /* Mobile (27/12), iPad (28/12): chỉ hoà màu cả màn hình một lần, nhẹ hơn đổi màu từng phần tử */
      if(desk)vt.ready.then(function(){root.animate({clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+rad+"px at "+x+"px "+y+"px)"]},{duration:560,easing:"cubic-bezier(.65,0,.35,1)",pseudoElement:"::view-transition-new(root)"})}).catch(function(){});
      vt.finished.finally(function(){root.classList.remove("vt-theme")});
      return;
    }
    if(!rm){root.classList.add("theme-anim");setTimeout(function(){root.classList.remove("theme-anim")},300)}
    apply();sync();
  }
  mq.addEventListener("change",function(){if(pref()==="system")apply()});
  /* Chuyển ngôn ngữ: mở đúng trang đang xem ở bản kia. Đường dẫn ghi ở data-alt của <nav class="menu"> mỗi trang */
  var nav=document.querySelector("nav.menu"),alt=nav&&nav.dataset.alt;
  /* 26/12: một nút duy nhất, ghi ngôn ngữ đang xem; nhấn là đổi sang bản kia */
  function lang(){
    var a=document.createElement("a");a.className="lang-sw";a.href=alt;a.lang=a.hreflang=EN?"vi":"en";
    a.title=EN?"Xem bản tiếng Việt":"View in English";a.setAttribute("aria-label",EN?"EN, xem bản tiếng Việt":"VI, view in English");
    a.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.1 3.2 4.6 3.2 7.5s-1 5.4-3.2 7.5c-2.2-2.1-3.2-4.6-3.2-7.5s1-5.4 3.2-7.5Z"/></svg><b>'+(EN?"EN":"VI")+"</b>";
    return a;
  }
  /* 28/12: đổi ngôn ngữ thì mở bản kia ở đúng đoạn đang đọc. Hai bản cùng cấu trúc nên nhớ thứ tự khối đang ở đầu màn hình; lệch cấu trúc thì dùng tỉ lệ cuộn */
  function blocks(){return [].filter.call(document.querySelectorAll("main h1,main h2,main h3,main p,main li,main figure,main img,main hr"),function(n){return !n.closest("[aria-hidden=true]")&&n.offsetHeight>1})}
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a.lang-sw");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var o={to:a.pathname,r:scrollY/Math.max(1,root.scrollHeight-innerHeight)},b=blocks(),i;
    if(scrollY<80)return;
    for(i=b.length-1;i>0;i--)if(b[i].getBoundingClientRect().top<=innerHeight*.3)break;
    var q=b[i].getBoundingClientRect();o.n=b.length;o.i=i;o.f=(innerHeight*.3-q.top)/q.height;
    try{sessionStorage.setItem("lang-pos",JSON.stringify(o))}catch(x){}
  });
  (function(){
    var o;try{o=JSON.parse(sessionStorage.getItem("lang-pos"));sessionStorage.removeItem("lang-pos")}catch(x){}
    if(!o||o.to!==location.pathname)return;
    var b=blocks(),y=o.r*(root.scrollHeight-innerHeight);
    if(b.length===o.n){var q=b[o.i].getBoundingClientRect();y=scrollY+q.top+Math.min(o.f,1)*q.height+Math.max(0,o.f-1)*q.height-innerHeight*.3}
    scrollTo({top:y,behavior:"instant"});
  })();
  function prefs(mobile){var w=document.createElement("div");w.className="prefs";w.appendChild(make(mobile));if(alt)w.appendChild(lang());return w}
  /* Menu mobile (menu.js) gọi hàm này để đặt nút trong menu toàn màn hình; nếu menu.js chạy trước thì gắn vào chỗ đã chừa sẵn */
  window.mountThemeSeg=function(el){el.appendChild(prefs(true))};
  document.querySelectorAll("[data-theme-slot-m]").forEach(function(el){if(!el.firstChild)window.mountThemeSeg(el)});
  var slot=document.querySelector("[data-theme-slot]");
  if(slot){
    slot.appendChild(prefs(false));
    /* Trang dự án: bản cố định ở góc trên phải, đối xứng nút "Dự án"; case-nav.js cho hiện khi cuộn */
    var fx=prefs(false);fx.classList.add("prefs-fix");document.body.appendChild(fx);
  }
  else if(nav){var bx=prefs(false);bx.classList.add("in-menu");nav.appendChild(bx)}
  apply();sync();
})();
