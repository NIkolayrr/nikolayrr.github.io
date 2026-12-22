// Each canvas and its painting share a 1672 × 941 coordinate system and crop.
// Silhouettes keep the vapor behind rooftops, fire escapes and window frames.
const skylineSky = new Path2D(`M430 0 H1298 L1296 135 1284 139 1284 157 1273 161 1273 186
  1263 190 1263 235 1247 240 1247 264 1237 267 1237 346 1220 349 1220 418
  1174 477 1141 408 1141 373 1128 356 1128 344 1118 340 1117 326 1096 328
  1095 343 1086 346 1083 372 1075 375 1074 414 1055 417 1032 440 1017 406
  975 476 925 517 901 433 873 510 873 582 430 608Z`);
const rooftops = new Path2D(`M280 440H1410V715L1394 753 1212 769 1212 740 1176 714 1139 740
  1139 828 1073 829 1073 769 1051 769 1052 815 995 818 970 780 928 775 890 839
  823 843 707 910 502 911 501 857 478 857 478 905 400 898 280 801Z`);
const courtyardSky = new Path2D(`M966 118L997 0H1132L1173 83 1206 58 1258 78 1341 247
  1332 252 1348 322 1341 328 1345 342 1394 372 1352 397 1302 390 1300 338
  1291 334 1288 298 1280 295 1270 260 1250 214 1231 245 1224 269 1210 282
  1203 328 1185 338 1180 385 1156 388 1153 409 1127 398 1129 355 1113 349
  1110 362 1041 305 1064 171 1053 160 1044 172 1032 159 1039 120 1020 108 1012 139Z`);
const loungeSky = new Path2D(`M784 0H986V272L952 289 946 228 931 150 912 232 898 286
  834 259 809 181 784 258ZM1000 0H1176V249L1159 245 1130 300 1083 280 1068 244 1043 289 1000 265Z
  M1190 0H1275L1240 128 1214 202 1214 293H1190ZM1381 0H1418L1443 184 1424 205 1381 295Z`);
const loungeView = new Path2D(`M784 281H986V604L937 618 888 670 784 713Z M1000 250H1176V574L1000 607Z
  M1190 275H1366V450L1340 465 1340 481 1311 481 1317 509 1292 509 1302 541 1273 541 1283 562 1190 571Z
  M1381 275H1470L1519 365V542H1492L1468 510 1453 510 1459 488 1431 482 1431 473 1381 450Z`);

// Build a transparent, wispy texture once. Each octave adds finer eddies.
function makeVapor() {
  const sprite = document.createElement('canvas');
  sprite.width = 384;
  sprite.height = 144;
  const ctx = sprite.getContext('2d');
  const noise = document.createElement('canvas');
  for (let scale = 1; scale <= 32; scale *= 2) {
    noise.width = 6 * scale;
    noise.height = 3 * scale;
    const source = noise.getContext('2d');
    const pixels = source.createImageData(noise.width, noise.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] = Math.random() * 255;
      pixels.data[i + 3] = 255;
    }
    source.putImageData(pixels, 0, 0);
    ctx.globalAlpha = 1 / scale ** .85;
    ctx.drawImage(noise, 0, 0, sprite.width, sprite.height);
  }

  const field = ctx.getImageData(0, 0, sprite.width, sprite.height);
  for (let i = 0; i < field.data.length; i += 4) {
    const x = (i / 4 % sprite.width) / sprite.width * 2 - 1;
    const y = Math.floor(i / 4 / sprite.width) / sprite.height * 2 - 1;
    const density = field.data[i] * 1.75 - 85;
    field.data[i + 3] = density * Math.max(0, 1 - x * x - y * y);
  }
  ctx.putImageData(field, 0, 0);
  return sprite;
}

let vapor;
const tints = new Map();
function cloud(color) {
  if (!tints.has(color)) {
    vapor ??= makeVapor();
    const sprite = vapor.cloneNode();
    const ctx = sprite.getContext('2d');
    ctx.drawImage(vapor, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, sprite.width, sprite.height);
    tints.set(color, sprite);
  }
  return tints.get(color);
}

// Overlap drifting banks at different depths. Fade at the ends of each path.
function drift(ctx, time, mask, color, x, y, width, height, period, strength) {
  ctx.save();
  ctx.clip(mask, 'evenodd');
  for (let i = 0; i < 3; i++) {
    const phase = (time / period + i / 3) % 1;
    const top = y - height * (.32 + .38 * phase + .14 * Math.sin(i * 5 + phase * 4));
    ctx.globalAlpha = strength * Math.sin(phase * Math.PI) ** 2;
    ctx.drawImage(cloud(color), x + (phase - 1) * width, top, width, height);
  }
  ctx.restore();
}

function steam(ctx, time, x, y) {
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const age = (time / 6 + i / 9) % 1;
    const size = 14 + age * 99;
    const wind = 165 * age ** 1.4;
    const rise = 117 * age + 5 * Math.sin(age * 20 + time * 1.6);
    ctx.globalAlpha = .38 * Math.sin(age * Math.PI) ** .65;
    ctx.drawImage(cloud('#eee3ff'), x + wind - size / 2, y - rise - size * .42, size, size * .85);
  }
  ctx.restore();
}

function glow(ctx, x, y, radius, color, intensity) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color + '00');
  ctx.globalAlpha = intensity;
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

function beacon(ctx, time, x, y) {
  const pulse = (.5 + .5 * Math.cos(time * 2.45)) ** 6;
  glow(ctx, x, y, 19, '#ff3420', .85 * pulse);
  glow(ctx, x, y, 5, '#ffd7aa', pulse);
}

// Leave the painted panes intact and vary only a soft halo around each light.
const windowLights = {
  skyline: [
    [1236, 481, 37], [1056, 662, 31], [1641, 415, 81],
    [1350, 840, 44], [1184, 573, 36], [899, 705, 27]
  ],
  courtyard: [
    [1073, 464, 37], [1570, 408, 82], [848, 347, 65],
    [1053, 622, 49], [1395, 818, 136], [1242, 365, 49]
  ],
  lounge: [
    [1127, 461, 34], [828, 365, 26], [1442, 324, 31],
    [1276, 472, 25], [857, 674, 32], [1226, 376, 46]
  ]
};

function cityLights(ctx, t, lights) {
  lights.forEach(([x, y, radius], i) => {
    const warmth = .075 * (.5 + .5 * Math.sin(t * (.62 + i * .06) + i * 2.4)) ** 2;
    glow(ctx, x, y, radius, '#ffa052', warmth);
  });
}

function skyline(ctx, t) {
  drift(ctx, t, skylineSky, '#a699bc', 957, 210, 650, 114, 29, .6);
  drift(ctx, t + 6, skylineSky, '#695b84', 1152, 244, 560, 113, 19, .74);
  drift(ctx, t + 12, rooftops, '#c3c4d7', 982, 737, 877, 182, 28, .5);
  steam(ctx, t, 1037, 793);
  steam(ctx, t + 2, 490, 859);
  beacon(ctx, t, 1301, 19);
  beacon(ctx, t * .8 + 1, 900, 437);
}

function courtyard(ctx, t) {
  drift(ctx, t, courtyardSky, '#361933', 1184, 176, 525, 240, 18, .8);
  drift(ctx, t + 3, courtyardSky, '#ffbac2', 1195, 283, 502, 178, 14, .51);
  beacon(ctx, t, 1249, 195);
}

function lounge(ctx, t) {
  drift(ctx, t, loungeSky, '#ff6b4d', 1030, 142, 792, 124, 26, .56);
  drift(ctx, t + 4, loungeView, '#ead3ad', 1182, 404, 932, 181, 24, .45);
  const lamp = .17 + .045 * Math.sin(t * 2.7) + .018 * Math.sin(t * 6);
  glow(ctx, 1376, 560, 193, '#ffb334', lamp);
  glow(ctx, 1376, 763, 61, '#ffe384', lamp);
  beacon(ctx, t, 931, 119);
  beacon(ctx, t + 1.4, 1069, 246);
}

const painters = { skyline, courtyard, lounge };
const scene = document.querySelector('.scenery');
const name = scene.dataset.scene;
const ctx = scene.querySelector('canvas').getContext('2d');
const toggle = document.querySelector('.motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;
let visible = false;
let frame;
let elapsed = 0;
let previous = 0;

function paint(now) {
  frame = requestAnimationFrame(paint);
  if (now - previous < 1000 / 30 - 1) return;
  elapsed += (now - previous) / 1000;
  previous = now;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  cityLights(ctx, elapsed, windowLights[name]);
  painters[name](ctx, elapsed);
}

function updateMotion() {
  toggle.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
  toggle.querySelector('.pause').hidden = paused;
  toggle.querySelector('.play').hidden = !paused;
  cancelAnimationFrame(frame);
  if (visible && !paused && !document.hidden) {
    previous = performance.now();
    frame = requestAnimationFrame(paint);
  }
}

if (ctx) {
  try {
    paused ||= sessionStorage.getItem('motion') === 'paused';
  } catch {
    // Storage may be disabled.
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
    try {
      sessionStorage.setItem('motion', paused ? 'paused' : 'playing');
    } catch {
      // The control still works for the current page.
    }
  });
  reducedMotion.addEventListener('change', event => {
    paused = event.matches;
    updateMotion();
  });
  document.addEventListener('visibilitychange', updateMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(scene);
}
