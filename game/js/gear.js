// gear.js — rods, baits and upgrades sold in the Tackle Shop.
// A rod sets cast range and line strength; a bait sets bite speed and rare-fish pull;
// upgrades raise the snap threshold and reel speed. All gear is original.
(function () {
  'use strict';
  var RODS = [
    { id: 'bamboo', name: 'Bamboo Stick', price: 0, castMax: 14, strength: 1.0, desc: 'A stick, a string, a dream.' },
    { id: 'fiberglass', name: 'Fiberglass Rod', price: 40, castMax: 20, strength: 1.4, desc: '+6m cast, line 40% stronger.' },
    { id: 'carbon', name: 'Carbon Castor', price: 110, castMax: 26, strength: 1.9, desc: '+12m cast, line nearly double.' },
    { id: 'titan', name: 'Titan Trolling Rod', price: 240, castMax: 32, strength: 2.6, desc: 'Deep-water muscle, +18m cast.' },
    { id: 'storm', name: 'Stormbringer', price: 480, castMax: 38, strength: 3.4, desc: 'Laughs at storms, +24m cast.' },
    { id: 'oldman', name: "The Old Man's Rod", price: 900, castMax: 45, strength: 4.5, desc: 'Legendary. The fish tell stories about it.' }
  ];
  var BAITS = [
    { id: 'bread', name: 'Bread Crumb', price: 0, biteSpeed: 1.0, rarePull: 0, desc: 'Free, slow, honest.' },
    { id: 'worm', name: 'Wriggly Worm', price: 15, biteSpeed: 1.35, rarePull: 0.1, desc: 'Bites come 35% faster.' },
    { id: 'shrimp', name: 'Fresh Shrimp', price: 35, biteSpeed: 1.6, rarePull: 0.25, desc: 'Reef fish cannot resist.' },
    { id: 'glow', name: 'Glow Lure', price: 80, biteSpeed: 1.8, rarePull: 0.5, desc: 'Glows in the deep. Rare fish notice.' },
    { id: 'goldfly', name: 'Golden Fly', price: 160, biteSpeed: 2.1, rarePull: 0.8, desc: 'Hand-tied gold. The koi come running.' },
    { id: 'moonmoth', name: 'Moon Moth', price: 300, biteSpeed: 2.4, rarePull: 1.2, desc: 'Catches moonlight. Legends bite.' }
  ];
  var UPGRADES = [
    { id: 'line1', name: 'Braided Line I', price: 60, snapBonus: 12, desc: 'Snap threshold +12%.' },
    { id: 'line2', name: 'Braided Line II', price: 150, snapBonus: 25, desc: 'Snap threshold +25%.' },
    { id: 'reel1', name: 'Smooth Reel I', price: 70, reelBonus: 0.25, desc: 'Reel 25% faster.' },
    { id: 'reel2', name: 'Smooth Reel II', price: 180, reelBonus: 0.5, desc: 'Reel 50% faster.' },
    { id: 'hook', name: 'Barbed Hook', price: 90, hookBonus: 0.4, desc: 'Hook window +0.4s, fewer escapes.' }
  ];
  function rodById(id) { return RODS.filter(function (r) { return r.id === id; })[0] || RODS[0]; }
  function baitById(id) { return BAITS.filter(function (b) { return b.id === id; })[0] || BAITS[0]; }
  window.TT_GEAR = { RODS: RODS, BAITS: BAITS, UPGRADES: UPGRADES, rodById: rodById, baitById: baitById };
})();
