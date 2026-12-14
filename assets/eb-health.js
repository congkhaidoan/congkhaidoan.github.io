/* System Health bấm được (trang Electric Bird): bấm vào một phần của biểu đồ để lọc danh sách thiết bị. */
(function () {
  var root = document.querySelector('[data-eb-hs]');
  if (!root) return;
  var states = [
    { key: 'Active', pct: 62, color: '#2bc48a', rows: [['INV-012', 'VoltEdge Plant Security'], ['INV-047', 'SparkPoint Dalat Lam Dong'], ['PV-1180', 'NexuSphere'], ['INV-203', 'AeroIntel']] },
    { key: 'Inactive', pct: 7, color: '#c4c8ce', rows: [['INV-058', 'NexuSphere'], ['PV-2204', 'AeroIntel'], ['INV-119', 'VoltEdge Plant Security']] },
    { key: 'Shutdown', pct: 3, color: '#f26b5b', rows: [['INV-071', 'SparkPoint Dalat Lam Dong'], ['INV-072', 'SparkPoint Dalat Lam Dong']] },
    { key: 'Stand by', pct: 26, color: '#a66be8', rows: [['INV-001', 'VoltEdge Plant Security'], ['INV-014', 'SparkPoint Dalat Lam Dong'], ['INV-022', 'NexuSphere'], ['INV-031', 'AeroIntel']] },
    { key: 'Update', pct: 2, color: '#3b82f6', rows: [['INV-090', 'AeroIntel'], ['INV-091', 'NexuSphere']] }
  ];
  var bar = root.querySelector('.eb-hs-bar');
  var leg = root.querySelector('.eb-hs-leg');
  var chip = root.querySelector('.eb-hs-chip');
  var list = root.querySelector('.eb-hs-list');
  var btns = [];
  states.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'eb-hs-seg';
    b.style.flexGrow = Math.max(s.pct, 4);
    b.style.background = s.color;
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', s.key + ' ' + s.pct + '%, xem danh sách thiết bị');
    if (s.pct >= 20) b.textContent = s.pct + '%';
    b.addEventListener('click', function () { pick(i); });
    bar.appendChild(b); btns.push(b);
    var li = document.createElement('li');
    li.innerHTML = '<i style="background:' + s.color + '"></i>' + s.key + ' ' + s.pct + '%';
    leg.appendChild(li);
  });
  function pick(i) {
    var s = states[i];
    btns.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    Array.prototype.forEach.call(leg.children, function (li, j) { li.classList.toggle('on', j === i); });
    chip.style.setProperty('--c', s.color);
    chip.textContent = 'Status: ' + s.key;
    var h = '<div class="eb-hs-row eb-hs-head" role="row"><span>Thiết bị</span><span>Dự án</span><span>Trạng thái</span></div>';
    s.rows.forEach(function (r) {
      h += '<div class="eb-hs-row" role="row"><b>' + r[0] + '</b><span>' + r[1] + '</span><em style="--c:' + s.color + '">' + s.key + '</em></div>';
    });
    list.innerHTML = h;
  }
  pick(3);
})();
