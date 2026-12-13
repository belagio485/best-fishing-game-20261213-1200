// game.js — the state machine of Tide & Tackle.
// Phases: idle -> aim (power meter) -> waiting (bobber, fish approach) -> bite
// (hook window) -> fight (hold to reel, watch tension) -> caught -> idle.
// A day runs 06:00-18:00; catches advance the clock; the shop sells gear;
// the log and the day total show what the day was worth.
(function () {
  'use strict';
  var FISH = window.TT_FISH, GEAR = window.TT_GEAR, WORLD = window.TT_WORLD;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function beep(freq, dur, type) {
    try {
      var ac = window.__ttAudio || (window.__ttAudio = new (window.AudioContext || window.webkitAudioContext)());
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch (e) { /* sound is decoration; a silent browser still plays */ }
  }
  function newState() {
    return {
      phase: 'idle', started: false, day: 1, minutes: WORLD.DAY_START,
      spotIdx: 0, coins: 25, catches: 0, dayTotal: 0, bestCatch: null,
      rodId: 'bamboo', baitId: 'bread', owned: { bamboo: true, bread: true },
      upgrades: {}, log: [], swimmers: [],
      power: 0, powerDir: 1, castDist: 0, bobberX: 520, bobberY: 340,
      biteAt: 0, biteUntil: 0, fish: null, fishSize: 26, fishColor: '#e8b64c',
      fishDist: 0, tension: 0, reeling: false, runUntil: 0, elapsed: 0,
      weather: WORLD.weatherForMinutes(WORLD.DAY_START, Math.random)
    };
  }
  function seedSwimmers(s, rand) {
    s.swimmers = [];
    for (var i = 0; i < 4; i++) {
      s.swimmers.push({
        x: 420 + rand() * 480, y: 330 + rand() * 170,
        size: 14 + rand() * 22, speed: 0.5 + rand() * 0.9,
        dir: rand() < 0.5 ? 1 : -1, color: ['#e8b64c', '#4a90d9', '#3cb8a6', '#c47b4a'][i % 4]
      });
    }
  }
  function spotOf(s) { return FISH.SPOTS[s.spotIdx]; }
  function rodOf(s) { return GEAR.rodById(s.rodId); }
  function baitOf(s) { return GEAR.baitById(s.baitId); }
  function snapThreshold(s) {
    var t = 100, u = s.upgrades;
    if (u.line1) t += 12; if (u.line2) t += 25;
    return t * rodOf(s).strength;
  }
  function reelSpeed(s) {
    var v = 1.6, u = s.upgrades;
    if (u.reel1) v *= 1.25; if (u.reel2) v *= 1.5;
    return v;
  }
  function startCast(s) {
    if (s.phase !== 'idle') return;
    s.phase = 'aim'; s.power = 0; s.powerDir = 1;
    setHint('Click / SPACE again to lock the power');
  }
  function lockCast(s, rand) {
    if (s.phase !== 'aim') return;
    var rod = rodOf(s);
    s.castDist = 4 + (s.power / 100) * rod.castMax;
    s.bobberX = 300 + s.castDist * 14;
    s.bobberY = 330 + ((s.castDist * 37) % 120);
    s.phase = 'waiting';
    var delay = WORLD.biteDelaySeconds(s.weather, baitOf(s), rand);
    s.biteAt = s.elapsed + delay; s.biteUntil = 0; s.fish = null;
    beep(300, 0.15, 'triangle');
    setHint('Waiting for a bite… watch the bobber');
  }
  function triggerBite(s, rand) {
    var sp = FISH.pickSpecies(spotOf(s).id, WORLD.hourOf(s.minutes), rand, baitOf(s).rarePull);
    var weight = FISH.rollWeight(sp, rand);
    s.fish = { species: sp, weight: weight, price: FISH.priceOf(sp, weight) };
    s.fishSize = 16 + Math.min(34, weight * 2.2);
    s.fishColor = sp.color;
    s.phase = 'bite';
    var hookBonus = s.upgrades.hook ? 0.4 : 0;
    s.biteUntil = s.elapsed + 1.2 + hookBonus;
    beep(880, 0.25, 'square');
    showEl('bite-flash');
    setHint('BITE! Click / SPACE now to hook it!');
  }
  function hookFish(s) {
    if (s.phase !== 'bite') return;
    hideEl('bite-flash');
    s.phase = 'fight';
    s.fishDist = s.castDist;
    s.tension = 25; s.runUntil = 0;
    beep(520, 0.2, 'sawtooth');
    setHint('HOLD SPACE / mouse to reel — ease off when the line screams!');
  }
  function landCatch(s) {
    var f = s.fish;
    s.catches += 1; s.coins += f.price; s.dayTotal += f.price;
    s.minutes += 20 + Math.floor(Math.random() * 25);
    if (!s.bestCatch || f.price > s.bestCatch.price) s.bestCatch = f;
    s.log.unshift({ name: f.species.name, weight: f.weight, price: f.price, rare: f.species.rarity < 0.3 });
    if (s.log.length > 6) s.log.pop();
    s.phase = 'caught';
    hideEl('tension-wrap');
    document.getElementById('catch-name').textContent = f.species.name;
    document.getElementById('catch-detail').textContent = f.weight.toFixed(1) + ' kg · $' + f.price + (f.species.rarity < 0.3 ? ' · RARE!' : '');
    showEl('catch-banner');
    beep(660, 0.3, 'sine'); setTimeout(function () { beep(880, 0.35, 'sine'); }, 140);
    refreshHud(); renderLog();
    if (s.minutes >= WORLD.DAY_END) setTimeout(endDay, 600);
  }
  function loseFish(s, why) {
    s.phase = 'idle'; s.fish = null;
    hideEl('tension-wrap'); hideEl('bite-flash');
    setHint(why === 'snap' ? 'The line snapped! A stronger rod or line helps.' : 'It got away… try a better bait.');
    refreshHud();
  }
  function endDay(s) { return function () { /* replaced by Game.endDay below */ }; }
  function update(s, dt, rand) {
    s.elapsed += dt;
    if (s.phase === 'aim') {
      s.power += s.powerDir * dt * 130;
      if (s.power >= 100) { s.power = 100; s.powerDir = -1; }
      if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
      document.getElementById('power-fill').style.width = s.power + '%';
    }
    if (s.phase === 'waiting') {
      if (s.elapsed >= s.biteAt) triggerBite(s, rand);
    }
    if (s.phase === 'bite' && s.elapsed > s.biteUntil) {
      hideEl('bite-flash'); loseFish(s, 'miss');
    }
    if (s.phase === 'fight') {
      var f = s.fish;
      var weightPull = 0.4 + f.weight * 0.12;
      if (s.elapsed > s.runUntil) {
        if (rand() < 0.012) { s.runUntil = s.elapsed + 0.8 + rand() * 0.9; beep(220, 0.2, 'sawtooth'); }
      }
      var running = s.elapsed < s.runUntil;
      if (s.reeling) {
        s.fishDist -= reelSpeed(s) * dt;
        s.tension += (running ? 55 : 26) * dt;
      } else {
        s.tension -= 34 * dt;
      }
      if (running) s.fishDist += weightPull * 1.9 * dt;
      s.tension = clamp(s.tension, 0, 200);
      if (s.tension >= snapThreshold(s)) { loseFish(s, 'snap'); return; }
      if (s.fishDist >= s.castDist + 25) { loseFish(s, 'escape'); return; }
      if (s.fishDist <= 2) { landCatch(s); return; }
      document.getElementById('tension-fill').style.width = clamp(s.tension / snapThreshold(s) * 100, 0, 100) + '%';
      document.getElementById('distance-label').textContent = 'Fish: ' + Math.max(0, s.fishDist).toFixed(1) + 'm' + (running ? ' — IT RUNS!' : '');
    }
  }
  function refreshHud() {
    var s = window.TT_GAME.state;
    document.getElementById('hud-day').textContent = 'Day ' + s.day;
    document.getElementById('hud-time').textContent = WORLD.formatTime(Math.min(s.minutes, WORLD.DAY_END));
    document.getElementById('hud-weather').textContent = s.weather.name;
    document.getElementById('hud-spot').textContent = spotOf(s).name;
    document.getElementById('hud-coins').textContent = 'Coins: ' + s.coins;
    document.getElementById('hud-catches').textContent = 'Catches: ' + s.catches;
    document.getElementById('hud-total').textContent = 'Day worth: $' + s.dayTotal;
  }
  function renderLog() {
    var s = window.TT_GAME.state;
    var list = document.getElementById('log-list');
    if (!s.log.length) { list.innerHTML = '<div class="log-empty">No catches yet — the water is waiting.</div>'; return; }
    list.innerHTML = s.log.map(function (c) {
      return '<div class="' + (c.rare ? 'log-rare' : '') + '">' + c.name + ' · ' + c.weight.toFixed(1) + 'kg · $' + c.price + '</div>';
    }).join('');
  }
  function setHint(t) { document.getElementById('hint').textContent = t; }
  function showEl(id) { document.getElementById(id).classList.remove('hidden'); }
  function hideEl(id) { document.getElementById(id).classList.add('hidden'); }
  function buyItem(s, kind, id) {
    var item = null, i;
    if (kind === 'rod') item = GEAR.rodById(id);
    if (kind === 'bait') item = GEAR.baitById(id);
    if (kind === 'up') item = GEAR.UPGRADES.filter(function (u) { return u.id === id; })[0];
    if (!item || s.coins < item.price) return false;
    if (s.owned[id]) return false;
    s.coins -= item.price; s.owned[id] = true;
    if (kind === 'rod') s.rodId = id;
    if (kind === 'bait') s.baitId = id;
    if (kind === 'up') s.upgrades[id] = true;
    refreshHud(); renderShop(); beep(740, 0.2, 'triangle');
    return true;
  }
  function renderShop() {
    var s = window.TT_GAME.state;
    document.getElementById('shop-total').textContent = '$' + s.dayTotal;
    var html = '';
    function card(kind, item, owned, equipped) {
      return '<div class="shop-item' + (owned ? ' owned' : '') + '"><b>' + item.name + '</b>' + item.desc +
        '<div class="price">' + (owned ? (equipped ? 'EQUIPPED' : 'Owned') : '$' + item.price) + '</div>' +
        (owned ? '' : '<button data-kind="' + kind + '" data-id="' + item.id + '">Buy</button>') + '</div>';
    }
    GEAR.RODS.forEach(function (r) { html += card('rod', r, !!s.owned[r.id], s.rodId === r.id); });
    GEAR.BAITS.forEach(function (b) { html += card('bait', b, !!s.owned[b.id], s.baitId === b.id); });
    GEAR.UPGRADES.forEach(function (u) { html += card('up', u, !!s.owned[u.id], false); });
    document.getElementById('shop-list').innerHTML = html;
  }
  window.TT_GAME = {
    state: newState(), rand: Math.random,
    newState: newState, seedSwimmers: seedSwimmers, startCast: startCast, lockCast: lockCast,
    hookFish: hookFish, update: update, refreshHud: refreshHud, renderLog: renderLog,
    renderShop: renderShop, buyItem: buyItem, setHint: setHint, showEl: showEl, hideEl: hideEl,
    spotOf: spotOf, rodOf: rodOf, baitOf: baitOf, snapThreshold: snapThreshold, mulberry: mulberry, beep: beep
  };
})();
