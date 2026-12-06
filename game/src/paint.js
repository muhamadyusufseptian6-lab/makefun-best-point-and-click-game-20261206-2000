// MARROWLIGHT v3 — painting.
// Every pixel on the canvas comes from here. The four rooms are painted, not
// tiled: layered gradients, warm lamp-light, one focal point per room, and
// characters who read by silhouette (Wren's mustard coat and red scarf, Bram's
// navy coat and white beard, Mischief's black curl). Brush flecks come from a
// seeded stream fixed at load, so the same seed paints the same frame twice.
// The same painter draws the game, the screenshots and the inventory icons.
import { PALETTE, VIEW, HOTSPOT_GLOW, HOTSPOT_GLOW_FILL, SEED_DEFAULT, MOVE_BUDGET } from './config.js';
import { ROOMS } from './data.js';
import { createRandom, range } from './random.js';
import { walkPose, walkBob } from './walk.js';

const { width: W, height: H } = VIEW;

// Seeded flecks, one set per room, fixed at load: the "painted" texture.
const flecks = {};
{
  const rng = createRandom(SEED_DEFAULT + 77);
  for (const roomId of Object.keys(ROOMS)) {
    const list = [];
    for (let i = 0; i < 260; i += 1) {
      list.push({ x: range(rng, 0, W), y: range(rng, 0, H), r: range(rng, 0.6, 2.4), a: range(rng, 0.04, 0.12) });
    }
    flecks[roomId] = list;
  }
}

function fleckPass(ctx, roomId) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  for (const f of flecks[roomId]) {
    ctx.globalAlpha = f.a;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,10,4,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ------------------------------------------------------------ characters
function drawWren(ctx, state) {
  const w = state.wren;
  const floorY = ROOMS[state.room].floorY;
  const pose = walkPose(state);
  const bob = walkBob(state);
  const x = w.x;
  const y = floorY + bob;
  const f = w.face;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: two poses, one stride each.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const stride = pose === 0 ? 0 : pose === 1 ? 10 : -10;
  ctx.beginPath();
  ctx.moveTo(-2, -34);
  ctx.lineTo(-8 + stride, 0);
  ctx.moveTo(2, -34);
  ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  // Mustard oilskin coat — the silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(0, -80, 14, -72);
  ctx.lineTo(18, -30);
  ctx.lineTo(-18, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-2, -70, 4, 40);
  // Red scarf, flying a little behind her.
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.beginPath();
  ctx.moveTo(-12, -70);
  ctx.quadraticCurveTo(-30, -66, -34, -56);
  ctx.quadraticCurveTo(-20, -58, -10, -62);
  ctx.closePath();
  ctx.fill();
  // Head + hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, -88, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, state) {
  const floorY = ROOMS.cottage.floorY;
  const x = 925;
  const y = floorY;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Navy coat, wide as a lighthouse keeper should be.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-20, -96);
  ctx.quadraticCurveTo(0, -104, 20, -96);
  ctx.lineTo(24, -40);
  ctx.lineTo(-24, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -84 + i * 14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // White beard — the other half of his silhouette.
  ctx.fillStyle = '#e9e6da';
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.quadraticCurveTo(0, -96, 12, -108);
  ctx.quadraticCurveTo(8, -82, 0, -78);
  ctx.quadraticCurveTo(-8, -82, -12, -108);
  ctx.closePath();
  ctx.fill();
  // Face + cap.
  ctx.fillStyle = '#d9a878';
  ctx.beginPath();
  ctx.arc(0, -112, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.arc(0, -116, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -118, 26, 4);
  ctx.restore();
}

function drawCat(ctx, state) {
  const floorY = ROOMS.cottage.floorY;
  const asleep = state.flags.catFed;
  const x = 740;
  const y = floorY;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.catBlack;
  if (asleep) {
    // A black curl, asleep on the warm rug.
    ctx.beginPath();
    ctx.ellipse(0, -10, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(26, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(20, -22);
    ctx.lineTo(24, -30);
    ctx.lineTo(28, -21);
    ctx.closePath();
    ctx.fill();
  } else {
    // Sitting up, watching the cupboard.
    ctx.beginPath();
    ctx.ellipse(0, -16, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -40, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -48);
    ctx.lineTo(-6, -58);
    ctx.lineTo(-2, -49);
    ctx.moveTo(9, -48);
    ctx.lineTo(6, -58);
    ctx.lineTo(2, -49);
    ctx.closePath();
    ctx.fill();
    // Tail, curled around her feet.
    ctx.strokeStyle = PALETTE.catBlack;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.quadraticCurveTo(34, -2, 30, -16);
    ctx.stroke();
    // Green eyes.
    ctx.fillStyle = '#9fd68a';
    ctx.beginPath();
    ctx.arc(-4, -41, 2, 0, Math.PI * 2);
    ctx.arc(4, -41, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------ rooms
function paintCottage(ctx, state) {
  // Plaster walls, warm from the fire.
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, '#b99c72');
  wall.addColorStop(1, PALETTE.plaster);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 620);
  // Wood floor.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 620; y < 720; y += 24) ctx.fillRect(0, y, W, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let x = 80; x < W; x += 160) ctx.fillRect(x, 600, 2, 120);
  // Window: dusk outside, rain on the glass.
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(640, 90, 180, 150);
  const dusk = ctx.createLinearGradient(0, 90, 0, 240);
  dusk.addColorStop(0, PALETTE.skyDuskDeep);
  dusk.addColorStop(1, PALETTE.skyDusk);
  ctx.fillStyle = dusk;
  ctx.fillRect(648, 98, 164, 134);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(724, 90, 12, 150);
  ctx.fillRect(640, 160, 180, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(680, 110, 3, 40);
  ctx.fillRect(760, 150, 3, 60);
  // Framed seascape above Bram's chair: the Marrowlight in better weather.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(868, 110, 130, 96);
  const seaPic = ctx.createLinearGradient(0, 118, 0, 198);
  seaPic.addColorStop(0, PALETTE.skyDusk);
  seaPic.addColorStop(0.6, PALETTE.sea);
  seaPic.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = seaPic;
  ctx.fillRect(876, 118, 114, 80);
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.moveTo(918, 198);
  ctx.lineTo(924, 150);
  ctx.lineTo(936, 150);
  ctx.lineTo(942, 198);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(962, 136, 10, 0, Math.PI * 2);
  ctx.fill();
  // Shelf with jars on the left wall.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(220, 240, 190, 10);
  for (const [jx, jh, jc] of [[240, 34, '#b06a35'], [290, 26, '#7fa8b5'], [340, 38, '#c9973f']]) {
    ctx.fillStyle = jc;
    ctx.fillRect(jx, 240 - jh, 30, jh);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(jx + 4, 240 - jh + 4, 5, jh - 8);
  }
  // Hanging lantern by the door, swaying a little with the step count.
  const sway = Math.sin(state.stepCount / 90) * 4;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1108 + sway, 60);
  ctx.lineTo(1108 + sway, 110);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(1096 + sway, 110, 24, 34);
  ctx.fillStyle = PALETTE.fireCore;
  ctx.fillRect(1101 + sway, 116, 14, 22);
  // Cupboard.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(56, 300, 132, 260);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(64, 308, 116, 244);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(64, 420, 116, 4);
  ctx.fillRect(120, 308, 4, 244);
  ctx.beginPath();
  ctx.arc(172, 370, 5, 0, Math.PI * 2);
  ctx.arc(172, 480, 5, 0, Math.PI * 2);
  ctx.fill();
  // Desk + logbook.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(228, 460, 190, 100);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(228, 450, 190, 14);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(280, 430, 80, 26);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(288, 440);
  ctx.lineTo(352, 440);
  ctx.moveTo(288, 448);
  ctx.lineTo(340, 448);
  ctx.stroke();
  // Fireplace — the room's focal point.
  ctx.fillStyle = '#8a8078';
  ctx.fillRect(462, 330, 170, 230);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(492, 420, 110, 140);
  const fire = ctx.createRadialGradient(547, 500, 8, 547, 500, 90);
  fire.addColorStop(0, PALETTE.fireCore);
  fire.addColorStop(0.5, PALETTE.fire);
  fire.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(547, 500, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(492, 520, 110, 12);
  // Rug + cat's place.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(740, 596, 120, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(740, 596, 96, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Oil can + crank hooks by the door.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(1056, 360, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1040, 330, 8, 40);
  ctx.beginPath();
  ctx.arc(1138, 360, 14, 0, Math.PI * 2);
  ctx.fill();
  // Door.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1180, 300, 96, 300);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(1188, 308, 80, 284);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1252, 450, 6, 0, Math.PI * 2);
  ctx.fill();
  // Warm light wash from the fire.
  const wash = ctx.createRadialGradient(547, 500, 40, 547, 500, 520);
  wash.addColorStop(0, 'rgba(255,170,60,0.20)');
  wash.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);
  fleckPass(ctx, 'cottage');
}

function paintCliff(ctx, state) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#2c3550');
  sky.addColorStop(0.55, PALETTE.skyDuskDeep);
  sky.addColorStop(1, PALETTE.skyDusk);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 420);
  // Low sun, half in the sea.
  const sun = ctx.createRadialGradient(980, 380, 10, 980, 380, 130);
  sun.addColorStop(0, 'rgba(255,214,120,0.95)');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(980, 380, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(980, 380, 34, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  const sea = ctx.createLinearGradient(0, 400, 0, 600);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 400, W, 200);
  ctx.strokeStyle = 'rgba(191,227,216,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = 430 + i * 22;
    const drift = Math.sin(state.stepCount / 90 + i * 1.7) * 18;
    ctx.beginPath();
    ctx.moveTo(60 + i * 40 + drift, y);
    ctx.quadraticCurveTo(300 + drift, y - 6, 560 + i * 60 + drift, y);
    ctx.stroke();
  }
  // The Gullwing, grey on grey, coming on — further in as the moves run out.
  const shipX = 180 + Math.min(420, ((MOVE_BUDGET - state.movesLeft) / MOVE_BUDGET) * 420);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(shipX, 396, 90, 10);
  ctx.fillRect(shipX + 40, 372, 6, 26);
  ctx.fillStyle = '#e8e2d0';
  ctx.fillRect(shipX + 44, 366, 18, 12);
  // Cliffs + path.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 500);
  ctx.quadraticCurveTo(320, 470, 640, 520);
  ctx.quadraticCurveTo(960, 560, 1280, 500);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffLight;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.quadraticCurveTo(320, 560, 640, 590);
  ctx.quadraticCurveTo(960, 620, 1280, 580);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Rocks and grass tufts along the path, so the ground is not bare paint.
  ctx.fillStyle = '#5a4a3e';
  for (const [rx, ry, rr] of [[420, 620, 16], [760, 640, 22], [90, 660, 13], [1140, 660, 15]]) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, rr, rr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5a6b3a';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[340, 600], [560, 630], [840, 610], [1060, 640]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 12);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy - 14);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 4, gy - 11);
    ctx.stroke();
  }
  // Boathouse door: a low stone hut at the cliff's foot, its wooden door
  // rusted shut until its hinges are oiled, then standing open on the dark.
  ctx.fillStyle = '#5a4a3e';
  ctx.beginPath();
  ctx.moveTo(130, 448);
  ctx.lineTo(205, 396);
  ctx.lineTo(280, 448);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5747';
  ctx.fillRect(145, 448, 120, 152);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(172, 466, 66, 134);
  if (!state.flags.hingesOiled) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(178, 472, 54, 128);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(202, 472, 4, 128);
    ctx.fillStyle = '#7a5a3a';
    ctx.beginPath();
    ctx.arc(224, 536, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#120c06';
    ctx.fillRect(178, 472, 54, 128);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(178, 472, 10, 128);
  }
  // Flagpole between the winch and the pine — bare, until the flag flies.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(820, 220, 8, 364);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(824, 216, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.flagHoisted) {
    const wave = Math.sin(state.stepCount / 24) * 8;
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.beginPath();
    ctx.moveTo(828, 224);
    ctx.lineTo(892, 238 + wave);
    ctx.lineTo(828, 256);
    ctx.closePath();
    ctx.fill();
  }
  // Tide pool.
  ctx.fillStyle = '#7fb8a8';
  ctx.beginPath();
  ctx.ellipse(385, 552, 85, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(385, 552, 65, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Pine, wind-bent.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(970, 584);
  ctx.quadraticCurveTo(950, 420, 990, 300);
  ctx.stroke();
  ctx.fillStyle = '#2e4a2e';
  for (const [cx, cy, r] of [[990, 300, 90], [950, 360, 70], [1030, 350, 64], [990, 240, 58]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Old winch.
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(660, 470, 90, 110);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(705, 500, 26, 0, Math.PI * 2);
  ctx.fill();
  // Lighthouse — white tower, the room's focal point.
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.moveTo(1110, 584);
  ctx.lineTo(1126, 250);
  ctx.lineTo(1244, 250);
  ctx.lineTo(1260, 584);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3372e';
  ctx.fillRect(1118, 330, 132, 26);
  ctx.fillRect(1122, 430, 126, 26);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(1116, 210, 148, 44);
  ctx.fillStyle = state.flags.lampLit ? PALETTE.fireCore : '#3a4a5a';
  ctx.fillRect(1128, 218, 124, 28);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(1116, 210);
  ctx.lineTo(1190, 176);
  ctx.lineTo(1264, 210);
  ctx.closePath();
  ctx.fill();
  // Door in the tower's foot.
  ctx.fillStyle = '#2e4057';
  ctx.fillRect(1150, 460, 80, 124);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1216, 522, 6, 0, Math.PI * 2);
  ctx.fill();
  // Gulls, riding the wind — drift is f(stepCount), never f(clock).
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const gx = 460 + i * 70 + Math.sin(state.stepCount / 120 + i * 2.1) * 26;
    const gy = 150 + i * 26 + Math.cos(state.stepCount / 150 + i) * 10;
    const flap = Math.sin(state.stepCount / 12 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 14, gy - flap);
    ctx.quadraticCurveTo(gx, gy + 4, gx + 14, gy - flap);
    ctx.stroke();
  }
  // Stone steps down to the quay, cut into the cliff's foot at the left edge.
  ctx.fillStyle = '#5a4a3e';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(28 + i * 10, 660 - i * 16, 120 - i * 10, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(28 + i * 10, 660 - i * 16, 120 - i * 10, 3);
  // Warm light climbs the steps once the harbour lantern burns below.
  if (state.flags.harbourLanternLit) {
    const glow = ctx.createRadialGradient(88, 660, 8, 88, 660, 130);
    glow.addColorStop(0, 'rgba(255,190,90,0.45)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(88, 660, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  fleckPass(ctx, 'cliff');
}

function paintBoathouse(ctx, state) {
  const f = state.flags;
  // Tarred plank walls, warm from the one hanging lantern.
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, '#6e4a2f');
  wall.addColorStop(1, '#4a2f1c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 620);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 90; y < 620; y += 86) ctx.fillRect(0, y, W, 3);
  // Wood floor.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 620; y < 720; y += 24) ctx.fillRect(0, y, W, 2);
  // Window: dusk sea through the salt-hazed glass.
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(1000, 90, 200, 160);
  const dusk = ctx.createLinearGradient(0, 90, 0, 250);
  dusk.addColorStop(0, PALETTE.skyDuskDeep);
  dusk.addColorStop(1, PALETTE.skyDusk);
  ctx.fillStyle = dusk;
  ctx.fillRect(1008, 98, 184, 144);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(1008, 190, 184, 52);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1096, 90, 12, 160);
  ctx.fillRect(1000, 166, 200, 12);
  // Hanging lantern, swaying a little with the step count.
  const sway = Math.sin(state.stepCount / 90) * 4;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640 + sway, 60);
  ctx.lineTo(640 + sway, 110);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(628 + sway, 110, 24, 34);
  ctx.fillStyle = PALETTE.fireCore;
  ctx.fillRect(633 + sway, 116, 14, 22);
  // Workbench, left — with the tool rack above it, where the sail needle
  // hangs until it is taken. The bench is where the flag gets mended.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(170, 300, 100, 80);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(176, 306, 88, 68);
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 320);
  ctx.lineTo(196, 352);
  ctx.moveTo(220, 320);
  ctx.lineTo(220, 348);
  ctx.stroke();
  if (!f.needleTaken) {
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(238, 322);
    ctx.lineTo(256, 352);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(258, 354, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(170, 460, 220, 140);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(170, 450, 220, 14);
  ctx.fillStyle = '#7fa8b5';
  ctx.beginPath();
  ctx.arc(240, 436, 16, 0, Math.PI * 2);
  ctx.fill();
  // Flag chest, middle — the torn storm flag inside until it is taken.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(430, 470, 180, 130);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(430, 470, 180, 20);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(510, 500, 20, 14);
  if (!f.flagTaken) {
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.beginPath();
    ctx.moveTo(460, 470);
    ctx.lineTo(580, 470);
    ctx.lineTo(570, 440);
    ctx.lineTo(470, 440);
    ctx.closePath();
    ctx.fill();
  }
  // Rowboat, right — a tarred hull with gunwale, thwarts and a shipped oar.
  // The focal point: it should read as a boat at a glance, not a mound.
  ctx.fillStyle = '#8a8078';
  ctx.beginPath();
  ctx.moveTo(660, 520);
  ctx.quadraticCurveTo(790, 470, 920, 520);
  ctx.lineTo(900, 584);
  ctx.quadraticCurveTo(790, 612, 680, 584);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(660, 514, 260, 10);
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(700, 540, 180, 8);
  ctx.fillRect(730, 560, 120, 8);
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(880, 520);
  ctx.lineTo(930, 440);
  ctx.stroke();
  ctx.fillStyle = '#5a4a3a';
  ctx.beginPath();
  ctx.ellipse(934, 434, 8, 16, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Coiled rope and a hung oar fill the bare upper wall.
  ctx.strokeStyle = '#cbb693';
  ctx.lineWidth = 5;
  for (const [rx, ry, rr] of [[320, 200, 34], [400, 230, 26]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, rr - 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(480, 180);
  ctx.lineTo(680, 180);
  ctx.stroke();
  ctx.fillStyle = '#5a4a3a';
  ctx.beginPath();
  ctx.ellipse(692, 180, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fishing nets, hung to dry by the window — long enough for the cat to
  // sleep on their lower edge once she has eaten.
  ctx.strokeStyle = '#cbb693';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(960 + i * 40, 300);
    ctx.lineTo(960 + i * 40, 470);
    ctx.stroke();
  }
  for (let j = 0; j < 5; j += 1) {
    ctx.beginPath();
    ctx.moveTo(960, 320 + j * 30);
    ctx.lineTo(1120, 320 + j * 30);
    ctx.stroke();
  }
  // Mischief followed you here: a black curl asleep on the nets, once fed.
  if (f.catFed) {
    ctx.fillStyle = PALETTE.catBlack;
    ctx.beginPath();
    ctx.ellipse(1040, 462, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1066, 458, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1060, 450);
    ctx.lineTo(1064, 442);
    ctx.lineTo(1068, 451);
    ctx.closePath();
    ctx.fill();
  }
  // Warm wash from the lantern.
  const wash = ctx.createRadialGradient(640, 130, 20, 640, 130, 420);
  wash.addColorStop(0, 'rgba(255,170,60,0.16)');
  wash.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);
  fleckPass(ctx, 'boathouse');
}

function paintQuay(ctx, state) {
  const f = state.flags;
  // Dusk sky, deeper over the water.
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#2c3550');
  sky.addColorStop(0.55, PALETTE.skyDuskDeep);
  sky.addColorStop(1, PALETTE.skyDusk);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 400);
  // Low sun, half in the sea, over on the left — the Gullwing stands
  // against the dusk sky on the right, not washed out behind the sun.
  const sun = ctx.createRadialGradient(260, 360, 10, 260, 360, 120);
  sun.addColorStop(0, 'rgba(255,214,120,0.9)');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(260, 360, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(260, 360, 30, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  const sea = ctx.createLinearGradient(0, 380, 0, 560);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, W, 180);
  ctx.strokeStyle = 'rgba(191,227,216,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 410 + i * 22;
    const drift = Math.sin(state.stepCount / 90 + i * 1.7) * 16;
    ctx.beginPath();
    ctx.moveTo(60 + i * 40 + drift, y);
    ctx.quadraticCurveTo(400 + drift, y - 6, 760 + i * 50 + drift, y);
    ctx.stroke();
  }
  // The Gullwing at anchor past the point — the room's focal point.
  // Big enough to read at a glance: hull, two masts, furled sails.
  const shipX = 980;
  const shipY = 380;
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(shipX, shipY, 280, 20);
  ctx.beginPath();
  ctx.moveTo(shipX, shipY + 20);
  ctx.lineTo(shipX + 24, shipY + 42);
  ctx.lineTo(shipX + 256, shipY + 42);
  ctx.lineTo(shipX + 280, shipY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2f38';
  ctx.fillRect(shipX + 80, shipY - 150, 10, 150);
  ctx.fillRect(shipX + 190, shipY - 128, 10, 128);
  ctx.fillStyle = '#f2e8d0';
  ctx.fillRect(shipX + 90, shipY - 146, 44, 28);
  ctx.fillRect(shipX + 200, shipY - 124, 36, 22);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(shipX + 90, shipY - 118, 44, 4);
  ctx.fillRect(shipX + 200, shipY - 102, 36, 4);
  // Her deck lantern answers the bell — a flash, once rung.
  if (f.bellRung) {
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.arc(shipX + 140, shipY - 24, 7 + Math.sin(state.stepCount / 20) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // A buoy out past the point, bobbing — the Gullwing is not the only thing
  // waiting out there.
  const buoyBob = Math.sin(state.stepCount / 60) * 3;
  ctx.fillStyle = '#b3372e';
  ctx.beginPath();
  ctx.arc(880, 492 + buoyBob, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e8e2d0';
  ctx.fillRect(868, 492 + buoyBob, 24, 6);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(874, 498 + buoyBob, 12, 8);
  // Gulls over the quay, riding the wind — drift is f(stepCount).
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) {
    const gx = 320 + i * 90 + Math.sin(state.stepCount / 120 + i * 2.1) * 22;
    const gy = 170 + i * 30 + Math.cos(state.stepCount / 150 + i) * 8;
    const flap = Math.sin(state.stepCount / 12 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy - flap);
    ctx.quadraticCurveTo(gx, gy + 4, gx + 13, gy - flap);
    ctx.stroke();
  }
  // Quay planks.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 560, W, 160);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 584; y < 720; y += 24) ctx.fillRect(0, y, W, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let x = 100; x < W; x += 180) ctx.fillRect(x, 560, 2, 160);
  // Stone steps up to the cliff, left.
  ctx.fillStyle = '#5a4a3e';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(28 + i * 8, 560 - i * 18, 110 - i * 8, 14);
  // Quay shed, tarred boards, door ajar — the harbour lantern hangs inside.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(170, 380, 180, 220);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(178, 388, 164, 204);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 210; x < 340; x += 32) ctx.fillRect(x, 388, 3, 204);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(230, 440, 70, 152);
  if (!f.lanternTaken) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(258, 470, 16, 24);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.fillRect(261, 474, 10, 16);
  }
  // Crates of winter stores — and the mooring rope coiled on top.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(400, 500, 160, 100);
  ctx.fillRect(430, 440, 110, 60);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(400, 500, 160, 8);
  ctx.fillRect(430, 440, 110, 8);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(400, 550);
  ctx.lineTo(560, 550);
  ctx.stroke();
  if (!f.ropeTaken) {
    ctx.strokeStyle = '#cbb693';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(485, 428, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(485, 428, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Mischief followed you here too: a black curl asleep on the crates.
  if (f.catFed) {
    ctx.fillStyle = PALETTE.catBlack;
    ctx.beginPath();
    ctx.ellipse(540, 436, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(564, 432, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(558, 424);
    ctx.lineTo(562, 416);
    ctx.lineTo(566, 425);
    ctx.closePath();
    ctx.fill();
  }
  // Harbour lantern post — tall, iron-bound, its lantern burning when lit.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(636, 280, 8, 320);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 276, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(624, 300, 32, 40);
  if (f.harbourLanternLit) {
    ctx.fillStyle = PALETTE.fireCore;
    ctx.fillRect(629, 306, 22, 28);
    const glow = ctx.createRadialGradient(640, 320, 10, 640, 320, 180);
    glow.addColorStop(0, 'rgba(255,200,100,0.5)');
    glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(640, 320, 180, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1d1712';
    ctx.fillRect(629, 306, 22, 28);
  }
  // Mooring post, iron-bound — a bollard with a domed cap; the rope wraps
  // around its waist once tied, with a tail down to the planks.
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(730, 500, 70, 100);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(765, 500, 35, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  if (f.ropeTied) {
    ctx.strokeStyle = '#cbb693';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const ry of [516, 530, 544]) {
      ctx.beginPath();
      ctx.moveTo(728, ry);
      ctx.lineTo(802, ry);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(800, 544);
    ctx.quadraticCurveTo(810, 570, 788, 594);
    ctx.stroke();
  }
  // Harbour bell on its frame — brass, big enough to see from the cliff.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(872, 300, 8, 120);
  ctx.fillRect(940, 300, 8, 120);
  ctx.fillRect(864, 292, 92, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(886, 326);
  ctx.lineTo(934, 326);
  ctx.lineTo(946, 384);
  ctx.lineTo(874, 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(890, 330);
  ctx.lineTo(930, 330);
  ctx.lineTo(940, 380);
  ctx.lineTo(880, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(910, 386, 7, 0, Math.PI * 2);
  ctx.fill();
  // A spare rope coil on the planks, by the bell frame.
  ctx.strokeStyle = '#cbb693';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(990, 640, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(990, 640, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Warm wash from the harbour lantern, once it burns.
  if (f.harbourLanternLit) {
    const wash = ctx.createRadialGradient(640, 320, 20, 640, 320, 420);
    wash.addColorStop(0, 'rgba(255,190,90,0.14)');
    wash.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  }
  fleckPass(ctx, 'quay');
}

function paintLamp(ctx, state) {
  const f = state.flags;
  // Dark interior, lit by the lamp itself once it burns.
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(0, 0, W, 720);
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, '#3a2f24');
  wall.addColorStop(1, '#241c14');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 620);
  ctx.fillStyle = '#171008';
  ctx.fillRect(0, 606, W, 114);
  // Window: the sea and the point.
  ctx.fillStyle = '#0e1a24';
  ctx.fillRect(900, 120, 300, 260);
  const seaWin = ctx.createLinearGradient(0, 200, 0, 380);
  seaWin.addColorStop(0, PALETTE.skyDuskDeep);
  seaWin.addColorStop(0.5, PALETTE.skyDusk);
  seaWin.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = seaWin;
  ctx.fillRect(908, 128, 284, 244);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(1000, 330, 70, 8);
  // Brass clockwork, left.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(170, 400, 220, 206);
  ctx.fillStyle = PALETTE.brass;
  for (const [gx, gy, r] of [[230, 470, 44], [320, 500, 56], [250, 560, 34]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(gx, gy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    for (let t = 0; t < 8; t += 1) {
      const a = (t / 8) * Math.PI * 2 + (f.clockWound ? state.stepCount / 240 : 0);
      ctx.fillRect(gx + Math.cos(a) * (r - 4) - 3, gy + Math.sin(a) * (r - 4) - 3, 6, 6);
    }
  }
  // The great lens — the room's focal point.
  const cx = 640;
  const cy = 270;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.fill();
  const glass = ctx.createRadialGradient(cx - 40, cy - 50, 10, cx, cy, 140);
  if (f.lampLit) {
    glass.addColorStop(0, '#fff3c0');
    glass.addColorStop(0.6, '#ffd76a');
    glass.addColorStop(1, '#c9973f');
  } else {
    glass.addColorStop(0, PALETTE.lensGlass);
    glass.addColorStop(1, PALETTE.lensEdge);
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 136, 0, Math.PI * 2);
  ctx.fill();
  // Lens rings.
  ctx.strokeStyle = 'rgba(90,120,130,0.6)';
  ctx.lineWidth = 3;
  for (const r of [100, 64, 30]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The crack — until it is mended.
  if (!f.lensMended) {
    ctx.strokeStyle = 'rgba(40,30,20,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 130);
    ctx.lineTo(cx + 10, cy - 60);
    ctx.lineTo(cx - 30, cy + 10);
    ctx.lineTo(cx + 24, cy + 80);
    ctx.lineTo(cx - 6, cy + 132);
    ctx.stroke();
    if (f.lensResined) {
      ctx.strokeStyle = 'rgba(200,160,60,0.7)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 130);
      ctx.lineTo(cx + 10, cy - 60);
      ctx.lineTo(cx - 30, cy + 10);
      ctx.lineTo(cx + 24, cy + 80);
      ctx.lineTo(cx - 6, cy + 132);
      ctx.stroke();
    }
  }
  // The beam, once the lamp burns. It sweeps when the clockwork is wound.
  if (f.lampLit) {
    const sweep = f.clockWound ? Math.sin(state.stepCount / 160) * 0.35 : 0;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.5 + sweep);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255,220,120,0.75)');
    beam.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255,210,110,0.30)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }
  // Oil lamp under the lens.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(600, 470, 80, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(640, 500, 52, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(632, 420, 16, 50);
  if (f.lampLit) {
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.ellipse(640, 408, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stairs down, lit enough to find in the dark.
  ctx.fillStyle = '#4a3f30';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(28 + i * 8, 560 - i * 18, 90 - i * 8, 14);
  ctx.fillStyle = 'rgba(255,214,106,0.12)';
  ctx.fillRect(28, 470, 90, 4);
  fleckPass(ctx, 'lamp');
}

// ------------------------------------------------------------ hotspot chrome
function paintHotspotChrome(ctx, state, hoverId) {
  const room = ROOMS[state.room];
  for (const h of room.hotspots) {
    const hovered = h.id === hoverId;
    const taken = h.take && state.flags[`${h.take}Taken`];
    if (taken) continue;
    if (!hovered) continue;
    ctx.save();
    ctx.strokeStyle = HOTSPOT_GLOW;
    ctx.fillStyle = HOTSPOT_GLOW_FILL;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    // The label: what it is, and what the cursor will do.
    ctx.font = '600 15px Georgia, serif';
    const label = `${h.label} — ${h.verb}`;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(W - tw - 28, h.x + h.w / 2 - tw / 2 - 8));
    const ly = Math.max(8, h.y - 30);
    ctx.fillStyle = 'rgba(20,14,8,0.85)';
    roundRect(ctx, lx, ly, tw + 16, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillText(label, lx + 8, ly + 17);
    ctx.restore();
  }
}

// ------------------------------------------------------------ entry points
export function drawScene(ctx, state, hoverId) {
  ctx.clearRect(0, 0, W, H);
  if (state.room === 'cottage') paintCottage(ctx, state);
  else if (state.room === 'cliff') paintCliff(ctx, state);
  else if (state.room === 'boathouse') paintBoathouse(ctx, state);
  else if (state.room === 'quay') paintQuay(ctx, state);
  else paintLamp(ctx, state);
  if (state.room === 'cottage') {
    drawCat(ctx, state);
    drawBram(ctx, state);
  }
  drawWren(ctx, state);
  paintHotspotChrome(ctx, state, hoverId);
  vignette(ctx);
}

// ------------------------------------------------------------ item icons
// The inventory strip draws these into small canvases, so the icons and the
// game share one art source. Each is a simple silhouette in the item's colour.
export function drawItemIcon(ctx, itemId, size) {
  const s = size;
  const c = s / 2;
  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.translate(c, c);
  if (itemId === 'watch') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 2, s * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f2e3c2';
    ctx.beginPath();
    ctx.arc(0, 2, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -s * 0.16);
    ctx.moveTo(0, 2);
    ctx.lineTo(s * 0.14, 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-3, -s * 0.42, 6, 6);
  } else if (itemId === 'candle') {
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(-s * 0.12, -s * 0.1, s * 0.24, s * 0.42);
    ctx.fillStyle = stateCandleFlame(ctx, s);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.22, s * 0.07, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'fish') {
    ctx.fillStyle = '#b8a88a';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.34, s * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.44, -s * 0.14);
    ctx.lineTo(s * 0.44, s * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.02, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-s * 0.16, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.36, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.26, s * 0.12);
    ctx.moveTo(s * 0.36, 0);
    ctx.lineTo(s * 0.36, s * 0.12);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.08, s * 0.26, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-s * 0.05, -s * 0.34, s * 0.1, s * 0.2);
    ctx.beginPath();
    ctx.moveTo(s * 0.05, -s * 0.3);
    ctx.lineTo(s * 0.34, -s * 0.12);
    ctx.lineTo(s * 0.34, s * 0.02);
    ctx.lineTo(s * 0.05, -s * 0.14);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'resin') {
    ctx.fillStyle = '#d9a521';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.34);
    ctx.quadraticCurveTo(s * 0.3, 0, 0, s * 0.32);
    ctx.quadraticCurveTo(-s * 0.3, 0, 0, -s * 0.34);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.08, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'rag') {
    ctx.fillStyle = '#cbb693';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.2);
    ctx.quadraticCurveTo(0, -s * 0.34, s * 0.3, -s * 0.14);
    ctx.quadraticCurveTo(s * 0.36, s * 0.16, s * 0.1, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.34, -s * 0.32, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, 0);
    ctx.lineTo(s * 0.2, -s * 0.06);
    ctx.stroke();
  } else if (itemId === 'crank') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.16, 0);
    ctx.lineTo(s * 0.3, -s * 0.2);
    ctx.lineTo(s * 0.3, s * 0.2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, 0);
    ctx.lineTo(-s * 0.36, 0);
    ctx.stroke();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#b3372e';
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(i * s * 0.14 - 2, -s * 0.28, 4, s * 0.5);
      ctx.fillStyle = '#f2e3c2';
      ctx.fillRect(i * s * 0.14 - 2, -s * 0.34, 4, 8);
      ctx.fillStyle = '#b3372e';
    }
  } else if (itemId === 'needle') {
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.24);
    ctx.lineTo(s * 0.28, -s * 0.26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.32, -s * 0.3, s * 0.08, 0, Math.PI * 2);
    ctx.stroke();
  } else if (itemId === 'flag') {
    ctx.strokeStyle = '#8a6420';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.36);
    ctx.lineTo(-s * 0.3, s * 0.36);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, -s * 0.34);
    ctx.lineTo(s * 0.34, -s * 0.2);
    ctx.lineTo(-s * 0.26, -s * 0.04);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'lantern') {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-s * 0.14, -s * 0.3, s * 0.28, s * 0.56);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.fillRect(-s * 0.09, -s * 0.2, s * 0.18, s * 0.36);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-s * 0.18, -s * 0.36, s * 0.36, s * 0.08);
    ctx.fillRect(-s * 0.18, s * 0.26, s * 0.36, s * 0.08);
    ctx.beginPath();
    ctx.arc(0, -s * 0.36, s * 0.08, Math.PI, 0);
    ctx.stroke();
  } else if (itemId === 'rope') {
    ctx.strokeStyle = '#cbb693';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.07, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function stateCandleFlame(ctx, s) {
  return PALETTE.fire;
}
