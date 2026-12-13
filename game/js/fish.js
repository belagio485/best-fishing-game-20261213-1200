// fish.js — the 24 species of Tide & Tackle, grouped by the 4 fishing spots.
// Each species: name, colour, base weight (kg), value per kg ($), rarity 0..1 (lower = rarer),
// depth preference (m) and the hours it bites best. All names and fish are original.
(function () {
  'use strict';
  var SPOTS = [
    { id: 'pier', name: 'Old Pier', depth: 4, desc: 'Shallow harbour water, easy bites, small fish.' },
    { id: 'reef', name: 'Coral Reef', depth: 12, desc: 'Warm reef water, bright fish, fair fights.' },
    { id: 'deep', name: 'Deep Trench', depth: 40, desc: 'Cold dark water, heavy fish, long fights.' },
    { id: 'lagoon', name: 'Night Lagoon', depth: 9, desc: 'Still black water under the moon, rare glows.' }
  ];
  var SPECIES = [
    // Old Pier
    { name: 'Dock Guppy', spot: 'pier', color: '#e8b64c', wMin: 0.05, wMax: 0.2, value: 4, rarity: 0.95, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Copper Minnow', spot: 'pier', color: '#c47b4a', wMin: 0.1, wMax: 0.4, value: 6, rarity: 0.85, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Sunny Perch', spot: 'pier', color: '#f2d24b', wMin: 0.3, wMax: 1.1, value: 9, rarity: 0.7, hours: [9, 10, 11, 12, 13, 14, 15] },
    { name: 'Rusty Crab', spot: 'pier', color: '#b5502a', wMin: 0.4, wMax: 1.4, value: 11, rarity: 0.55, hours: [6, 7, 16, 17] },
    { name: 'Pier Catfish', spot: 'pier', color: '#7a7f8c', wMin: 0.8, wMax: 3.2, value: 13, rarity: 0.35, hours: [6, 7, 8, 17] },
    { name: 'Old Bootfish', spot: 'pier', color: '#5c4a3a', wMin: 1.5, wMax: 4.0, value: 2, rarity: 0.18, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    // Coral Reef
    { name: 'Coral Clownfish', spot: 'reef', color: '#ff7a3c', wMin: 0.1, wMax: 0.3, value: 14, rarity: 0.9, hours: [9, 10, 11, 12, 13, 14, 15] },
    { name: 'Striped Sergeant', spot: 'reef', color: '#4a90d9', wMin: 0.2, wMax: 0.8, value: 16, rarity: 0.75, hours: [8, 9, 10, 11, 12, 13, 14, 15, 16] },
    { name: 'Reef Tang', spot: 'reef', color: '#3cb8a6', wMin: 0.4, wMax: 1.6, value: 18, rarity: 0.6, hours: [9, 10, 11, 12, 13, 14] },
    { name: 'Blue Parrotfish', spot: 'reef', color: '#3c7dd9', wMin: 0.8, wMax: 2.8, value: 22, rarity: 0.45, hours: [10, 11, 12, 13, 14, 15] },
    { name: 'Reef Shark Pup', spot: 'reef', color: '#8fa3b8', wMin: 1.5, wMax: 5.0, value: 26, rarity: 0.28, hours: [7, 8, 16, 17] },
    { name: 'Golden Koi', spot: 'reef', color: '#ffd76a', wMin: 2.5, wMax: 6.5, value: 34, rarity: 0.12, hours: [11, 12, 13] },
    // Deep Trench
    { name: 'Lanternfish', spot: 'deep', color: '#9fd8ff', wMin: 0.2, wMax: 0.7, value: 20, rarity: 0.85, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Stonefish', spot: 'deep', color: '#6b6b5e', wMin: 0.5, wMax: 2.0, value: 24, rarity: 0.65, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Abyss Eel', spot: 'deep', color: '#4a3c6b', wMin: 1.0, wMax: 4.5, value: 30, rarity: 0.5, hours: [6, 7, 8, 16, 17] },
    { name: 'Deep Angler', spot: 'deep', color: '#d94a6b', wMin: 1.8, wMax: 6.0, value: 38, rarity: 0.32, hours: [6, 7, 8, 9, 16, 17] },
    { name: 'Giant Squidlet', spot: 'deep', color: '#c98ad9', wMin: 3.0, wMax: 9.0, value: 46, rarity: 0.18, hours: [6, 7, 17] },
    { name: 'Leviathan Carp', spot: 'deep', color: '#2a4a6b', wMin: 6.0, wMax: 18.0, value: 60, rarity: 0.07, hours: [12, 13] },
    // Night Lagoon
    { name: 'Firefly Tetra', spot: 'lagoon', color: '#a8e05c', wMin: 0.05, wMax: 0.25, value: 18, rarity: 0.9, hours: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Moon Mothfish', spot: 'lagoon', color: '#e8e8f2', wMin: 0.2, wMax: 0.9, value: 24, rarity: 0.7, hours: [6, 7, 16, 17] },
    { name: 'Ghost Carp', spot: 'lagoon', color: '#cfd8e8', wMin: 0.6, wMax: 2.4, value: 30, rarity: 0.5, hours: [6, 7, 8, 17] },
    { name: 'Midnight Bass', spot: 'lagoon', color: '#2c3a5c', wMin: 1.2, wMax: 4.2, value: 36, rarity: 0.38, hours: [6, 7, 16, 17] },
    { name: 'Star Puffer', spot: 'lagoon', color: '#ffd24b', wMin: 1.0, wMax: 3.0, value: 44, rarity: 0.22, hours: [6, 7, 17] },
    { name: 'Lagoon Dragonfish', spot: 'lagoon', color: '#7a2ad9', wMin: 4.0, wMax: 11.0, value: 70, rarity: 0.06, hours: [6, 17] }
  ];
  function speciesForSpot(spotId) { return SPECIES.filter(function (s) { return s.spot === spotId; }); }
  function pickSpecies(spotId, hour, rand, baitBoost) {
    var pool = speciesForSpot(spotId).filter(function (s) { return s.hours.indexOf(hour) !== -1; });
    if (!pool.length) pool = speciesForSpot(spotId);
    var total = 0, i, w;
    var weights = pool.map(function (s) {
      w = s.rarity * (1 + (baitBoost || 0) * (1 - s.rarity));
      total += w; return w;
    });
    var roll = rand() * total;
    for (i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }
  function rollWeight(species, rand) {
    var w = species.wMin + rand() * (species.wMax - species.wMin);
    return Math.round(w * 10) / 10;
  }
  function priceOf(species, weightKg) { return Math.max(1, Math.round(weightKg * species.value)); }
  window.TT_FISH = { SPOTS: SPOTS, SPECIES: SPECIES, speciesForSpot: speciesForSpot, pickSpecies: pickSpecies, rollWeight: rollWeight, priceOf: priceOf };
})();
