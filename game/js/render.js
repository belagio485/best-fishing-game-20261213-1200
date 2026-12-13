// render.js — draws the whole scene of Tide & Tackle on one canvas:
// sky by hour, sun, drifting clouds, layered water, the pier, the angler,
// the bent rod, the sagging line, the bobber and the fish under the surface.
(function () {
  'use strict';
  var W = 960, H = 540, HORIZON = 300;
  function skyColors(minutes) {
    if (minutes < 420) return ['#f7c873', '#e8a35c', '#7fb2d9'];   // dawn gold
    if (minutes < 960) return ['#8ec9ee', '#5aa9dd', '#2f7fb8'];   // midday blue
    if (minutes < 1020) return ['#f2a35e', '#d97b4a', '#7f6ba8'];  // dusk orange
    return ['#3a4a7a', '#2a3560', '#1a2440'];                       // evening
  }
  function drawSky(ctx, s, t) {
    var c = skyColors(s.minutes);
    var g = ctx.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, c[0]); g.addColorStop(0.6, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON);
    var sunX = 120 + (s.minutes - 360) / 720 * 720, sunY = 90 + Math.sin((s.minutes - 360) / 720 * Math.PI) * 40;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,196,0.35)';
    ctx.beginPath(); ctx.arc(sunX, sunY, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 3; i++) {
      var cx = ((t * 6 + i * 330) % 1100) - 70;
      ctx.beginPath(); ctx.ellipse(cx, 70 + i * 46, 62, 17, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawWater(ctx, s, t) {
    var g = ctx.createLinearGradient(0, HORIZON, 0, H);
    g.addColorStop(0, '#3d8fb8'); g.addColorStop(0.5, '#22688f'); g.addColorStop(1, '#123f5e');
    ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, H - HORIZON);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
    for (var r = 0; r < 5; r++) {
      var y = HORIZON + 26 + r * 42;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 24) {
        var yy = y + Math.sin(x * 0.02 + t * 1.4 + r * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (var k = 0; k < 14; k++) {
      var sx = (k * 137 + Math.floor(t * 30)) % 940 + 10;
      var sy = HORIZON + 14 + ((k * 53) % 210);
      ctx.fillRect(sx, sy, 8 + (k % 3) * 5, 2);
    }
  }
  function drawPier(ctx) {
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(0, HORIZON - 8, 240, 16);
    for (var x = 12; x < 240; x += 34) ctx.fillRect(x, HORIZON + 8, 10, 60);
    ctx.fillStyle = '#8a6242';
    ctx.fillRect(0, HORIZON - 8, 240, 5);
  }
  function drawAngler(ctx, s, t) {
    var ax = 150, ay = HORIZON - 8;
    ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 4, ay - 52); ctx.stroke();       // body
    ctx.beginPath(); ctx.moveTo(ax + 4, ay - 40); ctx.lineTo(ax + 26, ay - 58); ctx.stroke(); // arm to rod
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 12, ay); ctx.stroke();            // legs
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 14, ay); ctx.stroke();
    ctx.fillStyle = '#2c2118';
    ctx.beginPath(); ctx.arc(ax + 6, ay - 64, 10, 0, Math.PI * 2); ctx.fill();             // head
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(ax - 6, ay - 76, 24, 5);                                                  // hat
    var bend = (s.phase === 'fight') ? 0.5 + Math.sin(t * 9) * 0.08 : (s.phase === 'bite' ? 0.35 : 0.12);
    var tipX = ax + 26 + 130 * Math.cos(-0.5 - bend), tipY = ay - 58 + 130 * Math.sin(-0.5 - bend);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ax + 26, ay - 58); ctx.lineTo(tipX, tipY); ctx.stroke();
    return { x: tipX, y: tipY };
  }
  function drawLine(ctx, s, tip, t) {
    var bx = s.bobberX, by = s.bobberY;
    if (s.phase === 'idle' || s.phase === 'aim') { bx = tip.x + 40; by = tip.y + 90; }
    var midX = (tip.x + bx) / 2, midY = Math.max(tip.y, by) + 26 + Math.sin(t * 2) * 2;
    var tension = s.tension || 0;
    ctx.strokeStyle = tension > 75 ? '#ff5c5c' : (tension > 45 ? '#ffd76a' : 'rgba(240,248,255,0.9)');
    ctx.lineWidth = tension > 75 ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo(midX, midY, bx, by); ctx.stroke();
    return { x: bx, y: by };
  }
  function drawBobber(ctx, s, t) {
    if (s.phase === 'idle' || s.phase === 'aim') return;
    var bob = Math.sin(t * 3) * 2 + (s.phase === 'bite' ? Math.sin(t * 22) * 4 : 0);
    var x = s.bobberX, y = s.bobberY + bob;
    ctx.fillStyle = '#ff5c5c';
    ctx.beginPath(); ctx.arc(x, y - 4, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f8f8f8';
    ctx.beginPath(); ctx.arc(x, y + 3, 7, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 14, 3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  function drawFishShape(ctx, x, y, size, color, flip, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-size * 0.85, 0); ctx.lineTo(-size * 1.35, -size * 0.45); ctx.lineTo(-size * 1.35, size * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.arc(size * 0.55, -size * 0.08, size * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawShadows(ctx, s, t) {
    s.swimmers.forEach(function (f, i) {
      var x = f.x + Math.sin(t * f.speed + i * 2.1) * 14;
      var y = f.y + Math.cos(t * f.speed * 0.8 + i) * 4;
      drawFishShape(ctx, x, y, f.size, f.color, f.dir < 0, 0.55);
    });
  }
  function drawHookedFish(ctx, s, t) {
    if (s.phase !== 'fight' && s.phase !== 'bite') return;
    var fx = s.bobberX + Math.sin(t * 12) * 16, fy = s.bobberY + 16 + Math.abs(Math.sin(t * 6)) * 8;
    drawFishShape(ctx, fx, fy, s.fishSize || 26, s.fishColor || '#e8b64c', false, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.bobberX, s.bobberY, 12 + Math.sin(t * 10) * 4, 0, Math.PI * 2); ctx.stroke();
  }
  function render(ctx, s, t) {
    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, s, t);
    drawWater(ctx, s, t);
    drawShadows(ctx, s, t);
    drawPier(ctx);
    var tip = drawAngler(ctx, s, t);
    drawLine(ctx, s, tip, t);
    drawBobber(ctx, s, t);
    drawHookedFish(ctx, s, t);
  }
  window.TT_RENDER = { render: render, drawFishShape: drawFishShape };
})();
