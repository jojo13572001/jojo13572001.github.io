/* Gradient-descent background: faint contour lines of a convex loss surface,
   with small balls rolling down to the minimum. Home page only. */
(function () {
  var canvas = document.getElementById('gd-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W, H, dpr, minX, minY, contour;
  var balls = [];
  var ANGLE = -0.45, A = 1.0, B = 0.42;           // rotated elliptical bowl
  var cosA = Math.cos(ANGLE), sinA = Math.sin(ANGLE);

  function loss(x, y) {                            // convex quadratic, scaled to px
    var dx = x - minX, dy = y - minY;
    var u = (dx * cosA + dy * sinA) / (A * S());
    var v = (-dx * sinA + dy * cosA) / (B * S());
    return u * u + v * v;
  }
  function S() { return Math.max(W, H) * 0.55; }
  function grad(x, y) {
    var dx = x - minX, dy = y - minY, s = S();
    var u = (dx * cosA + dy * sinA), v = (-dx * sinA + dy * cosA);
    var gu = 2 * u / (A * A * s * s), gv = 2 * v / (B * B * s * s);
    return [gu * cosA - gv * sinA, gu * sinA + gv * cosA];
  }

  function drawContours(c) {
    c.strokeStyle = 'rgba(40,100,160,0.16)';
    c.lineWidth = 1;
    for (var k = 1; k <= 14; k++) {
      var r = Math.sqrt(k * 0.045) * S();
      c.beginPath();
      c.ellipse(minX, minY, r * A, r * B, ANGLE, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = 'rgba(70,90,140,0.35)';
    c.beginPath(); c.arc(minX, minY, 3, 0, Math.PI * 2); c.fill();
  }

  function newBall() {
    var edge = Math.random();
    var x = edge < 0.5 ? Math.random() * W : (Math.random() < 0.5 ? -10 : W + 10);
    var y = edge < 0.5 ? (Math.random() < 0.5 ? -10 : H + 10) : Math.random() * H;
    return { x: x, y: y, vx: 0, vy: 0, lr: 0.9 + Math.random() * 0.9 * 1e0,
             hue: 215 + Math.random() * 40, trail: [], life: 0 };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    minX = W * 0.72; minY = H * 0.62;
    contour = document.createElement('canvas');
    contour.width = canvas.width; contour.height = canvas.height;
    var c = contour.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawContours(c);
    var n = W < 700 ? 3 : 6;
    balls = [];
    for (var i = 0; i < n; i++) { var b = newBall(); b.life = -i * 40; balls.push(b); }
    if (reduce) { ctx.clearRect(0, 0, W, H); ctx.drawImage(contour, 0, 0, W, H); }
  }

  function step() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(contour, 0, 0, W, H);
    var s2 = S() * S();
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      b.life++;
      if (b.life < 0) continue;
      if (b.done) {
        b.trail.shift(); b.trail.shift();
        if (b.trail.length === 0) { balls[i] = newBall(); continue; }
      } else {
      var g = grad(b.x, b.y);
      b.vx = 0.9 * b.vx - b.lr * s2 * 0.0009 * g[0];   // momentum GD
      b.vy = 0.9 * b.vy - b.lr * s2 * 0.0009 * g[1];
      b.x += b.vx; b.y += b.vy;
      b.trail.push([b.x, b.y]);
      if (b.trail.length > 90) b.trail.shift();
      }
      for (var j = 1; j < b.trail.length; j++) {
        ctx.strokeStyle = 'hsla(' + b.hue + ',60%,45%,' + (0.35 * j / b.trail.length) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(b.trail[j - 1][0], b.trail[j - 1][1]);
        ctx.lineTo(b.trail[j][0], b.trail[j][1]);
        ctx.stroke();
      }
      ctx.fillStyle = 'hsla(' + b.hue + ',65%,45%,0.75)';
      ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
      var d = Math.hypot(b.x - minX, b.y - minY);
      if ((d < 8 && b.life > 60) || b.life > 900) b.done = true;
    }
    requestAnimationFrame(step);
  }

  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 150); });
  resize();
  if (!reduce) requestAnimationFrame(step);
})();
