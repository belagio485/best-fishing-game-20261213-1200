// main.js — boots Tide & Tackle: input, the frame loop, shop and day-end panels,
// and the ?shot= demo states used to take the entry's screenshots (real renders
// of the game's own code, pre-seeded into a mid-game moment).
(function () {
  'use strict';
  var G = window.TT_GAME, WORLD = window.TT_WORLD, FISH = window.TT_FISH;
  var canvas = document.getElementById('scene');
  var ctx = canvas.getContext('2d');
  var last = performance.now();
  function press() {
    var s = G.state;
    if (!s.started) return;
    if (!document.getElementById('catch-banner').classList.contains('hidden')) return;
    if (!document.getElementById('shop-panel').classList.contains('hidden')) return;
    if (!document.getElementById('dayend-panel').classList.contains('hidden')) return;
    if (s.phase === 'idle') { G.startCast(s); G.showEl('power-wrap'); }
    else if (s.phase === 'aim') { G.hideEl('power-wrap'); G.lockCast(s, G.rand); }
    else if (s.phase === 'bite') { G.hookFish(s); G.showEl('tension-wrap'); }
  }
  function holdStart() { G.state.reeling = true; }
  function holdEnd() { G.state.reeling = false; }
  function toggleShop() {
    var p = document.getElementById('shop-panel');
    if (p.classList.contains('hidden')) { G.renderShop(); p.classList.remove('hidden'); }
    else p.classList.add('hidden');
  }
  function closeCatch() {
    G.hideEl('catch-banner');
    var s = G.state;
    if (s.minutes >= WORLD.DAY_END) { showDayEnd(); return; }
    s.phase = 'idle';
    G.setHint('SPACE / CLICK to cast  ·  1-4 spots  ·  S shop');
    G.refreshHud();
  }
  function showDayEnd() {
    var s = G.state;
    document.getElementById('dayend-num').textContent = s.day;
    var best = s.bestCatch ? s.bestCatch.species.name + ' (' + s.bestCatch.weight.toFixed(1) + 'kg, $' + s.bestCatch.price + ')' : '—';
    document.getElementById('dayend-summary').innerHTML =
      'Catches: <b>' + s.catches + '</b><br>Day worth: <b>$' + s.dayTotal + '</b><br>Best catch: <b>' + best + '</b><br>Coins: <b>' + s.coins + '</b>';
    G.showEl('dayend-panel');
  }
  function nextDay() {
    var s = G.state;
    G.hideEl('dayend-panel');
    s.day += 1; s.minutes = WORLD.DAY_START; s.catches = 0; s.dayTotal = 0; s.bestCatch = null; s.log = [];
    s.weather = WORLD.weatherForMinutes(s.minutes, Math.random);
    s.phase = 'idle';
    G.seedSwimmers(s, G.rand);
    G.refreshHud(); G.renderLog();
    G.setHint('Day ' + s.day + ' — SPACE / CLICK to cast');
  }
  function selectSpot(i) {
    var s = G.state;
    if (s.phase !== 'idle') return;
    s.spotIdx = i;
    G.seedSwimmers(s, G.rand);
    G.refreshHud();
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var s = G.state;
    if (s.started) G.update(s, dt, G.rand);
    window.TT_RENDER.render(ctx, s, now / 1000);
    requestAnimationFrame(frame);
  }
  function seedShot(shot) {
    var s = G.state;
    s.started = true;
    document.getElementById('title-card').classList.add('hidden');
    var rand = G.mulberry(1337);
    G.seedSwimmers(s, rand);
    if (shot === 'cast') {
      s.phase = 'waiting'; s.castDist = 12; s.bobberX = 470; s.bobberY = 350;
      s.biteAt = s.elapsed + 9999; // hold the calm cast frame for the cover shot
      s.minutes = 8 * 60 + 20;
      s.log = [{ name: 'Sunny Perch', weight: 0.8, price: 7, rare: false }, { name: 'Copper Minnow', weight: 0.3, price: 2, rare: false }];
      s.catches = 2; s.dayTotal = 9; s.coins = 34;
      G.setHint('Waiting for a bite… watch the bobber');
    } else if (shot === 'fight') {
      var sp = FISH.SPECIES[10]; // Blue Parrotfish
      s.fish = { species: sp, weight: 2.4, price: 53 };
      s.fishSize = 26; s.fishColor = sp.color;
      s.phase = 'fight'; s.castDist = 16; s.bobberX = 520; s.bobberY = 350;
      s.fishDist = 9.5; s.tension = 62; s.reeling = true;
      s.minutes = 11 * 60 + 5;
      s.log = [{ name: 'Sunny Perch', weight: 0.8, price: 7, rare: false }, { name: 'Reef Tang', weight: 1.2, price: 22, rare: false }];
      s.catches = 2; s.dayTotal = 29; s.coins = 54;
      G.showEl('tension-wrap');
      document.getElementById('tension-fill').style.width = '62%';
      document.getElementById('distance-label').textContent = 'Fish: 9.5m';
      G.setHint('HOLD SPACE / mouse to reel — ease off when the line screams!');
    } else if (shot === 'catch') {
      var koi = FISH.SPECIES[11]; // Golden Koi
      s.phase = 'caught'; s.minutes = 12 * 60 + 40;
      s.log = [
        { name: 'Golden Koi', weight: 4.2, price: 143, rare: true },
        { name: 'Blue Parrotfish', weight: 2.4, price: 53, rare: false },
        { name: 'Reef Tang', weight: 1.2, price: 22, rare: false },
        { name: 'Sunny Perch', weight: 0.8, price: 7, rare: false }
      ];
      s.catches = 4; s.dayTotal = 225; s.coins = 250;
      document.getElementById('catch-name').textContent = 'Golden Koi';
      document.getElementById('catch-detail').textContent = '4.2 kg · $143 · RARE!';
      G.showEl('catch-banner');
      G.setHint('A legend! The Golden Koi is yours.');
    } else if (shot === 'shop') {
      s.phase = 'idle'; s.minutes = 15 * 60 + 10;
      s.log = [
        { name: 'Golden Koi', weight: 4.2, price: 143, rare: true },
        { name: 'Blue Parrotfish', weight: 2.4, price: 53, rare: false },
        { name: 'Reef Tang', weight: 1.2, price: 22, rare: false }
      ];
      s.catches = 3; s.dayTotal = 218; s.coins = 243;
      s.owned.fiberglass = true; s.owned.worm = true;
      G.renderShop();
      G.showEl('shop-panel');
      G.setHint('Spend the day\'s worth — S closes the shop');
    }
    G.refreshHud(); G.renderLog();
  }
  function boot() {
    var s = G.state;
    G.seedSwimmers(s, G.rand);
    G.refreshHud(); G.renderLog();
    document.getElementById('start-btn').addEventListener('click', function () {
      s.started = true;
      document.getElementById('title-card').classList.add('hidden');
      G.setHint('SPACE / CLICK to cast  ·  1-4 spots  ·  S shop');
      G.beep(440, 0.2, 'sine');
    });
    document.getElementById('catch-ok').addEventListener('click', closeCatch);
    document.getElementById('shop-close').addEventListener('click', toggleShop);
    document.getElementById('dayend-next').addEventListener('click', nextDay);
    document.getElementById('shop-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-kind]');
      if (b) G.buyItem(s, b.getAttribute('data-kind'), b.getAttribute('data-id'));
    });
    canvas.addEventListener('mousedown', function () { press(); holdStart(); });
    window.addEventListener('mouseup', holdEnd);
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); holdStart(); }
      if (e.code === 'KeyS') toggleShop();
      if (e.code === 'Digit1') selectSpot(0);
      if (e.code === 'Digit2') selectSpot(1);
      if (e.code === 'Digit3') selectSpot(2);
      if (e.code === 'Digit4') selectSpot(3);
      if (e.code === 'Escape') {
        document.getElementById('shop-panel').classList.add('hidden');
        if (!document.getElementById('catch-banner').classList.contains('hidden')) closeCatch();
      }
    });
    document.addEventListener('keyup', function (e) { if (e.code === 'Space') holdEnd(); });
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    if (shot) seedShot(shot);
    requestAnimationFrame(frame);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
