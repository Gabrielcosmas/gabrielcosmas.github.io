(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // intro
  var intro = document.getElementById('intro');
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem('gcIntro') === '1'; sessionStorage.setItem('gcIntro', '1'); } catch (e) {}
    setTimeout(function(){ intro.classList.add('done'); startHeadline(); }, (seen || reduce) ? 0 : 1100);
  } else { startHeadline(); }

  // headline word reveal
  function startHeadline(){
    var h = document.getElementById('headline'); if (!h || h.dataset.done) return; h.dataset.done = '1';
    var parts = [];
    h.childNodes.forEach(function(n){
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(function(t){ parts.push(t.trim() ? {t:t} : {s:t}); });
      else parts.push({el:n});
    });
    h.innerHTML = '';
    var words = [];
    parts.forEach(function(p){
      if (p.s) { h.appendChild(document.createTextNode(p.s)); return; }
      var w = document.createElement('span'); w.className = 'w';
      if (p.el) w.appendChild(p.el); else w.textContent = p.t;
      h.appendChild(w); words.push(w);
    });
    words.forEach(function(w,i){ setTimeout(function(){ w.classList.add('in'); }, reduce ? 0 : 120 * i); });
  }

  // scroll reveal
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold: .12, rootMargin: '0px 0px -40px 0px'}) : null;
  document.querySelectorAll('.rv').forEach(function(el, i){
    el.style.transitionDelay = ((i % 4) * 80) + 'ms';
    if (io) io.observe(el); else el.classList.add('in');
  });

  // card glow follows the pointer
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove', function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // A to Z progress line
  var fill = document.getElementById('azfill'), svc = document.getElementById('services');
  function az(){
    if (!fill || !svc) return;
    var r = svc.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * .2)));
    fill.style.width = (p * 100) + '%';
  }
  window.addEventListener('scroll', az, {passive: true}); az();

  // sliding orange highlight that follows the cursor
  document.querySelectorAll('.slide-group').forEach(function(g){
    var sl = document.createElement('span'); sl.className = 'slider'; g.insertBefore(sl, g.firstChild);
    var items = g.querySelectorAll('.sg-item'), home = g.querySelector('.sg-home') || items[0];
    function go(el){
      if (!el || !el.offsetWidth) { var vis = [].filter.call(items, function(i){ return i.offsetWidth; }); el = vis[vis.length - 1]; }
      if (!el) return;
      sl.style.width = el.offsetWidth + 'px'; sl.style.height = el.offsetHeight + 'px';
      sl.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
      items.forEach(function(i){ i.classList.toggle('on', i === el); });
      sl.classList.add('ready');
    }
    items.forEach(function(i){ i.addEventListener('pointerenter', function(){ go(i); }); i.addEventListener('focus', function(){ go(i); }); });
    g.addEventListener('pointerleave', function(){ go(home); });
    window.addEventListener('resize', function(){ go(home); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ go(home); });
    setTimeout(function(){ go(home); }, 50);
  });

  // FAQ
  document.querySelectorAll('.q button').forEach(function(b){
    b.addEventListener('click', function(){
      var q = b.parentElement, a = q.querySelector('.a'), open = q.classList.toggle('open');
      a.style.maxHeight = open ? a.scrollHeight + 'px' : '0';
    });
  });

  // dotted globe
  var cv = document.getElementById('globe');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), pts = [], N = 1400, rot = 0, visible = true;
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.39996;
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
    }
    function size(){ var d = Math.min(window.devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; }
    size(); window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(cv);
    function draw(){
      if (visible) {
        var w = cv.width, h = cv.height, R = w * .46, cx = w / 2, cy = h / 2;
        ctx.clearRect(0, 0, w, h);
        var c = Math.cos(rot), s = Math.sin(rot), tilt = .35, ct = Math.cos(tilt), st = Math.sin(tilt);
        for (var j = 0; j < N; j++) {
          var p = pts[j], x = p[0] * c - p[2] * s, z = p[0] * s + p[2] * c, y2 = p[1] * ct - z * st, z2 = p[1] * st + z * ct;
          if (z2 < 0) continue;
          var a = .25 + z2 * .75;
          ctx.fillStyle = 'rgba(255,' + Math.round(170 + 60 * z2) + ',' + Math.round(120 + 80 * z2) + ',' + a + ')';
          ctx.beginPath(); ctx.arc(cx + x * R, cy + y2 * R, (1.2 + z2 * 1.6) * (w / 900), 0, 6.283); ctx.fill();
        }
        if (!reduce) rot += .0025;
      }
      requestAnimationFrame(draw);
    }
    draw();
  }
})();
