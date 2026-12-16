/* Pepe & Marina: 4 Años de Aventuras — arte y sonido procedural, sin dependencias externas. */
const canvas = document.querySelector('#game');
let ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const W = canvas.width, H = canvas.height;

const $ = (selector) => document.querySelector(selector);
const ui = {
  title: $('#title-screen'), banner: $('#level-banner'), dialog: $('#memory-dialog'), victory: $('#victory-modal'),
  play: $('#play-button'), dialogContinue: $('#dialog-continue'), restart: $('#restart-button'), closeVictory: $('#close-victory'),
  bannerYear: $('#banner-year'), bannerTitle: $('#banner-title'), bannerLocation: $('#banner-location'),
  dialogAvatar: $('#dialog-avatar'), dialogLabel: $('#dialog-label'), dialogTitle: $('#dialog-title'), dialogText: $('#dialog-text'),
  hudLevel: $('#hud-level'), hudLocation: $('#hud-location'), memoryCount: $('#memory-count'), heartFill: $('#heart-fill'),
  toast: $('#toast')
};

const COLORS = { ink: '#17233c', cream: '#fff3cf', gold: '#ffd166', pink: '#f45b79', skin: '#f1b08a', skinDark: '#bb694f', hair: '#65412f', denim: '#2c5278', white: '#f5f3df' };
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const mod = (v, n) => ((v % n) + n) % n;
// Stable world indices: never derive an object's identity from its screen position.
function tiles(cam, parallax, spacing, drawTile) {
  const offset = cam * parallax;
  const first = Math.floor(offset / spacing) - 1;
  const last = Math.ceil((offset + W) / spacing) + 1;
  for (let i = first; i <= last; i++) drawTile(Math.round(i * spacing - offset), i);
}
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const bodyBox = p => ({ x: p.x + 6, y: p.y + 8, w: p.w - 12, h: p.h - 8 });
const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const line = (x1, y1, x2, y2, color, width = 2) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
const pixelText = (text, x, y, size, color, align = 'left') => { ctx.save(); ctx.font = `${size}px "VT323", monospace`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore(); };

const LEVELS = [
  {
    year: 'AÑO 1', title: 'Donde empezó todo', location: 'PUNTA DE SAN FELIPE · CÁDIZ', sky: ['#79b9e6', '#fbdcab'], ground: '#d88766', accent: '#50a5bd', length: 7900,
    intro: 'Punta de San Felipe · Cádiz', collectibles: [
      { x: 1290, title: 'Corazón gaditano', text: '¡Cómo no recordar nuestras tardes viendo el atardecer en el Campo del Sur, donde te pedí salir!', icon: '♥', kind: 'heart' },
      { x: 3250, title: 'Carnavales de Cádiz', text: '¡De Lilo y Stitch, uno de nuestros mejores recuerdos!', icon: '✿', kind: 'costume' }
    ], obstacles: [
      { x: 1980, type: 'puddle', w: 105 }, { x: 2550, type: 'seagull', w: 82, y: 430 }, { x: 4060, type: 'puddle', w: 120 }, { x: 5090, type: 'seagull', w: 82, y: 390 }, { x: 6060, type: 'puddle', w: 118 }
    ], checkpoints: [0, 2700, 5200], finish: 7480
  },
  {
    year: 'AÑO 2', title: 'Primeras fronteras', location: 'LISBOA → STAMFORD → LONDRES', sky: ['#5b9dcc', '#f2d5a5'], ground: '#c98869', accent: '#f3cd58', length: 8500,
    intro: 'Lisboa en verano → Navidad en Londres', collectibles: [
      { x: 1700, title: 'Verano en Lisboa', text: 'Cuestas infinitas, miradores y nosotros.', icon: '✦', kind: 'pastel' },
      { x: 5520, title: 'Navidad en Stamford y Londres', text: 'Frío helador pero las mejores luces del mundo.', icon: '❄', kind: 'ornament' }
    ], obstacles: [
      { x: 1050, type: 'slope', w: 170 }, { x: 2750, type: 'snow', w: 80, y: 340 }, { x: 3920, type: 'slope', w: 180 }, { x: 4700, type: 'snow', w: 80, y: 300 }, { x: 6600, type: 'slope', w: 190 }, { x: 7190, type: 'snow', w: 90, y: 355 }
    ], checkpoints: [0, 3000, 5800], finish: 8120
  },
  {
    year: 'AÑO 3', title: 'Música y Luces', location: 'METROPOLITANO · MADRID', sky: ['#111840', '#4b1f63'], ground: '#24234e', accent: '#fa8b4e', length: 8200,
    intro: 'Madrid · Mayo y otra Navidad', collectibles: [
      { x: 2240, title: 'Una noche de música', text: 'Mayo en Madrid viendo a Ed Sheeran en el Metropolitano. ¡Día inolvidable!', icon: '♫', kind: 'ticket' },
      { x: 5950, title: 'Otra Navidad juntos', text: 'Otra Navidad más sumando tradición y viendo luces juntos.', icon: '★', kind: 'star' }
    ], obstacles: [
      { x: 1530, type: 'speaker', w: 115 }, { x: 3170, type: 'speaker', w: 115 }, { x: 4300, type: 'speaker', w: 115 }, { x: 6850, type: 'speaker', w: 115 }, { x: 7540, type: 'speaker', w: 115 }
    ], checkpoints: [0, 2800, 5600], finish: 7860
  },
  {
    year: 'AÑO 4', title: 'La Gran Ruta Europea', location: 'PISA → BARI → MORSKIE OKO', sky: ['#162c58', '#7cc5d7'], ground: '#a8d7dc', accent: '#f5c955', length: 11200,
    intro: 'Interrail · Erasmus · Nieve en Polonia', collectibles: [
      { x: 1550, title: 'Billete de Interrail', text: 'Sobrevivimos a dormir en el aeropuerto de Pisa, aunque con algunos lloros por el camino...', icon: '▣', kind: 'ticket' },
      { x: 4000, title: 'El verano de nuestras vidas', text: 'De Budapest al Lago Bled y Split: el verano de nuestras vidas.', icon: '⌁', kind: 'boat' },
      { x: 6920, title: 'Erasmus en Bari', text: 'Dan igual los kilómetros: nada nos separará.', icon: '✈', kind: 'plane' },
      { x: 9000, title: 'Magia en Zakopane', text: 'Cracovia, Varsovia y el lago helado Morskie Oko. ¡Vaya frío y vaya magia!', icon: '❄', kind: 'snowflake' }
    ], obstacles: [
      { x: 2080, type: 'clock', w: 94 }, { x: 2940, type: 'suitcase', w: 100 }, { x: 6180, type: 'suitcase', w: 100 }, { x: 7550, type: 'suitcase', w: 100 }, { x: 8450, type: 'snowball', w: 82 }, { x: 9700, type: 'snowball', w: 82 }
    ], checkpoints: [0, 3400, 7000, 9000], finish: 10600
  }
];

const ROUTES = [
  [[0, 'Punta de San Felipe', 'Sigue los corazones y salta hasta los recuerdos.', drawPunta],
    [2900, 'Carnaval de Cádiz', 'Un disfraz, el Falla y una ciudad de fiesta.', drawCarnaval]],
  [[0, 'Lisboa · los miradores', 'Las cuestas y los toldos se pueden pisar.', drawLisboa],
    [3800, 'Stamford y Londres', 'La nieve frena un poco. Busca las luces.', drawLondres]],
  [[0, 'Madrid · Metropolitano', 'Sube a las tarimas. Las ondas solo te empujan.', drawEstadio],
    [5000, 'Nuestra Navidad', 'De las luces del concierto a las del árbol.', drawNavidad]],
  [[0, 'Pisa · empieza el Interrail', 'El reloj es de la estación. No hace daño.', drawPisa],
    [2300, 'Berlín · Praga · Viena', 'Maletas en movimiento: salta o usa las pasarelas.', drawPuentes],
    [3700, 'Budapest · Bled · Split', 'Un paseo de madera junto al lago.', drawBled],
    [6000, 'Bari · siempre voy a verte', 'Palmeras, mar y otro reencuentro.', drawBari],
    [8300, 'Polonia · Morskie Oko', 'Salta las bolas de nieve. El cofre está cerca.', drawNieve]]
];
function routeAt(index, x) {
  return ROUTES[index].reduce((current, route) => x >= route[0] ? route : current, ROUTES[index][0]);
}

class AudioController {
  constructor() { this.context = null; this.enabled = true; }
  start() { if (!this.context) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.context = new AC(); } if (this.context?.state === 'suspended') this.context.resume(); }
  tone(freq, duration = .1, type = 'square', volume = .035, delay = 0) {
    if (!this.context || !this.enabled) return;
    const now = this.context.currentTime + delay, osc = this.context.createOscillator(), gain = this.context.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now); gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    osc.connect(gain); gain.connect(this.context.destination); osc.start(now); osc.stop(now + duration);
  }
  jump() { this.tone(330, .07); this.tone(520, .09, 'square', .028, .06); }
  collect() { this.tone(620, .08); this.tone(880, .12, 'square', .035, .08); }
  hit() { this.tone(150, .15, 'sawtooth', .035); this.tone(95, .18, 'sawtooth', .025, .08); }
  win() { [523, 659, 784, 1047, 1319].forEach((n, i) => this.tone(n, .18, 'square', .04, i * .12)); }
}

class Player {
  constructor() { this.w = 38; this.h = 74; this.reset(180); this.costume = false; this.invincible = 0; this.face = 1; this.t = 0; }
  reset(x) { this.x = x; this.y = 446; this.vx = 0; this.vy = 0; this.grounded = true; this.coyote = .1; this.jumpBuffer = 0; this.surfaceY = 520; }
  update(dt, input, level) {
    const left = input.left, right = input.right;
    if (left) this.vx -= 1150 * dt; if (right) this.vx += 1150 * dt;
    if (!left && !right) this.vx *= Math.pow(.001, dt);
    this.vx = clamp(this.vx, -260, 260); if (Math.abs(this.vx) > 20) this.face = this.vx > 0 ? 1 : -1; this.t += dt * Math.abs(this.vx) / 28;
    this.coyote = this.grounded ? .1 : Math.max(0, this.coyote - dt);
    this.jumpBuffer = input.jumpPressed ? .13 : Math.max(0, this.jumpBuffer - dt);
    if (this.jumpBuffer > 0 && this.coyote > 0) { this.vy = -700; this.grounded = false; this.coyote = 0; this.jumpBuffer = 0; audio.jump(); }
    const prev = this.y + this.h; this.grounded = false;
    this.vy += 1500 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    let floor = 520;
    for (const q of level.platforms) if (this.vy >= 0 && prev <= q.y + 4 && this.y + this.h >= q.y && this.x + this.w - 6 > q.x && this.x + 6 < q.x + q.w) floor = Math.min(floor, q.y);
    for (const ramp of level.obstacles.filter(o => o.type === 'slope')) {
      const foot = this.x + this.w / 2;
      if (foot >= ramp.x && foot <= ramp.x + ramp.w && this.vy >= 0) {
        const surface = 520 - (foot - ramp.x) / ramp.w * 80;
        if (prev <= surface + 14) floor = Math.min(floor, surface);
      }
    }
    this.surfaceY = floor;
    if (this.y + this.h >= floor) { this.y = floor - this.h; this.vy = 0; this.grounded = true; }
    this.x = clamp(this.x, 40, level.finish + 160);
    if (this.invincible > 0) this.invincible -= dt;
  }
  draw(camera) { if (this.invincible > 0 && Math.floor(this.invincible * 14) % 2 === 0) return; drawCharacter(this.x - camera, this.y, 'pepe', this.costume, this); }
}

class Partner {
  constructor() { this.w = 38; this.h = 74; this.costume = false; this.reset(100, 446); }
  reset(x, y) { this.x = x; this.y = y; this.face = 1; this.t = 0; this.moving = false; this.grounded = true; this.trail = []; this.elapsed = 0; this.surfaceY = 520; }
  update(dt, player) {
    this.elapsed += dt;
    this.trail.push({ time: this.elapsed, x: player.x, y: player.y, grounded: player.grounded, surfaceY: player.surfaceY, face: player.face, moving: Math.abs(player.vx) > 20, t: player.t });
    while (this.trail.length > 1 && this.trail[1].time <= this.elapsed - .3) this.trail.shift();
    if (this.elapsed >= .3) {
      const step = this.trail[0];
      let targetX = step.x;
      if (!step.moving && step.grounded) {
        const beside = step.x - step.face * 54;
        const supported = Math.abs(step.y + this.h - 520) < 1 || level.data.platforms.some(p => Math.abs(p.y - step.y - this.h) < 1 && beside + this.w - 6 > p.x && beside + 6 < p.x + p.w);
        if (supported) targetX = beside;
      }
      this.x += (targetX - this.x) * Math.min(1, dt * 24);
      this.y = step.y; this.grounded = step.grounded; this.surfaceY = step.surfaceY;
      this.face = step.face; this.moving = step.moving; this.t = step.t;
    }
  }
  draw(camera) { drawCharacter(this.x - camera, this.y, 'marina', this.costume, this); }
}

class Collectible {
  constructor(data) { Object.assign(this, data); this.collected = false; this.bob = mod(data.x, 6); }
  update(dt) { this.bob += dt * 3; }
  draw(camera) {
    if (this.collected) return; const x = this.x - camera, y = this.cy + Math.sin(this.bob) * 9;
    ctx.save(); ctx.shadowColor = '#ffe58c'; ctx.shadowBlur = 12; drawMemoryIcon(this.kind, this.icon, x, y); ctx.restore();
    rect(x - 55, y - 43, 110, 22, '#21354e');
    pixelText('RECUERDO', x, y - 32, 14, '#ffe29b', 'center');
    rect(x - 22, y + 22, 44, 3, 'rgba(255,244,185,.35)');
  }
}

class Obstacle {
  constructor(data) { Object.assign(this, data); this.origin = data.x; this.base = data.y; this.elapsed = 0; this.direction = 1; }
  update(dt) {
    this.elapsed += dt;
    if (this.base !== undefined) this.y = this.base + Math.sin(this.elapsed * 2 + this.origin) * 10;
    if (this.type === 'suitcase' || this.type === 'snowball') {
      const speed = this.type === 'snowball' ? 1.4 : 1;
      this.x = this.origin + Math.sin(this.elapsed * speed) * 65;
      this.direction = Math.cos(this.elapsed * speed) >= 0 ? 1 : -1;
    }
  }
  box() {
    const x = this.x, y = this.y, w = this.w;
    const boxes = { puddle: [x + 10, 508, w - 20, 12], seagull: [x + 16, y - 8, 44, 12], snow: [x + 10, y - 25, 50, 50], suitcase: [x + 12, 476, 68, 42], snowball: [x + 16, 474, 50, 46] };
    const b = boxes[this.type];
    return b ? { x: b[0], y: b[1], w: b[2], h: b[3] } : null;
  }
  wave() {
    const phase = this.elapsed % 3.8;
    return this.type === 'speaker' && phase > 1.3 && phase < 3.4 ? { x: this.x + 74 + (phase - 1.3) * 100, y: 481, w: 18, h: 38 } : null;
  }
  draw(camera, level) {
    const x = this.x - camera, y = this.y ?? 520;
    if (this.type === 'puddle') { ctx.fillStyle = '#5b7fa0'; ctx.beginPath(); ctx.ellipse(x + this.w / 2, 519, this.w / 2, 13, 0, 0, Math.PI * 2); ctx.fill(); line(x + 16, 517, x + this.w - 24, 517, '#a6d9e0', 3); }
    if (this.type === 'seagull') { line(x, y, x + 20, y - 10, '#fff3df', 4); line(x + 20, y - 10, x + 40, y, '#fff3df', 4); line(x + 39, y, x + 58, y - 8, '#fff3df', 4); line(x + 58, y - 8, x + 76, y, '#fff3df', 4); }
    if (this.type === 'slope') { ctx.fillStyle = '#e5b277'; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x + this.w, 520); ctx.lineTo(x + this.w, 440); ctx.closePath(); ctx.fill(); line(x, 520, x + this.w, 440, '#fff1be', 4); }
    if (this.type === 'snow') { pixelText('❄', x + 32, y, 35, '#f4ffff', 'center'); }
    if (this.type === 'speaker') { rect(x, 462, 74, 58, '#24243f'); rect(x + 9, 471, 56, 38, '#0f142d'); ctx.fillStyle = '#dc6a95'; ctx.beginPath(); ctx.arc(x + 37, 490, 15, 0, Math.PI * 2); ctx.fill(); [0, 1, 2].forEach(i => { ctx.strokeStyle = `rgba(255,146,209,${.35 - i * .08})`; ctx.beginPath(); ctx.arc(x + 38, 490, 38 + i * 18, -.7, .7); ctx.stroke(); }); }
    if (this.type === 'clock') {
      rect(x + 39, 320, 6, 200, '#577184');
      ctx.fillStyle = '#f9dfa1'; ctx.beginPath(); ctx.arc(x + 42, 327, 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#36546e'; ctx.lineWidth = 5; ctx.stroke();
      line(x + 42, 327, x + 42, 310, '#36546e', 3); line(x + 42, 327, x + 56, 335, '#36546e', 3);
      rect(x - 36, 370, 156, 42, '#234a61'); pixelText('ESTACIÓN →', x + 42, 391, 18, '#e6f4f3', 'center');
    }
    if (this.type === 'suitcase') { rect(x + 8, 472, 76, 46, '#e78c55'); rect(x + 16, 480, 60, 30, '#ffc264'); rect(x + 38, 465, 18, 8, '#e78c55'); rect(x + 44, 480, 4, 30, '#d56d4f'); }
    if (this.type === 'snowball') { ctx.fillStyle = '#f4ffff'; ctx.beginPath(); ctx.arc(x + 41, 499, 28, 0, Math.PI * 2); ctx.fill(); rect(x + 20, 485, 16, 4, '#a5dbe6'); }
    if (this.type === 'suitcase' || this.type === 'snowball') {
      rect(x + 7, 527, this.w - 14, 4, '#f45b79');
      pixelText(this.direction > 0 ? '→' : '←', x + this.w / 2, 447, 24, '#f45b79', 'center');
      if (this.type === 'suitcase') { rect(x + 17, 513, 10, 7, '#283747'); rect(x + 67, 513, 10, 7, '#283747'); }
    }
    if (this.type === 'speaker') {
      const wave = this.wave();
      if (wave) { ctx.strokeStyle = '#7ce5ee'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(wave.x - camera, 501, 18, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
      else pixelText('♪', x + 37, 441, 24, '#ffd166', 'center');
    }
  }
}

class Level {
  constructor(data) { this.data = data; this.collectibles = data.collectibles.map(c => new Collectible(c)); this.obstacles = data.obstacles.map(o => new Obstacle(o)); this.checkpoint = 0; this.hearts = data.hearts.map(h => ({ ...h, got: false })); this.foes = data.foes.map(f => ({ ...f, x0: f.x, t: mod(f.x, 6), defeated: false, pop: 0 })); this.zone = null; }
  update(dt) { this.collectibles.forEach(c => c.update(dt)); this.obstacles.forEach(o => o.update(dt)); }
  draw(camera) { drawBackground(this.data, camera); this.drawExtras(camera); this.obstacles.forEach(o => o.draw(camera, this.data)); this.foes.forEach(f => drawFoe(f, camera)); this.collectibles.forEach(c => c.draw(camera)); this.drawFinish(camera); }
  drawExtras(cam) {
    const d = this.data;
    d.platforms.forEach(q => drawPlatform(q, cam, LEVELS.indexOf(d)));
    this.hearts.forEach((h, i) => { if (!h.got) pixelText('♥', h.x - cam, h.y + Math.sin(tm() * 3 + i) * 4, 26, COLORS.pink, 'center'); });
    d.signs.forEach(s => drawSign(s, cam));
    d.checkpoints.filter(x => x > 0).forEach(x => {
      const sx = x - cam, saved = x <= this.checkpoint;
      rect(sx, 421, 5, 99, '#c3d6d2'); rect(sx + 5, 423, 62, 33, saved ? '#38796b' : '#385875');
      pixelText(saved ? '♥' : '⚑', sx + 35, 440, 23, '#fff3cf', 'center');
      if (Math.abs(player.x - x) < 150) pixelText(saved ? 'GUARDADO' : 'DESCANSO', sx + 32, 404, 14, '#fff3cf', 'center');
    });
    if (d === LEVELS[0]) { const ix = 420 - cam; drawIrene(ix, 446); if (player.x < 850) {
      const bx = clamp(ix - 160, 16, W - 420);
      rect(bx, 256, 400, 110, '#fff8e2'); rect(clamp(ix + 20, bx + 8, bx + 380), 366, 16, 14, '#fff8e2');
      pixelText('IRENE', bx + 200, 274, 14, '#8e675a', 'center');
      pixelText('Esa es Marina, una amiga mía', bx + 200, 299, 16, '#17233c', 'center');
      pixelText('a la que le has gustado.', bx + 200, 323, 16, '#17233c', 'center');
      pixelText('Aquí empieza vuestra aventura.', bx + 200, 347, 17, '#17233c', 'center');
    } }
  }
  drawFinish(camera) {
    const x = this.data.finish - camera; if (this.data === LEVELS[3]) drawChest(x, 453); else { rect(x, 350, 8, 170, '#fff2bf'); rect(x + 8, 355, 120, 52, '#223d62'); pixelText('SIGUIENTE', x + 67, 371, 15, '#fff3cf', 'center'); pixelText('AÑO →', x + 67, 390, 15, COLORS.gold, 'center'); }
    const missing = this.collectibles.filter(c => !c.collected).length;
    if (missing && Math.abs(player.x - this.data.finish) < 600) {
      rect(x - 100, 274, 290, 44, '#21354e');
      pixelText(`← ${missing} recuerdo${missing > 1 ? 's' : ''} pendiente${missing > 1 ? 's' : ''}`, x + 45, 296, 17, '#ffdc86', 'center');
    }
  }
}

class UI {
  showTitle() { ui.title.classList.add('visible'); $('#hud').style.display = 'none'; $('#touch-controls').style.display = 'none'; $('#game-actions').style.display = 'none'; }
  hideTitle() { ui.title.classList.remove('visible'); $('#hud').style.display = 'flex'; $('#touch-controls').style.display = 'flex'; $('#game-actions').style.display = 'flex'; }
  banner(level) { ui.bannerYear.textContent = level.year; ui.bannerTitle.textContent = level.title; ui.bannerLocation.textContent = level.intro; ui.banner.classList.add('visible'); }
  memory(item) { ui.dialogAvatar.textContent = item.icon; ui.dialogLabel.textContent = item.kind === 'costume' ? 'DISFRAZ ESPECIAL' : 'RECUERDO ENCONTRADO'; ui.dialogTitle.textContent = item.title; ui.dialogText.textContent = item.text; ui.dialog.classList.add('visible'); }
  update(data, collected) { ui.hudLevel.textContent = currentLevelIndex + 1; ui.hudLocation.textContent = routeAt(currentLevelIndex, player.x)[1].toUpperCase(); ui.memoryCount.textContent = `Recuerdos ${collected}/${data.collectibles.length} · ♥ ${hearts}`; ui.heartFill.style.width = `${clamp(player.x / data.finish * 100, 0, 100)}%`; }
  toast(message) { ui.toast.textContent = message; ui.toast.classList.add('show'); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2200); }
}

LEVELS.forEach(d => {
  const li = LEVELS.indexOf(d);
  d.platforms = []; d.hearts = [];
  // Distinct, reachable routes. Top edges share the collision coordinates.
  const layouts = [
    [[-290, 460, 110], [-155, 402, 100], [-40, 350, 120], [150, 425, 125]],
    [[-330, 455, 150], [-155, 395, 120], [-40, 345, 160], [170, 415, 150]],
    [[-300, 455, 140], [-140, 385, 110], [-15, 320, 140], [180, 400, 140]],
    [[-300, 450, 140], [-145, 390, 115], [-20, 330, 140], [170, 420, 150]]
  ];
  d.collectibles.forEach(c => {
    const layout = layouts[li]; c.cy = layout[2][1] - 34;
    layout.forEach(([dx, y, w], i) => {
      d.platforms.push({ x: c.x + dx, y, w, kind: 'route' });
      if (i !== 2) d.hearts.push({ x: c.x + dx + w / 2, y: y - 34 });
    });
  });
  d.obstacles.forEach(o => {
    if (o.type === 'slope') d.platforms.push({ x: o.x + o.w, y: 440, w: 140, kind: 'terrace' });
    if (o.type === 'speaker') d.platforms.push({ x: o.x, y: 462, w: 74, kind: 'speaker' });
    if (o.type === 'suitcase' || o.type === 'snowball') {
      // An elevated alternative; keep it separate from memory staircases.
      if (!d.platforms.some(p => p.x < o.x + 300 && p.x + p.w > o.x - 190)) {
        d.platforms.push({ x: o.x - 180, y: 452, w: 100 }, { x: o.x - 50, y: 380, w: 200 }, { x: o.x + 180, y: 452, w: 100 });
        d.hearts.push({ x: o.x + 50, y: 346 });
      }
    }
  });
  if (li === 3) d.platforms.push({ x: 4460, y: 458, w: 290, kind: 'boat' });
  d.platforms.sort((a, b) => a.y - b.y);
  d.signs = ROUTES[li].map(([x, title]) => ({ x: Math.max(570, x + 140), title, detail: 'SIGUE LA RUTA →', style: 'place' }));
  const instructions = {
    puddle: ['MAREA BAJA', 'El agua frena · salta'], seagull: ['GAVIOTAS', '¡Evita tocarlas!'], slope: ['MIRADOR ↑', 'Puedes subir la cuesta'], snow: ['VIENTO', 'Sigue avanzando'],
    speaker: ['ZONA DE SONIDO', 'Salta las ondas azules'], suitcase: ['MALETAS RODANDO', 'Salta o sube a la pasarela'], snowball: ['BOLAS DE NIEVE', 'Salta o usa los escalones']
  };
  const seen = new Set();
  d.obstacles.forEach(o => {
    if (!seen.has(o.type) && instructions[o.type]) {
      const [title, detail] = instructions[o.type];
      d.signs.push({ x: o.x - 270, title, detail, style: ['seagull', 'suitcase', 'snowball'].includes(o.type) ? 'danger' : 'hint' }); seen.add(o.type);
    }
  });
  d.foes = makeFoes(d, li);
  if (d.foes.length) d.signs.push({ x: d.foes[0].x - 250, title: '¡CUIDADO AL CRUZAR!', detail: 'Esquívalos o salta encima', style: 'danger' });
  for (let x = 650, i = 0; x < d.finish - 250; x += 230, i++) if (!d.platforms.some(q => Math.abs(q.x - x) < 340) && !d.obstacles.some(o => Math.abs(o.x - x) < 170)) d.hearts.push({ x, y: 450 - 80 * Math.abs(Math.sin(i * .7)) });
});
const audio = new AudioController(), uiController = new UI();
const player = new Player(), partner = new Partner();
let currentLevelIndex = 0, level = new Level(LEVELS[0]), gameState = 'title', camera = 0, dialogItem = null, misses = 0, confetti = [], lastTime = 0, hearts = 0, bannerWait = 0, ireneIntroduced = false;
let simulationTime = 0, costumeTime = 0, pushCooldown = 0, completed = false, pausedState = null;
const input = { left: false, right: false, jump: false, jumpPressed: false };

function clearInput() { input.left = input.right = input.jump = input.jumpPressed = false; document.querySelectorAll('.touch-button').forEach(b => b.classList.remove('pressed')); }
function setLevel(index, startPlaying = false) {
  clearInput(); currentLevelIndex = index; level = new Level(LEVELS[index]); player.reset(180); player.invincible = 0;
  partner.reset(95, player.y); player.costume = partner.costume = false;
  camera = 0; misses = 0; hearts = 0; costumeTime = 0; pushCooldown = 0; completed = false; pausedState = null;
  confetti = []; ireneIntroduced = false; dialogItem = null;
  ui.dialog.classList.remove('visible'); ui.victory.classList.remove('visible'); ui.banner.classList.remove('visible');
  $('#pause-screen').classList.remove('visible'); uiController.update(level.data, 0);
  document.querySelectorAll('.level-button').forEach(b => b.classList.toggle('selected', Number(b.dataset.level) === index));
  if (startPlaying) begin(); else { gameState = 'title'; uiController.showTitle(); }
}
function begin() { clearInput(); audio.start(); uiController.hideTitle(); uiController.banner(LEVELS[currentLevelIndex]); gameState = 'banner'; bannerWait = 1.8; }
function respawn() {
  if (player.invincible > 0) return;
  misses++; audio.hit(); player.reset(level.checkpoint ? level.checkpoint + 24 : 180); player.invincible = 2;
  partner.reset(player.x - 65, player.y); camera = clamp(player.x - 280, 0, level.data.length - W);
  clearInput(); uiController.toast('¡Vamos otra vez! Tus recuerdos están guardados ♥');
  uiController.update(level.data, level.collectibles.filter(c => c.collected).length);
}
function openMemory(item) { clearInput(); item.collected = true; dialogItem = item; gameState = 'dialog'; audio.collect(); uiController.memory(item); if (item.kind === 'costume') { player.costume = partner.costume = true; costumeTime = 35; } uiController.update(level.data, level.collectibles.filter(c => c.collected).length); ui.dialogContinue.focus(); }
function closeMemory() { clearInput(); ui.dialog.classList.remove('visible'); gameState = 'playing'; dialogItem = null; }
function nextLevel() { if (currentLevelIndex >= LEVELS.length - 1) return victory(); currentLevelIndex++; setLevel(currentLevelIndex, true); }
// --- PERSONALIZAR AQUÍ EL REGALO FINAL ---
// Cambia el texto de #gift-text en index.html para escribir el vale, la cena o el próximo viaje.
function victory() { if (completed) return; completed = true; clearInput(); gameState = 'victory'; ui.victory.classList.add('visible'); audio.win(); confetti = Array.from({ length: 130 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * 400, vx: (Math.random() - .5) * 80, vy: 60 + Math.random() * 170, color: [COLORS.gold, COLORS.pink, '#7be1c4', '#95c9ff'][i % 4], size: 3 + Math.random() * 5 })); }

function update(dt) {
  if (gameState === 'banner') {
    bannerWait -= dt;
    if (bannerWait <= 0) { ui.banner.classList.remove('visible'); gameState = 'playing'; clearInput(); }
    return;
  }
  if (gameState === 'victory' || completed) updateConfetti(dt);
  if (gameState !== 'playing') return;
  simulationTime += dt; pushCooldown = Math.max(0, pushCooldown - dt);
  if (costumeTime > 0) { costumeTime -= dt; if (costumeTime <= 0) player.costume = partner.costume = false; }
  const previousBottom = player.y + player.h;
  player.update(dt, input, level.data); partner.update(dt, player); level.update(dt);
  input.jumpPressed = false;
  const zone = routeAt(currentLevelIndex, player.x);
  if (zone !== level.zone) { level.zone = zone; uiController.toast(zone[1] + ' · ' + zone[2]); }
  if (currentLevelIndex === 0 && !ireneIntroduced && player.x > 360) ireneIntroduced = true;
  const checkpoint = level.data.checkpoints.reduce((best, point) => point <= player.x ? point : best, 0);
  if (checkpoint > level.checkpoint) { level.checkpoint = checkpoint; uiController.toast('Descanso guardado. Seguimos juntos ♥'); }
  const memory = level.collectibles.find(item => !item.collected && Math.abs(player.x + 19 - item.x) < 40 && Math.abs(player.y + 37 - item.cy) < 50);
  if (memory) { openMemory(memory); return; }

  for (const o of level.obstacles) {
    const box = o.box(), wave = o.wave(), body = bodyBox(player);
    if (wave && overlaps(body, wave) && pushCooldown <= 0) {
      player.vx = 160; pushCooldown = .5;
    }
    if (!box || !overlaps(body, box)) continue;
    if (o.type === 'snow' || o.type === 'puddle') { player.vx *= Math.exp(-dt * 4); continue; }
    if (player.invincible <= 0) { respawn(); return; }
  }
  // Side contacts send the couple to their last checkpoint; landing on top is safe.
  for (const f of level.foes) {
    if (f.defeated) { f.pop = Math.max(0, f.pop - dt); continue; }
    f.t += dt; f.x = f.x0 + Math.sin(f.t * f.sp) * f.r; f.face = Math.cos(f.t * f.sp) >= 0 ? 1 : -1;
    const box = foeBox(f);
    if (!overlaps(bodyBox(player), box)) continue;
    if (player.vy > 0 && previousBottom <= box.y + 8) {
      f.defeated = true; f.pop = .5; hearts++;
      player.y = box.y - player.h; player.vy = -460; player.grounded = false; player.coyote = 0;
      audio.tone(240, .08, 'square', .03); audio.tone(520, .1, 'square', .03, .07);
    } else if (player.invincible <= 0) {
      respawn(); return;
    }
  }
  level.hearts.forEach(h => {
    if (!h.got && Math.abs(player.x + 19 - h.x) < 30 && Math.abs(player.y + 37 - h.y) < 45) {
      h.got = true; hearts++; audio.tone(988, .06, 'square', .03);
    }
  });
  if (player.y > H + 80) respawn();
  // Contact with the goal, not merely crossing an invisible x coordinate in mid-air.
  if (!completed && player.x + player.w >= level.data.finish && player.y + player.h >= 460) { nextLevel(); return; }
  camera += (clamp(player.x - 280, 0, level.data.length - W) - camera) * (1 - Math.exp(-dt * 5));
  uiController.update(level.data, level.collectibles.filter(c => c.collected).length);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  // One rounded camera for all gameplay objects, sprites and their collision surfaces.
  const renderCamera = Math.round(camera);
  level.draw(renderCamera); partner.draw(renderCamera); player.draw(renderCamera);
  if (costumeTime > 0) { rect(24, 84, 180, 28, '#243a5d'); pixelText('CARNAVAL · ' + Math.ceil(costumeTime) + 's', 114, 98, 16, '#ffd166', 'center'); }
  if (completed) drawConfetti();
}
function drawBackground(data, cam) { drawScene(data, cam); }
function drawIrene(x, y) { rect(x + 10, y + 31, 26, 43, '#f4eee0'); rect(x + 8, y + 70, 12, 9, '#c96e59'); rect(x + 29, y + 70, 12, 9, '#c96e59'); rect(x + 6, y + 7, 37, 31, '#f7d8c2'); rect(x + 3, y + 4, 43, 13, '#d8b27f'); rect(x + 6, y + 15, 7, 25, '#d8b27f'); rect(x + 36, y + 15, 8, 24, '#d8b27f'); rect(x + 14, y + 19, 5, 5, '#6f8d72'); rect(x + 31, y + 19, 5, 5, '#6f8d72'); rect(x + 19, y + 29, 13, 3, '#b76459'); }
function drawMusician(x, y) { rect(x - 10, y + 10, 20, 44, '#2b3146'); rect(x - 17, y - 9, 34, 24, '#db714f'); rect(x - 13, y - 17, 26, 12, '#a7463c'); rect(x - 19, y + 50, 12, 8, '#e7d0bc'); rect(x + 7, y + 50, 12, 8, '#e7d0bc'); line(x + 6, y + 29, x + 35, y + 48, '#c58a45', 5); ctx.strokeStyle = '#f5e8b3'; ctx.beginPath(); ctx.arc(x + 20, y + 38, 13, 0, Math.PI * 2); ctx.stroke(); }

function drawPlatform(q, cam, li) {
  const x = Math.round(q.x - cam), y = q.y;
  if (x + q.w < -10 || x > W + 10 || q.kind === 'speaker') return;
  const snowy = (li === 1 && q.x > 3800) || (li === 2 && q.x > 5000) || (li === 3 && q.x > 8300);
  const wood = li === 3 && q.x >= 3700 && q.x < 6000;
  const col = snowy ? '#a4bfce' : wood ? '#a77850' : ['#b2a288', '#b57b64', '#655481', '#b8bcaa'][li];
  // Visible supports connect platforms to the setting and distinguish them from scenery.
  rect(x + 9, y + 18, 8, 520 - y - 18, '#495b68');
  rect(x + q.w - 17, y + 18, 8, 520 - y - 18, '#495b68');
  rect(x, y, q.w, 22, col); rect(x, y, q.w, 5, snowy ? '#fffaff' : '#f6dfaa');
  rect(x, y + 19, q.w, 4, '#304456');
  for (let i = 12; i < q.w; i += 28) rect(x + i, y + 8, 3, 10, 'rgba(20,30,40,.25)');
  if (li === 1 && q.x < 3800) for (let i = 0; i < q.w; i += 24) rect(x + i, y + 5, Math.min(12, q.w - i), 8, '#d6ebde');
  if (li === 2 && q.x < 5000) { rect(x + 5, y + 9, 6, 6, '#79e5e8'); rect(x + q.w - 11, y + 9, 6, 6, '#79e5e8'); }
  if (q.kind === 'boat') {
    tri(x - 15, y + 20, x + q.w + 15, y + 20, x + q.w / 2, y + 42, '#714e36');
    line(x + q.w - 50, y - 30, x + q.w - 20, y + 32, '#d9bc8f', 5);
  }
}
function drawSign(s, cam) {
  const x = s.x - cam, width = s.style === 'place' ? 286 : 266;
  if (x + width < 0 || x > W) return;
  const y = s.style === 'place' ? 130 : 286;
  const color = s.style === 'danger' ? '#f79a9b' : s.style === 'place' ? '#ffd888' : '#9be6df';
  rect(x + 14, y + 60, 6, 520 - y - 60, '#74858b');
  rect(x, y, width, 64, color); rect(x + 3, y + 3, width - 6, 58, '#20374c');
  pixelText(s.title, x + width / 2, y + 22, s.style === 'place' ? 16 : 17, color, 'center');
  pixelText(s.detail, x + width / 2, y + 46, 13, '#edf6e9', 'center');
}

function drawMemoryIcon(kind, fallback, x, y) {
  // Small readable silhouettes, independent of emoji availability on the device.
  if (kind === 'ticket') {
    rect(x - 19, y - 12, 38, 24, '#ffdc85'); rect(x - 14, y - 7, 28, 14, '#e99b58');
    line(x + 7, y - 10, x + 7, y + 10, '#fff1be', 2); pixelText('♥', x - 5, y, 15, '#723f52', 'center');
  } else if (kind === 'pastel') {
    rect(x - 16, y, 32, 12, '#a35f38'); rect(x - 13, y - 7, 26, 13, '#ffe088');
    rect(x - 8, y - 5, 6, 4, '#bd783e'); rect(x + 4, y - 2, 5, 4, '#bd783e'); rect(x - 20, y + 12, 40, 4, '#f4f4e3');
  } else if (kind === 'boat') {
    rect(x - 20, y + 5, 40, 6, '#dda661'); tri(x - 20, y + 11, x + 20, y + 11, x + 12, y + 18, '#936340');
    line(x - 4, y - 15, x - 4, y + 5, '#fff1c1', 3); tri(x, y - 15, x, y + 1, x + 17, y + 1, '#fff5db');
    rect(x - 24, y + 20, 48, 3, '#90e8e4');
  } else if (kind === 'ornament') {
    rect(x - 4, y - 20, 8, 7, '#ffd166'); ctx.fillStyle = '#e85d79'; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    rect(x - 11, y - 3, 22, 5, '#ffe8ad'); rect(x - 6, y - 9, 4, 4, '#fff3de');
  } else if (kind === 'plane') {
    rect(x - 3, y - 18, 6, 36, '#fff8df'); rect(x - 20, y - 1, 40, 6, '#fff8df'); rect(x - 11, y + 11, 22, 5, '#ffe19c');
  } else pixelText(fallback, x, y, 34, kind === 'heart' ? COLORS.pink : COLORS.gold, 'center');
}

/* ---------- SPRITES PIXEL ART (matrices 16 px de ancho, escala x4) ---------- */
const PEPE_BODY = [
  '....hhhHhhh.....', '...hhHhhhhhhh...', '..hhhhhhhHhhhh..', '..hhhssssssshh..',
  '..hsessssssesh..', '..hsfssssssfsh..', '...sssmmmmsss...', '.....ssssss.....',
  '..sskkkkkkkkss..', '..sskkkkkkkkss..', '..sskkkkkkbbss..', '..sskkkkkkbbss..', '..sskkkkkkkkss..'
];
const PEPE_LEGS = {
  idle: ['....jjjjjjjj....', '....jjjjjjjj....', '....jjjjjjjj....', '....jjj..jjj....', '....jjj..jjj....', '...xxxx..xxxx...', '...yyyy..yyyy...'],
  a: ['....jjjjjjjj....', '....jjjjjjjj....', '...jjj....jjj...', '..jjj......jjj..', '..jjj.......jj..', '.xxxx.......xxxx', '.yyyy.......yyyy'],
  b: ['....jjjjjjjj....', '....jjjjjjjj....', '....jjjjjjjj....', '.....jjjjjj.....', '.....jjjjjj.....', '.....xxxxxx.....', '.....yyyyyy.....'],
  jump: ['....jjjjjjjj....', '...jjjjjjjjjj...', '..jjjj....jjjj..', '..jjj......jjj..', '..xxx......xxx..', '..yyy......yyy..', '................']
};
const MAR_BODY = [
  '....nnnNnnnn....', '..nnnNnnnnnnn...', '.nnnnnnnnnNnnnn.', '.nnnntttttttnnn.',
  '.nnntettttetnnn.', '.nnnttttttttnnn.', '.nnnnttmmttnnn..', '.nnnn.tttt.nnnn.',
  '.nnntdddddddtnn.', '.nntttddddddtttn', '..tt.dddddd.tt..', '..tt.dddddd.tt..',
  '....dddddddd....', '...dddddddddd...', '..dddddddddddd..', '.dddddddddddddd.'
];
const MAR_LEGS = {
  idle: ['....ttt..ttt....', '....ttt..ttt....', '...zzzz..zzzz...', '................'],
  a: ['...ttt....ttt...', '..ttt......ttt..', '.zzz........zzz.', '................'],
  b: ['.....tttttt.....', '.....tttttt.....', '.....zzzzzz.....', '................'],
  jump: ['...ttt....ttt...', '..ttt......ttt..', '..zzz......zzz..', '................']
};
for (const L of [PEPE_LEGS, MAR_LEGS]) L.c = L.a.map(r => [...r].reverse().join(''));

const PALETTES = {
  pepe: { h: '#8c5e3c', H: '#b68458', s: '#f4bf9c', f: '#d98f6c', e: '#2f7a58', m: '#b5534b', k: '#1b1b22', b: '#cdbd8e', j: '#2f4f80', J: '#213b63', x: '#14141a', y: '#eaeaea' },
  marina: { n: '#4a2b1d', N: '#6d4630', t: '#cd8f62', e: '#2a1810', m: '#a8474a', d: '#f8f6ec', D: '#c9d6df', z: '#b27a49' },
  stitch: { h: '#5b86cf', H: '#6f9be0', s: '#f4bf9c', f: '#d98f6c', e: '#2f7a58', m: '#b5534b', k: '#6a8fd4', b: '#d5dde0', j: '#6a8fd4', J: '#587bc0', x: '#587bc0', y: '#c7d6f0', P: '#f08aa8' },
  lilo: { n: '#4a2b1d', N: '#6d4630', t: '#cd8f62', e: '#2a1810', m: '#a8474a', d: '#f8f6ec', r: '#d94c52', g: '#6fa04a', F: '#f45b79', Y: '#ffd166', O: '#f08a3c', z: '#b27a49' }
};
const spriteCache = {};
function getSprite(who, costume, frame) {
  const key = who + costume + frame; if (spriteCache[key]) return spriteCache[key];
  const pepe = who === 'pepe';
  let rows = (pepe ? PEPE_BODY.concat(PEPE_LEGS[frame]) : MAR_BODY.concat(MAR_LEGS[frame])).map(r => [...r]);
  if (costume && pepe) { rows.forEach((r, y) => { if (y < 4) r.forEach((c, x) => { if (c === 'H') r[x] = 'h'; }); if (y >= 8 && y < 13) r.forEach((c, x) => { if (c === 's') r[x] = 'k'; }); }); [0, 1].forEach(y => [0, 1, 14, 15].forEach(x => rows[y][x] = (y && (x === 1 || x === 14)) ? 'P' : 'h')); [2, 3].forEach(y => { rows[y][1] = 'h'; rows[y][14] = 'h'; }); for (let y = 9; y < 13; y++) for (let x = 6; x < 10; x++) rows[y][x] = 'b'; }
  if (costume && !pepe) { for (let y = 8; y < 12; y++) rows[y] = rows[y].map(c => (c === 'd' || (y > 8 && c === 't')) ? 'r' : c); for (let y = 12; y < 17; y++) rows[y] = rows[y].map((c, x) => (c === 'd' || (y === 16 && c === 't' && false)) ? 'g' : c); [3, 4, 6, 7, 9, 11].forEach((x, i) => rows[1][x] = 'FYOFYO'[i]); rows[3][2] = 'F'; }
  const pal = PALETTES[costume ? (pepe ? 'stitch' : 'lilo') : who], S = 4;
  const c = document.createElement('canvas'); c.width = 16 * S; c.height = rows.length * S; const g = c.getContext('2d');
  rows.forEach((r, y) => r.forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * S, y * S, S, S); } }));
  return spriteCache[key] = c;
}
function drawCharacter(x, y, who, costume, o) {
  const air = !o.grounded, moving = o.moving ?? Math.abs(o.vx) > 20;
  const frame = air ? 'jump' : moving ? ['a', 'b', 'c', 'b'][Math.floor(o.t) % 4] : 'idle';
  const bob = (!air && !moving) ? Math.round(Math.sin(tm() * 3.5)) : 0;
  ctx.fillStyle = 'rgba(10,15,30,.28)'; ctx.beginPath(); ctx.ellipse(Math.round(x + 19), o.surfaceY ?? 520, 24 - (air ? 6 : 0), 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(Math.round(x + 19), Math.round(y - 6 + bob)); ctx.scale(o.face < 0 ? -1 : 1, 1);
  ctx.drawImage(getSprite(who, costume, frame), -32, 0); ctx.restore();
}

function drawChest(x, y) { rect(x, y + 17, 110, 50, '#b86b2e'); rect(x + 4, y + 22, 102, 41, '#e5a63e'); rect(x + 10, y + 17, 90, 12, '#ffd86a'); rect(x + 48, y + 34, 16, 23, '#9e5d28'); rect(x + 52, y + 38, 8, 11, '#ffe875'); rect(x + 10, y + 9, 90, 10, '#ffd86a'); pixelText('♥', x + 55, y + 48, 20, '#fff3b0', 'center'); }
function updateConfetti(dt) { confetti.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } }); }
function drawConfetti() { confetti.forEach(p => rect(p.x, p.y, p.size, p.size * 1.6, p.color)); }

function togglePause() {
  clearInput();
  if (gameState === 'paused') {
    gameState = pausedState || 'playing'; pausedState = null; $('#pause-screen').classList.remove('visible');
  } else if (gameState === 'playing' || gameState === 'banner') {
    pausedState = gameState; gameState = 'paused'; $('#pause-screen').classList.add('visible'); $('#resume-button').focus();
  }
}
function loop(time) {
  const dt = Math.min(.05, (time - lastTime) / 1000 || 1 / 60); lastTime = time;
  // Small physics steps keep contacts consistent even on a slow phone.
  let remaining = dt;
  while (remaining > .000001) { const step = Math.min(1 / 120, remaining); update(step); remaining -= step; }
  draw(); requestAnimationFrame(loop);
}
window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if ((key === 'escape' || key === 'p') && !event.repeat) { togglePause(); return; }
  if (key === 'enter' && !event.repeat) {
    event.preventDefault();
    if (gameState === 'title') begin();
    else if (gameState === 'dialog') closeMemory();
    else if (gameState === 'paused') togglePause();
    return;
  }
  if (gameState !== 'playing') return;
  if (['arrowleft', 'a'].includes(key)) input.left = true;
  if (['arrowright', 'd'].includes(key)) input.right = true;
  if ([' ', 'arrowup', 'w'].includes(key)) { if (!input.jump && !event.repeat) input.jumpPressed = true; input.jump = true; }
});
window.addEventListener('keyup', event => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'a'].includes(key)) input.left = false;
  if (['arrowright', 'd'].includes(key)) input.right = false;
  if ([' ', 'arrowup', 'w'].includes(key)) input.jump = false;
});
document.querySelectorAll('.touch-button').forEach(button => {
  const action = button.dataset.action;
  button.addEventListener('pointerdown', e => {
    e.preventDefault(); if (gameState !== 'playing') return;
    button.setPointerCapture(e.pointerId); button.classList.add('pressed');
    if (action === 'jump' && !input.jump) input.jumpPressed = true;
    input[action] = true;
  });
  const release = () => { button.classList.remove('pressed'); input[action] = false; };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
});
window.addEventListener('blur', () => { clearInput(); if (gameState === 'playing' || gameState === 'banner') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); if (gameState === 'playing' || gameState === 'banner') togglePause(); } });
ui.play.addEventListener('click', begin);
ui.dialogContinue.addEventListener('click', closeMemory);
ui.restart.addEventListener('click', () => setLevel(0, true));
ui.closeVictory.addEventListener('click', () => { ui.victory.classList.remove('visible'); clearInput(); gameState = 'playing'; });
$('#pause-button').addEventListener('click', togglePause);
$('#resume-button').addEventListener('click', togglePause);
$('#menu-button').addEventListener('click', () => setLevel(currentLevelIndex));
$('#sound-button').addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  $('#sound-button').textContent = 'SONIDO: ' + (audio.enabled ? 'SÍ' : 'NO');
  $('#sound-button').setAttribute('aria-pressed', String(!audio.enabled));
});
document.querySelectorAll('.level-button').forEach(button => button.addEventListener('click', () => setLevel(Number(button.dataset.level))));
setLevel(0); uiController.showTitle(); requestAnimationFrame(loop);

function drawPunta(cam) {
  gr('#79b9e6', '#fbdcab');
  // mar y edificio blanco con grafitis al fondo
  rect(0, 392, W, 46, '#5aa7c4'); for (let x = 0; x < W; x += 40) rect(x + (x * 7) % 30, 404 + (x % 3) * 9, 22, 3, '#bfe6ee');
  const bx = 540 - cam * .08; rect(bx, 330, 380, 108, '#f3efe4'); rect(bx, 330, 380, 8, '#d7cfbf'); [20, 80, 150, 230, 300].forEach(o => rect(bx + o, 350, 44, 22, '#2b3d52'));
  ['#2fbf71', '#17233c', '#e8503a'].forEach((c, i) => { rect(bx + 20 + i * 120, 392, 90, 28, c); rect(bx + 30 + i * 120, 398, 70, 6, '#fff3cf'); rect(bx + 40 + i * 120, 410, 40, 5, '#f4c542'); });
  // viga de hormigón y columnas de piedra en perspectiva (dos planos de parallax)
  rect(0, 150, W, 34, '#c4bdb0'); rect(0, 150, W, 6, '#e6e0d3'); rect(0, 178, W, 6, '#8e887d');
  for (let layer = 0; layer < 2; layer++) {
    const sc = layer ? 1 : .62, par = layer ? .62 : .34, sp = layer ? 330 : 210, cw = 78 * sc, top = 184, bot = layer ? 500 : 462;
    tiles(cam, par, sp, (x, idx) => {
      rect(x, top, cw, bot - top, layer ? '#d6c7a2' : '#c8bda3'); rect(x + cw * .72, top, cw * .28, bot - top, 'rgba(70,55,40,.28)'); rect(x - 6 * sc, bot - 26 * sc, cw + 12 * sc, 26 * sc, '#bdb092'); rect(x - 6 * sc, top, cw + 12 * sc, 14 * sc, '#bdb092');
      for (let y = top + 44 * sc; y < bot - 20; y += 44 * sc) rect(x, y, cw, 3, 'rgba(60,48,35,.35)');
      const tags = ['#2a7bd0', '#17233c', '#e8503a', '#2fbf71', '#a259d8'];
      for (let k = 0; k < 3; k++) { const gy = top + (60 + mod(idx * 53 + k * 97, 150)) * sc, gx = x + (8 + mod(idx * 31 + k * 17, 30)) * sc, c = tags[Math.abs(idx * 3 + k) % 5]; rect(gx, gy, 30 * sc, 6 * sc, c); rect(gx + 6 * sc, gy - 8 * sc, 6 * sc, 22 * sc, c); rect(gx + 18 * sc, gy + 6 * sc, 14 * sc, 5 * sc, c); }
    });
  }
  // suelo de adoquín oscuro con rejilla y rayos de luz entre columnas
  rect(0, 520, W, 200, '#454d5e'); rect(0, 520, W, 5, '#6b7488');
  for (let y = 536; y < H; y += 18) rect(0, y, W, 2, 'rgba(15,20,35,.35)');
  for (let x = -(cam % 36); x < W; x += 36) rect(x, 520, 2, 200, 'rgba(15,20,35,.3)');
  for (let x = -((cam * .62) % 330) - 330; x < W + 330; x += 330) { ctx.fillStyle = 'rgba(214,230,246,.2)'; ctx.beginPath(); ctx.moveTo(x + 40, 526); ctx.lineTo(x + 150, 526); ctx.lineTo(x + 70, 640); ctx.lineTo(x - 70, 640); ctx.fill(); }
}

/* ---------- PERSONAJES DEL PASEO: esquiva o salta encima ---------- */
function foeBox(f) {
  const top = f.k === 'muneco' ? 448 : 462;
  // Hats, arms and props do not enlarge the damaging area.
  return { x: f.x + 12, y: top, w: 24, h: 520 - top };
}
function makeFoes(d, li) {
  const K = [i => i % 2 ? 'payaso' : 'borracho', (i, x) => x < 3800 ? 'turista' : 'guardia', (i, x) => x < 5000 ? 'fan' : 'noel', (i, x) => x < 3200 ? 'mochilero' : x < 8300 ? 'revisor' : 'muneco'], out = [];
  for (let x = 820, i = 0; x < d.finish - 400; x += 780, i++) {
    const r = 70 + (i * 29) % 50;
    if (d.obstacles.some(o => Math.abs(o.x + 40 - x) < 260) || d.collectibles.some(c => Math.abs(c.x - x) < 350) || d.checkpoints.some(cp => Math.abs(cp + 24 - x) < r + 140)) continue;
    out.push({ k: K[li](i, x), x, r, sp: .85 + (i % 3) * .15, face: 1 });
  }
  return out;
}
const FOES = {
  borracho: { hat: 'cone', hc: '#ffd166', shirt: '#e8503a', pants: '#2f4f80', skin: '#f1b08a', prop: 'bottle' },
  payaso: { hat: 'wig', hc: '#6ad28f', shirt: '#f3d36b', pants: '#a259d8', skin: '#fff0e0', prop: 'nose' },
  turista: { hat: 'sun', hc: '#f3e3a0', shirt: '#f08a3c', pants: '#e8e0c8', skin: '#e9a98a', prop: 'cam' },
  guardia: { hat: 'bear', hc: '#1d1d24', shirt: '#d62f2f', pants: '#1f2a44', skin: '#f1b08a', prop: '' },
  fan: { hat: 'band', hc: '#ff5fb0', shirt: '#7a3fd0', pants: '#2a2a4a', skin: '#f1b08a', prop: 'glow' },
  noel: { hat: 'cone', hc: '#d62f2f', shirt: '#d62f2f', pants: '#d62f2f', skin: '#f6d0b8', prop: 'beard' },
  mochilero: { hat: 'cap', hc: '#2a8f6a', shirt: '#3a6fb0', pants: '#6b5a3a', skin: '#e9a98a', prop: 'bag' },
  revisor: { hat: 'cap', hc: '#1f2a5a', shirt: '#2a3a7a', pants: '#1f2a44', skin: '#f1b08a', prop: 'whistle' }
};
function drawFoe(f, cam) {
  const X = f.x + 24 - cam; if (X < -60 || X > W + 60) return;
  if (f.defeated) { if (f.pop > 0) pixelText('✦', X, 455 - (.5 - f.pop) * 80, 26, '#ffd166', 'center'); return; }
  pixelText('!', X, 414, 20, '#f79a9b', 'center');
  const c = FOES[f.k], w = Math.sin(f.t * f.sp * 5) * 4;
  ctx.fillStyle = 'rgba(10,15,30,.25)'; ctx.beginPath(); ctx.ellipse(Math.round(X), 521, 20, 4, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(Math.round(X), 520); if (f.k === 'borracho') ctx.rotate(Math.sin(f.t * 3) * .1); ctx.scale(f.face, 1);
  if (f.k === 'muneco') { ctx.fillStyle = '#f4ffff'; [[0, -16, 18], [0, -42, 14], [0, -62, 10]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); }); rect(2, -64, 12, 4, '#f08a3c'); rect(-5, -66, 3, 3, '#222'); rect(2, -68, 3, 3, '#222'); rect(-9, -74, 18, 5, '#222'); rect(-6, -84, 12, 11, '#222'); ctx.restore(); return; }
  rect(-10 + w, -18, 8, 18, c.pants); rect(2 - w, -18, 8, 18, c.pants); rect(-10 + w, -4, 10, 4, '#222'); rect(2 - w, -4, 10, 4, '#222');
  if (c.prop === 'bag') rect(-22, -42, 12, 24, '#e8863a');
  rect(-12, -40, 24, 24, c.shirt); rect(-16, -38 + w / 2, 5, 18, c.skin); rect(11, -38 - w / 2, 5, 18, c.skin);
  rect(-10, -58, 20, 18, c.skin); rect(-5, -52, 3, 4, '#222'); rect(3, -52, 3, 4, '#222'); rect(-4, -45, 9, 2, '#a74f45');
  if (c.hat === 'cone') { ctx.fillStyle = c.hc; ctx.beginPath(); ctx.moveTo(-9, -57); ctx.lineTo(0, -80); ctx.lineTo(9, -57); ctx.fill(); }
  if (c.hat === 'wig') { rect(-15, -66, 30, 10, c.hc); rect(-16, -58, 6, 16, c.hc); rect(10, -58, 6, 16, c.hc); }
  if (c.hat === 'sun') { rect(-19, -60, 38, 5, c.hc); rect(-9, -69, 18, 10, c.hc); }
  if (c.hat === 'bear') rect(-10, -88, 20, 32, c.hc);
  if (c.hat === 'cap') { rect(-11, -66, 22, 9, c.hc); rect(2, -60, 15, 3, c.hc); }
  if (c.hat === 'band') { rect(-10, -66, 20, 8, '#8a5a3a'); rect(-11, -60, 22, 4, c.hc); }
  if (c.prop === 'bottle') { rect(13, -36, 6, 14, '#4aa36a'); rect(14, -40, 4, 5, '#4aa36a'); }
  if (c.prop === 'nose') rect(-3, -50, 7, 7, '#d62f2f');
  if (c.prop === 'cam') rect(12, -34, 11, 8, '#222');
  if (c.prop === 'glow') rect(15, -50, 4, 26, '#7bffb0');
  if (c.prop === 'beard') rect(-9, -48, 18, 11, '#fff');
  if (c.prop === 'whistle') rect(8, -44, 7, 4, '#ffd166');
  ctx.restore();
}

/* ---------- ESCENARIOS: cada nivel cambia de zona al avanzar ---------- */
function drawScene(d, cam) {
  const zones = ROUTES[LEVELS.indexOf(d)], wx = player.x;
  let k = 0; zones.forEach((q, i) => { if (wx > q[0] - 200) k = i; });
  const f = k ? clamp((wx - zones[k][0] + 200) / 400, 0, 1) : 1;
  if (f === 1) { zones[k][3](cam); return; }
  // Blend finished images, not each wall/window individually (which causes ghosting).
  if (!drawScene.buffers) drawScene.buffers = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
  const main = ctx;
  try {
    [k - 1, k].forEach((zone, i) => {
      ctx = drawScene.buffers[i].getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, H); zones[zone][3](cam);
    });
  } finally { ctx = main; }
  ctx.drawImage(drawScene.buffers[0], 0, 0); ctx.save(); ctx.globalAlpha = f; ctx.drawImage(drawScene.buffers[1], 0, 0); ctx.restore();
}
const tm = () => simulationTime;
function gr(a, b) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function tri(x1, y1, x2, y2, x3, y3, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.fill(); }
function bldg(cam, par, sp, base, hmin, hv, pal, win, balc) {
  tiles(cam, par, sp, (x, i) => {
    const h = hmin + mod(i * 73, hv), top = base - h;
    rect(x, top, sp - 6, h, pal[Math.abs(i) % pal.length]); rect(x, top, sp - 6, 6, 'rgba(0,0,0,.2)'); rect(x + sp - 30, top, 24, h, 'rgba(0,0,0,.12)');
    rect(x - 2, top - 4, sp - 2, 4, '#a2a4a2');
    rect(x + sp / 2 - 13, base - 42, 26, 42, '#354b59');
    rect(x + sp / 2 + 5, base - 22, 3, 3, '#efd19a');
    if (mod(i, 3) === 0) { rect(x + 16, top - 22, 14, 18, '#7b807f'); rect(x + 12, top - 26, 22, 5, '#d6c6ab'); }
    for (let y = top + 22; y < base - 30; y += 38) for (let k = 12; k < sp - 40; k += 34) { rect(x + k, y, 16, 22, win); rect(x + k - 3, y + 22, 22, 4, balc || 'rgba(20,20,30,.35)'); }
    if (balc && mod(i, 2) === 0) { rect(x + 11, base - 72, 26, 6, '#ac6850'); rect(x + 14, base - 80, 20, 8, '#5d9367'); rect(x + 17, base - 82, 4, 4, '#f4c18b'); }
  });
}
function ground(col, line, cam, sz) { rect(0, 520, W, 200, col); rect(0, 520, W, 5, line); for (let y = 540; y < H; y += sz) rect(0, y, W, 2, 'rgba(0,0,0,.18)'); for (let x = -(cam % (sz * 2)); x < W; x += sz * 2) rect(x, 520, 2, 200, 'rgba(0,0,0,.14)'); }
function flakes(cam, n) { const t = tm(); for (let i = 0; i < n; i++) rect((i * 97 + t * 25 + cam * .2) % W, (i * 53 + t * (40 + i % 5 * 12)) % H, 3, 3, '#ecffff'); }
function stars(n) { for (let i = 0; i < n; i++) rect((i * 149) % W, 20 + (i * 37) % 260, i % 4 ? 2 : 4, i % 4 ? 2 : 4, i % 3 ? '#ffe9a8' : '#fff'); }
function bunt(cam, y0, flag) {
  const cols = ['#f45b79', '#ffd166', '#6ad28f', '#79c7e8', '#f08a3c'];
  tiles(cam, .5, 40, (x, i) => { const y = y0 + Math.round(26 * Math.abs(Math.sin(i / 5 * Math.PI))); const color = cols[mod(i, 5)]; line(x, y, x + 40, y0 + Math.round(26 * Math.abs(Math.sin((i + 1) / 5 * Math.PI))), '#617a8b', 2); if (flag) tri(x, y, x + 24, y, x + 12, y + 24, color); else { rect(x - 3, y - 3, 14, 17, 'rgba(255,230,150,.18)'); rect(x, y, 8, 11, color); } });
}
function palm(x) { rect(x, 380, 8, 140, '#8a6a4a'); [-2.8, -2.2, -1.57, -.9, -.35].forEach(a => line(x + 4, 380, x + 4 + Math.cos(a) * 58, 386 + Math.sin(a) * 36, '#2f8f4a', 6)); }
function pine(x, base, h, snow) { for (let t = 0; t < 3; t++) { const w = 46 - t * 11, y = base - h * (t + 1) / 3; tri(x - w, y + h / 2.4, x + w, y + h / 2.4, x, y, '#1f5a44'); if (snow) tri(x - w * .55, y + h / 4.2, x + w * .55, y + h / 4.2, x, y, '#f4fbff'); } rect(x - 5, base, 10, 14, '#5a3a2a'); }
function falla(sx) {
  if (sx < -480 || sx > W + 40) return;
  const B = '#b4502f', Bd = '#8f3d26', C = '#ead7a8', D = '#2a1a20';
  rect(sx, 300, 440, 220, B); for (let y = 304; y < 520; y += 10) rect(sx, y, 440, 2, Bd);
  [0, 350].forEach(o => { rect(sx + o, 210, 90, 310, B); for (let y = 214; y < 520; y += 10) rect(sx + o, y, 90, 2, Bd); rect(sx + o, 210, 90, 12, C); rect(sx + o, 300, 90, 8, C); rect(sx + o + 28, 240, 34, 48, C); rect(sx + o + 34, 248, 22, 40, '#f6c75a'); rect(sx + o + 20, 190, 50, 22, '#4aa89a'); rect(sx + o + 38, 166, 14, 26, '#4aa89a'); });
  rect(sx + 90, 290, 260, 14, C); for (let i = 0; i < 14; i++) rect(sx + 96 + i * 18, 278, 10, 12, C);
  for (let k = 0; k < 6; k++) { rect(sx + 112 + k * 38, 318, 18, 46, C); rect(sx + 115 + k * 38, 322, 12, 40, '#f6c75a'); }
  rect(sx + 104, 372, 232, 20, D); pixelText('GRAN TEATRO FALLA', sx + 220, 382, 20, '#ffd166', 'center');
  for (let k = 0; k < 3; k++) { const ax = sx + 120 + k * 84; ctx.fillStyle = C; ctx.fillRect(ax - 6, 410, 72, 110); ctx.beginPath(); ctx.arc(ax + 30, 410, 36, Math.PI, 0); ctx.fill(); ctx.fillStyle = D; ctx.fillRect(ax, 412, 60, 108); ctx.beginPath(); ctx.arc(ax + 30, 412, 30, Math.PI, 0); ctx.fill(); }
  rect(sx + 205, 150, 4, 60, '#ddd'); tri(sx + 209, 152, sx + 245, 162, sx + 209, 172, '#f45b79');
}
function drawCarnaval(cam) {
  gr('#3d2a66', '#f2a46b'); bldg(cam, .16, 150, 430, 110, 90, ['#efe3c8', '#d9b88a', '#c9d6dc'], '#46607e');
  bldg(cam, .5, 170, 520, 150, 120, ['#f0a36d', '#e7dc9e', '#e78e8e', '#9ed0c9', '#f3d36b'], '#2b4a68', '#7b4a3a'); falla(780 - (cam - 4600) * .6);
  bunt(cam, 170, true); bunt(cam, 236, true); ground('#c8a77f', '#e9cfa5', cam, 28);
  const t = tm(), cc = ['#f45b79', '#ffd166', '#6ad28f', '#79c7e8']; for (let i = 0; i < 70; i++) rect((i * 131 + cam * .3) % W, (i * 71 + t * (50 + i % 4 * 20)) % H, 4, 6, cc[i % 4]);
}
function tram(x) { rect(x, 430, 170, 64, '#f2c230'); rect(x, 430, 170, 8, '#fff0c0'); for (let i = 0; i < 4; i++) rect(x + 10 + i * 40, 446, 30, 26, '#7fc4e8'); rect(x, 480, 170, 6, '#c98a1a'); rect(x + 14, 494, 30, 12, '#2a2a3a'); rect(x + 126, 494, 30, 12, '#2a2a3a'); line(x + 85, 430, x + 105, 380, '#444', 3); }
function drawLisboa(cam) {
  gr('#6cb7e8', '#fde3b0'); rect(0, 392, W, 50, '#3f97cf'); for (let x = 0; x < W; x += 50) rect(x + (x * 3) % 20, 402 + (x % 4) * 8, 26, 3, '#a9dcf3');
  bldg(cam, .2, 150, 440, 100, 80, ['#f6c9b0', '#f7e2a0', '#b8dcc9', '#e9a3a3'], '#3a5a78'); bldg(cam, .5, 200, 520, 170, 110, ['#f2b79a', '#f5e08e', '#a9d6c2', '#ef9a9a', '#c8d7f0'], '#2f4f74', '#8a5a3a');
  tram((((-cam * .9) % 2400) + 2400) % 2400 - 400); ground('#bda58f', '#e6d6c3', cam, 26);
  line(0, 546, W, 546, '#6d7278', 3); line(0, 557, W, 557, '#6d7278', 3);
}
function drawLondres(cam) {
  gr('#0d1330', '#2a2f5a'); stars(40); bldg(cam, .2, 150, 440, 110, 90, ['#4a3a4f', '#5a3a3f'], '#f8d275'); bldg(cam, .5, 190, 520, 160, 100, ['#6b4a4a', '#5a3a3f', '#7a5a4a'], '#f8d275', '#2a1a1a');
  const sx = 900 - (cam - 4800) * .5; if (sx > -100 && sx < W + 100) { rect(sx, 230, 70, 290, '#c9a45c'); rect(sx - 6, 220, 82, 14, '#a9843c'); ctx.fillStyle = '#f6efd0'; ctx.beginPath(); ctx.arc(sx + 35, 290, 24, 0, 7); ctx.fill(); line(sx + 35, 290, sx + 35, 274, '#222', 3); line(sx + 35, 290, sx + 46, 296, '#222', 3); tri(sx - 4, 220, sx + 74, 220, sx + 35, 150, '#4b6a5a'); }
  for (let x = -((cam * .8) % 600) - 600; x < W + 600; x += 600) { rect(x, 458, 34, 62, '#d62f2f'); rect(x + 5, 464, 24, 38, '#f8d275'); rect(x - 2, 452, 38, 8, '#a31e1e'); }
  bunt(cam, 200, false); ground('#2f3550', '#e9f3f8', cam, 30); for (let x = -(cam % 120); x < W; x += 120) rect(x, 516, 70, 9, '#e9f3f8'); flakes(cam, 70);
  tiles(cam, .65, 510, x => {
    rect(x + 80, 363, 5, 157, '#7a8d91'); rect(x + 70, 345, 25, 30, '#334956');
    rect(x + 75, 350, 15, 20, '#ffde8a'); tri(x + 64, 345, x + 101, 345, x + 82, 335, '#334956');
  });
}
function drawEstadio(cam) {
  gr('#0a0d2b', '#3b1654'); const t = tm();
  for (let k = 0; k < 4; k++) { const a = Math.sin(t * .8 + k * 1.7) * 260; ctx.fillStyle = k % 2 ? 'rgba(250,139,78,.14)' : 'rgba(176,96,255,.16)'; ctx.beginPath(); ctx.moveTo(160 + k * 340, 0); ctx.lineTo(240 + k * 340, 0); ctx.lineTo(240 + k * 340 + a, 520); ctx.lineTo(100 + k * 340 + a, 520); ctx.fill(); }
  for (let r = 0; r < 5; r++) { rect(0, 190 + r * 46, W, 38, r % 2 ? '#2a2060' : '#33297a'); tiles(cam, .15, 20, (x, i) => { const s = mod(i * 13 + r * 7, 11); rect(x, 198 + r * 46, 9, 9, s < 2 ? '#fff6c0' : s < 6 ? '#e07ab4' : '#fa8b4e'); }); }
  const sx = 700 - (cam - 2000) * .45; if (sx > -420 && sx < W + 50) { rect(sx, 400, 380, 120, '#15152e'); rect(sx + 30, 250, 320, 140, '#7a2ea8'); rect(sx + 36, 256, 308, 128, '#a24fd8'); pixelText('♪ ÷ ♪', sx + 190, 300, 54, '#fff0bd', 'center'); drawMusician(sx + 190, 342); rect(sx - 10, 396, 400, 10, '#fa8b4e'); }
  ground('#241f4d', '#fa8b4e', cam, 30);
}
function drawNavidad(cam) {
  gr('#0b1030', '#1e3a5f'); stars(45);
  tiles(cam, .6, 260, (x, i) => { for (let k = 0; k < 4; k++) tri(x - 56 + k * 8, 470 - k * 62, x + 56 - k * 8, 470 - k * 62, x, 410 - k * 62, '#1f7a4d'); for (let k = 0; k < 9; k++) rect(x - 30 + mod(k * 29 + i * 7, 60), 280 + (k * 41) % 170, 7, 7, ['#f45b79', '#ffd166', '#79c7e8'][k % 3]); rect(x - 7, 232, 14, 14, '#ffd166'); rect(x - 8, 470, 16, 50, '#5a3a2a'); });
  bunt(cam, 150, false); ground('#dfeaf2', '#fff', cam, 30); flakes(cam, 80);
}
function drawPisa(cam) {
  gr('#0f1a44', '#5a7fb0'); stars(50); bldg(cam, .2, 160, 470, 60, 60, ['#2a3560', '#33407a'], '#f8d275');
  const sx = 760 - cam * .5; ctx.save(); ctx.translate(sx, 520); ctx.rotate(-.09); for (let i = 0; i < 8; i++) { rect(-28, -34 * (i + 1), 56, 34, '#efe6cb'); rect(-28, -34 * (i + 1), 56, 4, '#cfc4a0'); for (let j = 0; j < 5; j++) rect(-24 + j * 10, -34 * (i + 1) + 10, 5, 18, '#8d7b66'); } rect(-20, -304, 40, 30, '#efe6cb'); tri(-22, -304, 22, -304, 0, -330, '#cfc4a0'); ctx.restore();
  ground('#4a5668', '#7d8aa0', cam, 30); const gx = 150 - cam * .9; rect(gx, 380, 14, 140, '#7a6a5a'); rect(gx + 100, 380, 14, 140, '#7a6a5a'); rect(gx - 10, 380, 134, 56, '#2f5fb8'); pixelText('AEROPUERTO', gx + 57, 408, 22, '#fff', 'center');
  const bx = 330 - cam; rect(bx, 496, 96, 24, '#e87a3c'); rect(bx + 6, 490, 24, 10, '#fff3cf');
}
function drawPuentes(cam) {
  gr('#2a2f6a', '#f0a070'); bldg(cam, .15, 150, 440, 80, 80, ['#5a4a6a', '#6a4a5a'], '#ffd78a'); rect(0, 440, W, 80, '#3a4a8a');
  for (let x = -((cam * .5) % 180) - 180; x < W + 180; x += 180) { rect(x, 392, 182, 14, '#bba98a'); rect(x, 406, 182, 114, '#bba98a'); ctx.fillStyle = '#3a4a8a'; ctx.beginPath(); ctx.arc(x + 90, 520, 58, Math.PI, 0); ctx.fill(); rect(x + 6, 372, 6, 22, '#555'); }
  const sx = 900 - (cam - 2600) * .5; rect(sx, 240, 90, 160, '#8a7a66'); tri(sx - 6, 240, sx + 96, 240, sx + 45, 150, '#4a5a6a'); rect(sx + 34, 280, 22, 40, '#2a2030'); ground('#6a6a7a', '#9a9aaa', cam, 26);
}
function drawBled(cam) {
  gr('#7fc8ea', '#d9f1f2'); for (let x = -((cam * .1) % 500) - 500; x < W + 500; x += 500) { tri(x, 400, x + 250, 190, x + 500, 400, '#5b7f8f'); tri(x + 190, 250, x + 250, 190, x + 310, 250, '#f4fbff'); }
  rect(0, 390, W, 130, '#2fb8c8'); for (let x = 0; x < W; x += 60) rect(x + (x * 7) % 25, 410 + (x % 5) * 18, 34, 3, '#b8f1ee');
  const sx = 700 - (cam - 4800) * .3; ctx.fillStyle = '#4f9a5a'; ctx.beginPath(); ctx.ellipse(sx, 400, 120, 26, 0, Math.PI, 0); ctx.fill(); rect(sx - 18, 350, 36, 36, '#fff'); rect(sx + 18, 330, 14, 56, '#fff'); tri(sx - 22, 350, sx + 22, 350, sx, 322, '#c0503a'); tri(sx + 16, 330, sx + 34, 330, sx + 25, 300, '#c0503a');
  const by = 470 + Math.sin(tm() * 2) * 3, bx = 980 - (cam * .35) % 1400; rect(bx, by, 90, 14, '#8a5a3a'); rect(bx + 20, by - 18, 36, 18, '#e84a3a'); ground('#a07c58', '#c9a67e', cam, 24);
}
function drawBari(cam) {
  gr('#4fb4ea', '#fff0c6'); ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(1000, 140, 40, 0, 7); ctx.fill(); rect(0, 420, W, 30, '#2f9ed8');
  bldg(cam, .3, 170, 443, 150, 80, ['#fbf7ee', '#f3e8d0', '#ffffff'], '#c97a4a', '#9a7a5a');
  rect(0, 443, W, 77, '#37a8c5'); tiles(cam, .2, 92, (x, i) => { rect(x, 455 + mod(i, 3) * 13, 35, 3, '#9de6e7'); });
  tiles(cam, .6, 340, x => palm(x + 120));
  rect(0, 496, W, 5, '#d4e5d7'); tiles(cam, .7, 86, x => rect(x, 496, 5, 24, '#bacdcb'));
  ground('#e8d6b0', '#fff3d6', cam, 30);
}
function drawNieve(cam) {
  gr('#27406e', '#c8dff0'); for (let x = -((cam * .12) % 420) - 420; x < W + 420; x += 420) { tri(x, 440, x + 210, 170, x + 420, 440, '#5a6e92'); tri(x + 150, 240, x + 210, 170, x + 270, 240, '#f4fbff'); }
  rect(0, 440, W, 80, '#bfe6f2');
  tiles(cam, .12, 150, (x, i) => { line(x, 455 + mod(i, 3) * 15, x + 76, 459 + mod(i, 3) * 15, '#eefaff', 3); });
  tiles(cam, .5, 230, (x, i) => pine(x + 60, 512, 120 + mod(i, 3) * 20, true));
  ground('#eef6fb', '#fff', cam, 30); flakes(cam, 90);
}
