// world.js — weather, day clock and bite timing for Tide & Tackle.
// Weather cycles in blocks of the day; rain and wind slow bites but raise rare odds,
// sunshine speeds bites. The clock runs 06:00 to 18:00, one fishing day.
(function () {
  'use strict';
  var WEATHERS = [
    { id: 'sunny', name: 'Sunny', biteMul: 1.25, rareMul: 1.0, desc: 'Bright and calm — bites come fast.' },
    { id: 'cloudy', name: 'Cloudy', biteMul: 1.0, rareMul: 1.1, desc: 'Soft light, steady fishing.' },
    { id: 'rainy', name: 'Rainy', biteMul: 0.8, rareMul: 1.35, desc: 'Rain on the water — rare fish stir.' },
    { id: 'windy', name: 'Windy', biteMul: 0.9, rareMul: 1.2, desc: 'Chop on the waves, casts drift.' }
  ];
  var DAY_START = 6 * 60;   // 06:00 in minutes
  var DAY_END = 18 * 60;    // 18:00 in minutes
  function weatherForMinutes(minutes, rand) {
    // Weather changes every 3 hours, seeded by the block so a day is stable.
    var block = Math.floor((minutes - DAY_START) / 180);
    var seed = (block * 2654435761) % 1000 / 1000;
    var idx = Math.floor(seed * WEATHERS.length);
    return WEATHERS[idx];
  }
  function formatTime(minutes) {
    var h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function biteDelaySeconds(weather, bait, rand) {
    // Base 4-9s, faster with sun and good bait, slower in rain.
    var base = 4 + rand() * 5;
    return base / (weather.biteMul * bait.biteSpeed);
  }
  function hourOf(minutes) { return Math.floor(minutes / 60); }
  window.TT_WORLD = { WEATHERS: WEATHERS, DAY_START: DAY_START, DAY_END: DAY_END, weatherForMinutes: weatherForMinutes, formatTime: formatTime, biteDelaySeconds: biteDelaySeconds, hourOf: hourOf };
})();
