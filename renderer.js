// ============================================================================
// FILE: renderer.js — v9.7 LIVE HOVER RADIOPAQUE PIN + 3D LIQUID PYELOGRAM
// Hover on C-Arm OR Flank Map to preview pin live before clicking to pin!
// ============================================================================
const _origGetLiveAnatomy = window.getLiveAnatomy;
if (typeof _origGetLiveAnatomy === 'function') {
  window.getLiveAnatomy = function () {
    const live = _origGetLiveAnatomy();
    if (state.caseIdx === 9 && state.depthMm > 45 && !state.hydro) {
      const ng = getNeedle3D();
      const extraPush = Math.min(7.5, (state.depthMm - 45) * 0.35);
      const sx = ng.dir.x * extraPush, sy = ng.dir.y * extraPush;
      live.pelvis.x += sx; live.pelvis.y += sy;
      Object.keys(live.calyces).forEach(k => { live.calyces[k].x += sx; live.calyces[k].y += sy; });
      live.targetCalyx = live.calyces[state.targetKey];
    }
    return live;
  };
}

// State for Radiopaque Skin Marker Pins/Needles & Live Pre-Pin Hover Preview
state.skinMarkers = [];       // Array of { x1, y1, x2, y2, isDot } at skin z = 0
state.activeMarkerDraft = null;
state.hoverMarker = null;     // Live { x, y } on skin (z = 0) before clicking to pin!
state.markerToolOn = false;
state.showAxisLine = true;

// Inject Checkbox Wrap Fix & Flank Map Marker Toolbar Buttons
(function injectFlankMarkerControls() {
  if (!document.getElementById('tinySimFixes')) {
    const st = document.createElement('style');
    st.id = 'tinySimFixes';
    st.textContent = '.coach-item > span:first-child { white-space: nowrap; flex-shrink: 0; }';
    document.head.appendChild(st);
  }

  const snapBtn = document.getElementById('snapOptBtn');
  const btnWrap = snapBtn ? snapBtn.parentElement : null;
  if (!btnWrap || document.getElementById('markerToolBtn')) return;

  const mkBtn = document.createElement('button');
  mkBtn.id = 'markerToolBtn';
  mkBtn.style.cssText = 'padding:2px 5px;font-size:9.8px;border-color:#c084fc;color:#e9d5ff;font-weight:700;';
  mkBtn.textContent = '📌 Marker: OFF';
  mkBtn.title = 'Hover over C-Arm or Flank Map to preview a live radiopaque hemostat pin. Click to pin dot, or drag to lay a marker needle!';
  mkBtn.onclick = () => {
    state.markerToolOn = !state.markerToolOn;
    state.hoverMarker = null;
    state.activeMarkerDraft = null;
    mkBtn.textContent = state.markerToolOn ? '📌 Marker: ON (Click/Drag)' : '📌 Marker: OFF';
    mkBtn.style.background = state.markerToolOn ? '#7e22ce' : '';
    mkBtn.style.color = state.markerToolOn ? '#fff' : '#e9d5ff';
    skinCanvas.style.cursor = state.markerToolOn ? 'crosshair' : 'default';
    fluoroCanvas.style.cursor = state.markerToolOn ? 'crosshair' : 'default';
    state.lihDirty = true;
  };

  const undoBtn = document.createElement('button');
  undoBtn.id = 'undoMarkerBtn';
  undoBtn.style.cssText = 'padding:2px 5px;font-size:9.8px;color:#cbd5e1;';
  undoBtn.textContent = '↩';
  undoBtn.title = 'Undo last pinned skin marker';
  undoBtn.onclick = () => {
    state.skinMarkers.pop();
    state.lihDirty = true;
  };

  const clrBtn = document.createElement('button');
  clrBtn.id = 'clearMarkersBtn';
  clrBtn.style.cssText = 'padding:2px 5px;font-size:9.8px;color:#fca5a5;';
  clrBtn.textContent = '🗑';
  clrBtn.title = 'Clear all pinned skin markers';
  clrBtn.onclick = () => {
    state.skinMarkers = [];
    state.activeMarkerDraft = null;
    state.lihDirty = true;
  };

  const axisBtn = document.createElement('button');
  axisBtn.id = 'toggleAxisBtn';
  axisBtn.style.cssText = 'padding:2px 5px;font-size:9.8px;';
  axisBtn.textContent = '👁️ Hide Axis';
  axisBtn.title = 'Hide or show the helper blue dashed calyceal extension line on the Flank Map';
  axisBtn.onclick = () => {
    state.showAxisLine = !state.showAxisLine;
    axisBtn.textContent = state.showAxisLine ? '👁️ Hide Axis' : '👁️ Show Axis';
    axisBtn.classList.toggle('warn-active', !state.showAxisLine);
  };

  btnWrap.appendChild(mkBtn);
  btnWrap.appendChild(undoBtn);
  btnWrap.appendChild(clrBtn);
  btnWrap.appendChild(axisBtn);
})();

// Exact 3D inverse projection: maps any mouse position on the C-Arm screen directly onto the patient's skin plane (z = 0)!
function fluoroEventToSkinCoords(e) {
  const rect = fluoroCanvas.getBoundingClientRect();
  const px = e.clientX - rect.left, py = e.clientY - rect.top;
  const cx = rect.width / 2, cy = rect.height * 0.48;
  const scale = (Math.min(rect.width, rect.height) * 0.44) / 74;
  const u = (px - cx) / scale;
  const v = (cy - py) / scale;

  const c = getLiveAnatomy();
  const iso = { x: 74, y: 4, z: c.targetCalyx.z };
  const a = state.cArmAx * Math.PI / 180;
  const b = state.cArmOb * Math.PI / 180;
  const dz = -iso.z; // Skin is at z = 0

  const dx = (u - dz * Math.sin(a)) / Math.max(0.25, Math.cos(a));
  const z1 = -dx * Math.sin(a) + dz * Math.cos(a);
  const dy = (v - z1 * Math.sin(b)) / Math.max(0.25, Math.cos(b));

  return { x: iso.x + dx, y: iso.y + dy };
}

function skinEventToSkinCoords(e) {
  const rect = skinCanvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 185, rect.height / 145);
  const ox = 20 * scale, oy = rect.height * 0.48;
  return {
    x: (e.clientX - rect.left - ox) / scale,
    y: (oy - (e.clientY - rect.top)) / scale
  };
}

// Capture-phase listeners on BOTH fluoroCanvas AND skinCanvas for live hover preview & pinning!
(function bindLiveHoverAndPinning() {
  function attachMarkerSurface(canvasEl, coordFn) {
    canvasEl.addEventListener('pointermove', e => {
      if (!state.markerToolOn) return;
      const pt = coordFn(e);
      state.hoverMarker = pt;
      if (state.activeMarkerDraft) {
        e.stopImmediatePropagation();
        state.activeMarkerDraft.x2 = pt.x;
        state.activeMarkerDraft.y2 = pt.y;
        state.activeMarkerDraft.isDot = Math.hypot(pt.x - state.activeMarkerDraft.x1, pt.y - state.activeMarkerDraft.y1) < 4.5;
      }
      if (state.contFluoro || state.pedalDown) state.lihDirty = true;
    }, true);

    canvasEl.addEventListener('pointerleave', () => {
      if (!state.activeMarkerDraft) {
        state.hoverMarker = null;
        if (state.contFluoro || state.pedalDown) state.lihDirty = true;
      }
    });

    canvasEl.addEventListener('pointerdown', e => {
      if (!state.markerToolOn) return;
      if (e.target.tagName === 'BUTTON') return;
      // Ignore right-edge depth scrubber on fluoroCanvas
      if (canvasEl === fluoroCanvas) {
        const rect = fluoroCanvas.getBoundingClientRect();
        if (e.clientX - rect.left > rect.width - 44) return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      const pt = coordFn(e);
      state.hoverMarker = pt;
      state.activeMarkerDraft = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, isDot: true };
      canvasEl.setPointerCapture(e.pointerId);
      state.lihDirty = true;
    }, true);

    const finishPin = e => {
      if (!state.activeMarkerDraft) return;
      e.stopImmediatePropagation();
      state.skinMarkers.push({ ...state.activeMarkerDraft });
      state.activeMarkerDraft = null;
      state.lihDirty = true;
    };
    canvasEl.addEventListener('pointerup', finishPin, true);
    canvasEl.addEventListener('pointercancel', finishPin, true);
  }

  attachMarkerSurface(skinCanvas, skinEventToSkinCoords);
  attachMarkerSurface(fluoroCanvas, fluoroEventToSkinCoords);
})();

const _origInitCase = window.initCase;
if (typeof _origInitCase === 'function') {
  window.initCase = function (idx, keepCalyx) {
    if (!keepCalyx) {
      state.skinMarkers = [];
      state.activeMarkerDraft = null;
      state.hoverMarker = null;
    }
    _origInitCase(idx, keepCalyx);
  };
}

// Dedicated offscreen layer for seamless liquid contrast pyelogram
const pyeloCanvas = document.createElement('canvas');
const pyeloCtx = pyeloCanvas.getContext('2d');

const xrayNoiseTile = document.createElement('canvas');
xrayNoiseTile.width = 180;
xrayNoiseTile.height = 180;
(function buildXrayGrain() {
  const nCtx = xrayNoiseTile.getContext('2d');
  const img = nCtx.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 70;
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
    img.data[i + 3] = 18;
  }
  nCtx.putImageData(img, 0, 0);
})();

function resizeAll() {
  [fluoroCanvas, skinCanvas, benchCanvas].forEach(c => {
    const r = c.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(r.width * dpr), h = Math.floor(r.height * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; state.lihDirty = true; }
  });
  if (lihCanvas.width !== fluoroCanvas.width || lihCanvas.height !== fluoroCanvas.height) {
    lihCanvas.width = fluoroCanvas.width; lihCanvas.height = fluoroCanvas.height;
    pyeloCanvas.width = fluoroCanvas.width; pyeloCanvas.height = fluoroCanvas.height;
    state.lihDirty = true;
  }
}

let lastT = performance.now();
function loop(now) {
  const dt = (now - lastT) / 1000;
  lastT = now;

  if (state.autoPlaying) tickAutoSolve(dt);
  if (state.respMode === 'tidal') {
    state.tidalPhase += dt * 1.8;
    if (state.contFluoro || state.pedalDown) state.lihDirty = true;
  }

  const liveFluoro = state.contFluoro || state.pedalDown || state.autoPlaying;
  resizeAll();

  if (liveFluoro || state.lihDirty) {
    drawFluoroBuffer(lihCtx, lihCanvas.width, lihCanvas.height, liveFluoro);
    state.lihDirty = false;
  }

  fCtx.clearRect(0, 0, fluoroCanvas.width, fluoroCanvas.height);
  fCtx.drawImage(lihCanvas, 0, 0);
  drawFluoroHUD(fCtx, fluoroCanvas.width, fluoroCanvas.height, liveFluoro);
  drawSkinSurface(sCtx, skinCanvas.width, skinCanvas.height);

  if (state.workbench === 'anatomy') drawAnatomyBench(bCtx, benchCanvas.width, benchCanvas.height);
  else if (state.workbench === 'compare') drawTechniqueCompareBench(bCtx, benchCanvas.width, benchCanvas.height);
  else drawUltrasoundBench(bCtx, benchCanvas.width, benchCanvas.height);

  requestAnimationFrame(loop);
}

// ----------------------------------------------------------------------------
// 1. REALISTIC C-ARM FLUOROSCOPY (WITH LIVE PRE-PIN HEMOSTAT + PINNED MARKERS)
// ----------------------------------------------------------------------------
function drawFluoroBuffer(ctx, w, h, isLive) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2, cy = h * 0.48, rad = Math.min(w, h) * 0.44, scale = rad / 74;

  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = '#d6dde5';
  ctx.fill();
  ctx.clip();

  const vig = ctx.createRadialGradient(cx, cy, rad * 0.25, cx, cy, rad);
  vig.addColorStop(0, 'rgba(244, 248, 252, 0.35)');
  vig.addColorStop(0.72, 'rgba(148, 163, 184, 0.26)');
  vig.addColorStop(1, 'rgba(30, 41, 59, 0.78)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const c = getLiveAnatomy();
  const d = computeDiagnostics();
  const iso = { x: 74, y: 4, z: c.targetCalyx.z };
  const proj = pt => {
    const p = project3D(pt, iso);
    return { x: cx + p.u * scale, y: cy - p.v * scale };
  };

  // A. SOFT-TISSUE PSOAS & BEAN-SHAPED RENAL SHADOW
  const psoasTop = proj({ x: 30, y: 60, z: 78 }), psoasBot = proj({ x: 52, y: -74, z: 82 }), psoasMed = proj({ x: 6, y: -74, z: 78 });
  ctx.save();
  ctx.filter = `blur(${Math.max(2, scale * 1.6)}px)`;
  ctx.beginPath();
  ctx.moveTo(psoasMed.x, psoasTop.y); ctx.lineTo(psoasTop.x, psoasTop.y);
  ctx.lineTo(psoasBot.x, psoasBot.y); ctx.lineTo(psoasMed.x, psoasBot.y);
  ctx.closePath(); ctx.fillStyle = 'rgba(71, 85, 105, 0.13)'; ctx.fill();

  const pKidC = proj({ x: c.pelvis.x + 15, y: c.pelvis.y + 4, z: c.pelvis.z - 8 });
  ctx.save();
  ctx.translate(pKidC.x, pKidC.y); ctx.rotate(c.stoneType === 'horseshoe' ? 0.16 : -0.14);
  ctx.beginPath();
  ctx.moveTo(-14 * scale, -44 * scale);
  ctx.bezierCurveTo(26 * scale, -54 * scale, 42 * scale, -22 * scale, 36 * scale, 6 * scale);
  ctx.bezierCurveTo(32 * scale, 38 * scale, 12 * scale, 52 * scale, -14 * scale, 40 * scale);
  ctx.bezierCurveTo(-24 * scale, 32 * scale, -14 * scale, 14 * scale, -18 * scale, 0);
  ctx.bezierCurveTo(-14 * scale, -14 * scale, -24 * scale, -34 * scale, -14 * scale, -44 * scale);
  ctx.closePath(); ctx.fillStyle = 'rgba(71, 85, 105, 0.21)'; ctx.fill();
  ctx.lineWidth = 1.5 * scale; ctx.strokeStyle = 'rgba(51, 65, 85, 0.20)'; ctx.stroke();
  ctx.restore();

  if (c.stoneType === 'horseshoe') {
    const isth1 = proj({ x: 8, y: c.pelvis.y - 18, z: 82 }), isth2 = proj({ x: c.pelvis.x + 14, y: c.pelvis.y - 14, z: 76 });
    ctx.beginPath(); ctx.moveTo(isth1.x, isth1.y); ctx.lineTo(isth2.x, isth2.y);
    ctx.lineWidth = 20 * scale; ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)'; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();

  // B. ANATOMICAL LUMBAR SPINE
  ctx.save();
  for (let vy = -52; vy <= 52; vy += 26) {
    const vc = proj({ x: 10, y: vy, z: 75 }), tp = proj({ x: 38, y: vy + 1, z: 72 });
    const vw = 16 * scale, vh = 10.5 * scale;
    ctx.beginPath(); ctx.moveTo(vc.x + vw * 0.7, vc.y - 3.2 * scale); ctx.quadraticCurveTo(tp.x, tp.y - 2.6 * scale, tp.x + 5 * scale, tp.y); ctx.quadraticCurveTo(tp.x, tp.y + 3.2 * scale, vc.x + vw * 0.7, vc.y + 3.8 * scale); ctx.fillStyle = 'rgba(90, 102, 118, 0.34)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(vc.x - vw, vc.y - vh); ctx.quadraticCurveTo(vc.x, vc.y - vh * 0.9, vc.x + vw, vc.y - vh); ctx.quadraticCurveTo(vc.x + vw * 0.85, vc.y, vc.x + vw, vc.y + vh); ctx.quadraticCurveTo(vc.x, vc.y + vh * 0.9, vc.x - vw, vc.y + vh); ctx.quadraticCurveTo(vc.x - vw * 0.85, vc.y, vc.x - vw, vc.y - vh); ctx.closePath();
    ctx.fillStyle = 'rgba(84, 96, 112, 0.36)'; ctx.fill(); ctx.lineWidth = 1.4 * scale; ctx.strokeStyle = 'rgba(51, 65, 85, 0.38)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(vc.x + vw * 0.55, vc.y - 1.5 * scale, 3.2 * scale, 4.6 * scale, 0.1, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)'; ctx.lineWidth = 1.5 * scale; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(vc.x, vc.y + 1.5 * scale, 2.0 * scale, 5.0 * scale, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(51, 65, 85, 0.35)'; ctx.fill();
  }
  ctx.restore();

  // C. RADIOLUCENT COLONIC GAS
  const isRetroColon = c.stoneType === 'retrorenal_colon';
  const colX = isRetroColon ? 104 : (state.caseIdx === 4 ? 148 : 132), colZ = isRetroColon ? 38 : (state.caseIdx === 4 ? 80 : 58);
  const haustra = [{ dy: -38, rx: 12, ry: 8.5 }, { dy: -23, rx: 14, ry: 9.5 }, { dy: -8, rx: 13, ry: 8.8 }, { dy: 7, rx: 11.5, ry: 8 }, { dy: 21, rx: 10.5, ry: 7.5 }];
  ctx.save();
  haustra.forEach(hb => {
    const pc = proj({ x: colX + Math.sin(hb.dy * 0.3) * 2.5, y: hb.dy, z: colZ });
    const g = ctx.createRadialGradient(pc.x, pc.y, 1, pc.x, pc.y, hb.rx * scale);
    g.addColorStop(0, isRetroColon ? 'rgba(255, 255, 255, 0.62)' : 'rgba(248, 250, 252, 0.42)');
    g.addColorStop(0.75, isRetroColon ? 'rgba(241, 245, 249, 0.32)' : 'rgba(241, 245, 249, 0.18)');
    g.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(pc.x, pc.y, hb.rx * scale, hb.ry * scale, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)'; ctx.lineWidth = 1.0 * scale; ctx.stroke();
  });
  if (isRetroColon) {
    const pLbl = proj({ x: colX, y: -49, z: colZ });
    ctx.fillStyle = 'rgba(51, 65, 85, 0.78)'; ctx.font = `bold ${Math.max(9, Math.round(scale * 3.0))}px sans-serif`; ctx.fillText('Colon Gas', pLbl.x - 16 * scale, pLbl.y);
  }
  ctx.restore();

  // D. CORTICAL 11TH & 12TH RIBS
  const drawRib = (ry, lbl) => {
    const r1 = proj({ x: 24, y: ry + 14.5, z: 18 }), r2 = proj({ x: 74, y: ry + 4, z: 18 }), r3 = proj({ x: 118, y: ry - 5, z: 22 });
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r1.x, r1.y); ctx.quadraticCurveTo(r2.x, r2.y, r3.x, r3.y); ctx.lineWidth = 8.6 * scale; ctx.strokeStyle = 'rgba(71, 85, 105, 0.44)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r1.x, r1.y); ctx.quadraticCurveTo(r2.x, r2.y, r3.x, r3.y); ctx.lineWidth = 5.2 * scale; ctx.strokeStyle = 'rgba(160, 174, 192, 0.30)'; ctx.stroke();
    ctx.fillStyle = '#334155'; ctx.font = `bold ${Math.max(9.5, Math.round(scale * 3.4))}px sans-serif`; ctx.fillText(lbl, r3.x - 18 * scale, r3.y - 6 * scale);
    ctx.restore();
  };
  drawRib(c.rib12Y, '12th Rib');
  drawRib(c.rib12Y + 28, '11th Rib');

  // E. URETER + 5Fr URETERAL CATHETER
  const pPel = proj(c.pelvis), pUPJ = proj({ x: c.pelvis.x - 6, y: c.pelvis.y - 16, z: c.pelvis.z + 2 }), u1 = proj({ x: c.pelvis.x - 11, y: -74, z: c.pelvis.z });
  ctx.save();
  ctx.beginPath(); ctx.moveTo(u1.x, u1.y); ctx.quadraticCurveTo(u1.x + (c.stoneType === 'horseshoe' ? 18 : 6) * scale, (u1.y + pUPJ.y) / 2, pUPJ.x, pUPJ.y);
  ctx.lineWidth = (state.hydro ? 4.2 : 3.2) * scale; ctx.strokeStyle = 'rgba(30, 41, 59, 0.56)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u1.x, u1.y); ctx.quadraticCurveTo(u1.x + (c.stoneType === 'horseshoe' ? 18 : 6) * scale, (u1.y + pUPJ.y) / 2, pUPJ.x, pUPJ.y);
  ctx.lineTo(pPel.x + 2 * scale, pPel.y + 2 * scale); ctx.lineWidth = 1.15 * scale; ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)'; ctx.stroke();
  ctx.restore();

  // F. SEAMLESS LIQUID-CONTRAST 3D LOFTED PYELOGRAM
  function renderLiquid3DCalyxLayer(targetCtx, calList, includePelvis) {
    targetCtx.save(); targetCtx.clearRect(0, 0, w, h); targetCtx.fillStyle = '#0f1726';
    if (includePelvis) {
      const pRad = ((c.stoneType === 'bifid' ? 9.5 : 13.0) + (state.hydro ? 2.0 : 0)) * scale;
      targetCtx.beginPath();
      targetCtx.moveTo(pPel.x - pRad * 0.55, pPel.y - pRad * 0.85);
      targetCtx.bezierCurveTo(pPel.x + pRad * 0.95, pPel.y - pRad * 1.05, pPel.x + pRad * 1.1, pPel.y + pRad * 0.75, pPel.x + pRad * 0.25, pPel.y + pRad * 1.0);
      targetCtx.quadraticCurveTo(pUPJ.x + 2 * scale, pUPJ.y, pUPJ.x - 1 * scale, pUPJ.y);
      targetCtx.quadraticCurveTo(pPel.x - pRad * 0.95, pPel.y + pRad * 0.25, pPel.x - pRad * 0.55, pPel.y - pRad * 0.85);
      targetCtx.closePath(); targetCtx.fill();
    }

    const papillaCarves = [];
    calList.forEach(({ cal, isSelected }) => {
      if (cal.isDiverticulum && !state.diverticulumOpacified) return;
      const origin3D = (c.stoneType === 'bifid' && cal.y < 0) ? { x: c.pelvis.x - 4, y: -18, z: c.pelvis.z } : c.pelvis;
      const ax = cal.x - origin3D.x, ay = cal.y - origin3D.y, az = cal.z - origin3D.z;
      const len3D = Math.hypot(ax, ay, az) || 1;
      const ux = ax / len3D, uy = ay / len3D, uz = az / len3D;

      let rx = 0, ry = 1, rz = 0; if (Math.abs(uy) > 0.88) { rx = 1; ry = 0; rz = 0; }
      let e1x = uy * rz - uz * ry, e1y = uz * rx - ux * rz, e1z = ux * ry - uy * rx;
      const e1Len = Math.hypot(e1x, e1y, e1z) || 1; e1x /= e1Len; e1y /= e1Len; e1z /= e1Len;
      const e2x = uy * e1z - uz * e1y, e2y = uz * e1x - ux * e1z, e2z = ux * e1y - uy * e1x;

      const neckR = ((cal.neckW || 8) * 0.42) + (state.hydro ? 0.65 : 0);
      const cupR = (cal.cupR || 7.5) * (state.hydro ? 1.06 : 0.96);
      const dimple = isSelected ? d.dimpleFactor : 0;

      const profile = [
        { t: 0.00, r: neckR * 1.15 }, { t: 0.25, r: neckR * 0.72 }, { t: 0.50, r: neckR * 0.62 },
        { t: 0.70, r: neckR * 0.82 }, { t: 0.86, r: cupR * 0.86 },  { t: 0.98, r: cupR * 1.04 }, { t: 1.06, r: cupR * 0.98 }
      ];
      const segs = 16;
      const projectedRings = profile.map(pf => {
        const dimpPush = (pf.t > 0.84 && dimple > 0.05) ? -dimple * 2.8 : 0;
        const cx3 = origin3D.x + ax * pf.t + ux * dimpPush, cy3 = origin3D.y + ay * pf.t + uy * dimpPush, cz3 = origin3D.z + az * pf.t + uz * dimpPush;
        const pts = [];
        for (let i = 0; i < segs; i++) {
          const phi = (i / segs) * Math.PI * 2, cp = Math.cos(phi), sp = Math.sin(phi);
          pts.push(proj({ x: cx3 + pf.r * (cp * e1x + sp * e2x), y: cy3 + pf.r * (cp * e1y + sp * e2y), z: cz3 + pf.r * (cp * e1z + sp * e2z) }));
        }
        return pts;
      });

      for (let k = 0; k < projectedRings.length - 1; k++) {
        const rA = projectedRings[k], rB = projectedRings[k + 1];
        for (let i = 0; i < segs; i++) {
          const j = (i + 1) % segs;
          targetCtx.beginPath(); targetCtx.moveTo(rA[i].x, rA[i].y); targetCtx.lineTo(rA[j].x, rA[j].y);
          targetCtx.lineTo(rB[j].x, rB[j].y); targetCtx.lineTo(rB[i].x, rB[i].y); targetCtx.closePath(); targetCtx.fill();
        }
      }
      const lastR = projectedRings[projectedRings.length - 1];
      targetCtx.beginPath(); lastR.forEach((p, idx) => idx === 0 ? targetCtx.moveTo(p.x, p.y) : targetCtx.lineTo(p.x, p.y)); targetCtx.closePath(); targetCtx.fill();

      const papT = state.hydro ? 1.15 : 1.07;
      const papPt = proj({ x: origin3D.x + ax * papT - ux * dimple * 2.2, y: origin3D.y + ay * papT - uy * dimple * 2.2, z: origin3D.z + az * papT - uz * dimple * 2.2 });
      papillaCarves.push({ x: papPt.x, y: papPt.y, r: cupR * (state.hydro ? 0.56 : 0.72) * scale });
    });

    targetCtx.globalCompositeOperation = 'destination-out';
    papillaCarves.forEach(pc => {
      const g = targetCtx.createRadialGradient(pc.x, pc.y, pc.r * 0.12, pc.x, pc.y, pc.r);
      g.addColorStop(0, state.hydro ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.68)');
      g.addColorStop(0.65, state.hydro ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.42)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      targetCtx.fillStyle = g; targetCtx.beginPath(); targetCtx.arc(pc.x, pc.y, pc.r, 0, Math.PI * 2); targetCtx.fill();
    });
    targetCtx.restore();
  }

  renderLiquid3DCalyxLayer(pyeloCtx, [{ cal: c.antCalyx, isSelected: false }], false);
  ctx.save(); ctx.globalAlpha = state.caseIdx === 4 ? 0.66 : 0.44; ctx.filter = `blur(${Math.max(0.8, scale * 0.45)}px)`; ctx.drawImage(pyeloCanvas, 0, 0); ctx.restore();

  const postList = Object.keys(c.calyces).map(k => ({ cal: c.calyces[k], isSelected: k === state.targetKey }));
  renderLiquid3DCalyxLayer(pyeloCtx, postList, true);
  ctx.save(); ctx.globalAlpha = state.hydro ? 0.88 : 0.82; ctx.filter = `blur(${Math.max(0.9, scale * 0.42)}px)`; ctx.drawImage(pyeloCanvas, 0, 0); ctx.restore();

  Object.keys(c.calyces).forEach(k => {
    const cal = c.calyces[k];
    if (cal.isDiverticulum && !state.diverticulumOpacified) return;
    const pCal = proj(cal), cr = (cal.cupR || 7.5) * scale;
    if (state.airBolus) {
      const airR = cr * 0.72, ag = ctx.createRadialGradient(pCal.x, pCal.y, 1, pCal.x, pCal.y, airR);
      ag.addColorStop(0, 'rgba(255, 255, 255, 0.94)'); ag.addColorStop(0.75, 'rgba(241, 245, 249, 0.76)'); ag.addColorStop(1, 'rgba(203, 213, 225, 0)');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(pCal.x, pCal.y, airR, 0, Math.PI * 2); ctx.fill();
    }
    if (k === state.targetKey && !state.examMode) {
      ctx.save(); ctx.beginPath(); ctx.arc(pCal.x, pCal.y, cr + 2.8 * scale, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
  });

  // G. ORGANIC RADIOPAQUE CALCULI
  const drawOrganicStone = (pt, r) => {
    const s = proj(pt);
    const sg = ctx.createRadialGradient(s.x - r * 0.2 * scale, s.y - r * 0.2 * scale, r * 0.1 * scale, s.x, s.y, r * scale);
    sg.addColorStop(0, 'rgba(6, 10, 18, 0.96)'); sg.addColorStop(0.75, 'rgba(15, 23, 36, 0.90)'); sg.addColorStop(1, 'rgba(30, 41, 59, 0.30)');
    ctx.beginPath(); ctx.ellipse(s.x, s.y, r * scale, r * 0.82 * scale, 0.35, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
  };
  if (c.stoneType === 'staghorn' || c.stoneType === 'upper_staghorn') {
    const keys = c.stoneType === 'staghorn' ? ['lower_lat', 'middle', 'upper'] : ['upper', 'middle'];
    keys.forEach(k => {
      if (!c.calyces[k]) return;
      const cal = c.calyces[k];
      const bEnd = proj({ x: c.pelvis.x + (cal.x - c.pelvis.x) * 0.56, y: c.pelvis.y + (cal.y - c.pelvis.y) * 0.56, z: c.pelvis.z + (cal.z - c.pelvis.z) * 0.56 });
      ctx.beginPath(); ctx.moveTo(pPel.x, pPel.y); ctx.lineTo(bEnd.x, bEnd.y);
      ctx.lineWidth = 5.4 * scale; ctx.strokeStyle = 'rgba(8, 12, 22, 0.92)'; ctx.lineCap = 'round'; ctx.stroke();
    });
    drawOrganicStone(c.pelvis, 9.0);
  } else if (c.stoneType === 'diverticulum') {
    drawOrganicStone(c.calyces.middle, 4.4);
  } else {
    drawOrganicStone(c.pelvis, 8.0);
  }

  state.blushClouds.forEach(bl => {
    const pb = proj(bl);
    const g = ctx.createRadialGradient(pb.x, pb.y, 2, pb.x, pb.y, bl.r * scale);
    g.addColorStop(0, 'rgba(15, 23, 42, 0.86)'); g.addColorStop(0.6, 'rgba(30, 41, 59, 0.58)'); g.addColorStop(1, 'rgba(30, 41, 59, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pb.x, pb.y, bl.r * scale, 0, Math.PI * 2); ctx.fill();
  });

  // H. PINNED RADIOPAQUE SKIN MARKERS & LIVE PRE-PIN HEMOSTAT PREVIEW (z = 0)
  ctx.save();
  // 1. Live Pre-Pin Hover Hemostat Tip / Pin (Visible while moving cursor BEFORE clicking to pin!)
  if (state.markerToolOn && state.hoverMarker && !state.activeMarkerDraft) {
    const ph = proj({ x: state.hoverMarker.x, y: state.hoverMarker.y, z: 0 });
    const phTail = proj({ x: state.hoverMarker.x + 28, y: state.hoverMarker.y - 12, z: 0 });
    // Tapered radiopaque hemostat jaw shadow leading right to the pin point
    ctx.beginPath();
    ctx.moveTo(ph.x, ph.y);
    ctx.lineTo(phTail.x, phTail.y - 2.6 * scale);
    ctx.lineTo(phTail.x, phTail.y + 2.6 * scale);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fill();
    // Crisp pre-pin target crosshair & pinhead
    ctx.beginPath(); ctx.arc(ph.x, ph.y, 2.2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'; ctx.fill();
    ctx.beginPath(); ctx.arc(ph.x, ph.y, 5.2 * scale, 0, Math.PI * 2);
    ctx.lineWidth = 1.2 * scale; ctx.strokeStyle = 'rgba(126, 34, 206, 0.75)'; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
  }

  // 2. Pinned Skin Pins & Marker Needles (plus active drag draft)
  const allMarkers = state.activeMarkerDraft ? [...state.skinMarkers, state.activeMarkerDraft] : state.skinMarkers;
  allMarkers.forEach((m, idx) => {
    const p1 = proj({ x: m.x1, y: m.y1, z: 0 });
    if (m.isDot) {
      // Crisp radiopaque metal pin pinned onto skin!
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 2.6 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#090d14'; ctx.fill();
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 4.8 * scale, 0, Math.PI * 2);
      ctx.lineWidth = 1.3 * scale; ctx.strokeStyle = 'rgba(15, 23, 42, 0.80)'; ctx.stroke();
      // Subtle M1/M2 tag
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.font = `bold ${Math.max(8.5, Math.round(scale * 2.8))}px monospace`;
      ctx.fillText(`M${idx + 1}`, p1.x + 5.5 * scale, p1.y - 3 * scale);
    } else {
      const p2 = proj({ x: m.x2, y: m.y2, z: 0 });
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
      ctx.lineWidth = 1.7 * scale; ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)'; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.rect(p1.x - 2.6 * scale, p1.y - 2.6 * scale, 5.2 * scale, 5.2 * scale);
      ctx.lineWidth = 1.4 * scale; ctx.strokeStyle = '#090d14'; ctx.stroke();
    }
  });
  ctx.restore();

  // I. ACTIVE 18G CHIBA PUNCTURE NEEDLE & LUER-LOCK HUB
  const ng = getNeedle3D();
  const pTip = proj(ng.tip), pHub = proj(ng.hub);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(pHub.x, pHub.y); ctx.lineTo(pTip.x, pTip.y);
  ctx.lineWidth = 2.1 * scale; ctx.strokeStyle = '#06090f'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(pTip.x, pTip.y, 1.3 * scale, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill();
  ctx.beginPath(); ctx.arc(pHub.x, pHub.y, 5.2 * scale, 0, Math.PI * 2); ctx.lineWidth = 2.4 * scale; ctx.strokeStyle = '#090d14'; ctx.stroke();
  ctx.beginPath(); ctx.arc(pHub.x, pHub.y, 2.2 * scale, 0, Math.PI * 2); ctx.lineWidth = 1.0 * scale; ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'; ctx.stroke();
  ctx.restore();

  // J. FLUOROSCOPIC X-RAY QUANTUM MOTTLE
  ctx.save();
  const pat = ctx.createPattern(xrayNoiseTile, 'repeat');
  const jitterX = isLive ? Math.floor(Math.random() * 180) : 0;
  const jitterY = isLive ? Math.floor(Math.random() * 180) : 0;
  ctx.translate(jitterX, jitterY); ctx.fillStyle = pat; ctx.fillRect(-jitterX, -jitterY, w, h);
  ctx.restore();

  ctx.restore();
}

function drawFluoroHUD(ctx, w, h, isLive) {
  ctx.save();
  if (!isLive) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.2;
    ctx.fillRect(10, 10, 226, 22); ctx.strokeRect(10, 10, 226, 22);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 10px monospace';
    ctx.fillText('⏸ LAST IMAGE HOLD (HOLD SPACE)', 17, 25);
  } else {
    ctx.fillStyle = 'rgba(185, 28, 28, 0.85)'; ctx.fillRect(10, 10, 126, 20);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace';
    ctx.fillText('☢ LIVE X-RAY ON', 17, 24);
  }
  if (state.markerToolOn) {
    ctx.fillStyle = 'rgba(126, 34, 206, 0.88)';
    ctx.fillRect(10, 36, 260, 19);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('📌 PIN MODE: Hover to aim, Click to pin, Drag for line', 16, 49);
  }
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 2. PRONE FLANK MAP (WITH LIVE HOVER PIN RETICLE + PINNED MARKERS)
// ----------------------------------------------------------------------------
function drawSkinSurface(ctx, w, h) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#1b1817'; ctx.fillRect(0, 0, w, h);

  const scale = Math.min(w / 185, h / 145);
  const ox = 20 * scale, oy = h * 0.48;
  const toSkin = (x, y) => ({ x: ox + x * scale, y: oy - y * scale });
  const c = getLiveAnatomy(), ng = getNeedle3D(), dyResp = getRespShift();

  const pPara = toSkin(55, 0);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.08)'; ctx.fillRect(0, 0, pPara.x, h);
  ctx.beginPath(); ctx.moveTo(pPara.x, 0); ctx.lineTo(pPara.x, h); ctx.strokeStyle = '#f59e0b'; ctx.stroke();

  const colonX = c.stoneType === 'retrorenal_colon' ? 104 : (state.caseIdx === 4 ? 148 : 128);
  const pPAL = toSkin(colonX, 0);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fillRect(pPAL.x, 0, w - pPAL.x, h);
  ctx.beginPath(); ctx.moveTo(pPAL.x, 0); ctx.lineTo(pPAL.x, h); ctx.strokeStyle = '#ef4444'; ctx.stroke();
  if (c.stoneType === 'retrorenal_colon') {
    ctx.fillStyle = '#f87171'; ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('RETRORENAL COLON!', pPAL.x + 4, 14);
  }

  const drawSkinRib = (ry, label) => {
    const r1 = toSkin(35, ry + 12), r2 = toSkin(118, ry - 5);
    ctx.beginPath(); ctx.moveTo(r1.x, r1.y); ctx.lineTo(r2.x, r2.y);
    ctx.lineWidth = 6.2 * scale; ctx.strokeStyle = 'rgba(148, 163, 184, 0.30)'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(203, 213, 225, 0.55)'; ctx.font = `${Math.max(8.5, Math.round(scale * 3.1))}px sans-serif`;
    ctx.fillText(label, r1.x + 2 * scale, r1.y - 5 * scale);
  };
  drawSkinRib(c.rib12Y, '12th Rib');
  drawSkinRib(c.rib12Y + 28, '11th Rib');

  ctx.font = `${Math.max(9.2, Math.round(scale * 3.5))}px sans-serif`;
  const rawCalyces = CASES[state.caseIdx].calyces;
  for (const k of Object.keys(rawCalyces)) {
    const cal = rawCalyces[k];
    const pC = toSkin(cal.x, cal.y + dyResp);
    const isSel = k === state.targetKey;
    ctx.beginPath(); ctx.arc(pC.x, pC.y, (isSel ? 5.2 : 3.6) * scale, 0, Math.PI * 2);
    ctx.fillStyle = isSel ? '#38bdf8' : '#64748b'; ctx.fill();
    if (isSel) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('Point A', pC.x - 16 * scale, pC.y - 7 * scale);
    }
  }

  if (state.showAxisLine && !state.examMode) {
    const radInf = getTargetCalyxBase().coronalDeg * Math.PI / 180;
    const pIn = toSkin(ng.pointA.x - 24 * Math.cos(radInf), ng.pointA.y + 24 * Math.sin(radInf));
    const pOut = toSkin(ng.pointA.x + 70 * Math.cos(radInf), ng.pointA.y - 70 * Math.sin(radInf));
    ctx.beginPath(); ctx.moveTo(pIn.x, pIn.y); ctx.lineTo(pOut.x, pOut.y);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
  }

  // Live Pre-Pin Hover Pin Reticle on the Flank Map!
  if (state.markerToolOn && state.hoverMarker && !state.activeMarkerDraft) {
    const hp = toSkin(state.hoverMarker.x, state.hoverMarker.y);
    ctx.beginPath(); ctx.arc(hp.x, hp.y, 6.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 1.8; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(hp.x, hp.y, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  }

  // Pinned Skin Markers & Needles
  const allMarkers = state.activeMarkerDraft ? [...state.skinMarkers, state.activeMarkerDraft] : state.skinMarkers;
  allMarkers.forEach((m, idx) => {
    const sp1 = toSkin(m.x1, m.y1);
    if (m.isDot) {
      ctx.beginPath(); ctx.arc(sp1.x, sp1.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#e879f9'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#f0abfc'; ctx.font = 'bold 9.5px monospace';
      ctx.fillText(`M${idx + 1}`, sp1.x + 6, sp1.y - 4);
    } else {
      const sp2 = toSkin(m.x2, m.y2);
      ctx.beginPath(); ctx.moveTo(sp1.x, sp1.y); ctx.lineTo(sp2.x, sp2.y);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.rect(sp1.x - 4, sp1.y - 4, 8, 8);
      ctx.fillStyle = '#c084fc'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
    }
  });

  const pB = toSkin(ng.skinEntry.x, ng.skinEntry.y), pTip = toSkin(ng.tip.x, ng.tip.y);
  ctx.beginPath(); ctx.moveTo(pB.x, pB.y); ctx.lineTo(pTip.x, pTip.y);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6; ctx.stroke();

  ctx.beginPath(); ctx.arc(pB.x, pB.y, 6 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#fde047';
  const lblX = Math.min(w - 145, pB.x + 8 * scale), lblY = Math.max(12, Math.min(h - 6, pB.y + 4));
  ctx.fillText(`Point B (${state.latCm >= 0 ? '+' : ''}${state.latCm.toFixed(1)}, ${state.ccCm >= 0 ? '+' : ''}${state.ccCm.toFixed(1)}cm)`, lblX, lblY);

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3A. WORKBENCH TAB 1: AXIAL CT (WITH 1CM LASER-ETCHED BANDS) & DOG-LEG
// ----------------------------------------------------------------------------
function drawAnatomyBench(ctx, w, h) {
  ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#060a10'; ctx.fillRect(0, 0, w, h);
  const c = getLiveAnatomy(), ng = getNeedle3D(), d = computeDiagnostics();
  const splitX = Math.floor(w * 0.63);
  const maxX = state.caseIdx === 4 ? 165 : 148, maxZ = Math.max(115, c.pelvis.z + 25);
  const scale = Math.min((splitX - 24) / maxX, (h - 28) / maxZ), ox = 16, oy = 18;
  const toAx = (x, z) => ({ x: ox + x * scale, y: oy + z * scale });

  const pS1 = toAx(0, 0), pS2 = toAx(maxX - 4, 26);
  ctx.fillStyle = 'rgba(234, 179, 8, 0.09)'; ctx.fillRect(pS1.x, pS1.y, pS2.x - pS1.x, pS2.y - pS1.y);
  ctx.beginPath(); ctx.moveTo(pS1.x, pS1.y); ctx.lineTo(pS2.x, pS1.y); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pS1.x, pS2.y); ctx.lineTo(pS2.x, pS2.y); ctx.strokeStyle = '#38bdf8'; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);

  ctx.fillStyle = '#94a3b8'; ctx.font = `${Math.max(8.5, Math.round(scale * 3.1))}px sans-serif`;
  ctx.fillText('Posterior Skin (0mm)', pS1.x + 4, pS1.y + 11);
  ctx.fillText('Lumbodorsal Fascia (26mm)', pS1.x + 4, pS2.y - 4);

  const pVert = toAx(18, 65), pErec = toAx(34, 38);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)'; ctx.beginPath(); ctx.arc(pVert.x, pVert.y, 14 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(185, 28, 28, 0.22)'; ctx.beginPath(); ctx.ellipse(pErec.x, pErec.y, 16 * scale, 11 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#64748b'; ctx.fillText('Spine/Psoas', pVert.x - 12 * scale, pVert.y + 4);

  const isRetro = c.stoneType === 'retrorenal_colon';
  const pCol = toAx(isRetro ? 105 : (state.caseIdx === 4 ? 150 : 132), isRetro ? 38 : (state.caseIdx === 4 ? 72 : 56));
  ctx.beginPath(); ctx.arc(pCol.x, pCol.y, 12.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.28)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#ef4444'; ctx.stroke();
  ctx.fillStyle = '#fca5a5'; ctx.font = `bold ${Math.max(8.5, Math.round(scale * 3.0))}px sans-serif`;
  ctx.fillText(isRetro ? 'RETRORENAL COLON' : 'Colon', pCol.x - (isRetro ? 28 : 12) * scale, pCol.y - 14 * scale);

  const pKid = toAx(76, c.pelvis.z - 4);
  ctx.save(); ctx.translate(pKid.x, pKid.y); ctx.rotate((c.stoneType === 'horseshoe' ? -14 : -28) * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 31 * scale, 21 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(153, 27, 27, 0.42)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#f87171'; ctx.stroke(); ctx.restore();

  const pPel = toAx(c.pelvis.x, c.pelvis.z), pPost = toAx(c.targetCalyx.x, c.targetCalyx.z), pAnt = toAx(c.antCalyx.x, c.antCalyx.z);
  ctx.beginPath(); ctx.moveTo(pPel.x, pPel.y); ctx.lineTo(pPost.x + (pPost.x - pPel.x) * 2.2, pPost.y + (pPost.y - pPel.y) * 2.2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

  ctx.beginPath(); ctx.moveTo(pPel.x, pPel.y); ctx.lineTo(pPost.x, pPost.y); ctx.moveTo(pPel.x, pPel.y); ctx.lineTo(pAnt.x, pAnt.y);
  ctx.lineWidth = Math.max(3, c.targetCalyx.neckW * 0.75 * scale); ctx.strokeStyle = '#0284c7'; ctx.lineCap = 'round'; ctx.stroke();

  ctx.beginPath(); ctx.arc(pPel.x, pPel.y, (state.hydro ? 8.5 : 7) * scale, 0, Math.PI * 2); ctx.fillStyle = '#0369a1'; ctx.fill();
  ctx.beginPath(); ctx.arc(pPost.x, pPost.y, c.targetCalyx.cupR * scale, 0, Math.PI * 2); ctx.fillStyle = '#0284c7'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#7dd3fc'; ctx.stroke();

  const pEntry = toAx(ng.skinEntry.x, ng.skinEntry.z), pProjEnd = toAx(ng.skinEntry.x + ng.dir.x * 115, ng.skinEntry.z + ng.dir.z * 115);
  ctx.beginPath(); ctx.moveTo(pEntry.x, pEntry.y); ctx.lineTo(pProjEnd.x, pProjEnd.y);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);

  const pTip = toAx(ng.tip.x, ng.tip.z);
  ctx.beginPath(); ctx.moveTo(pEntry.x, pEntry.y); ctx.lineTo(pTip.x, pTip.y); ctx.lineWidth = 3.0; ctx.strokeStyle = '#facc15'; ctx.stroke();
  for (let cm = 10; cm < state.depthMm; cm += 10) {
    const pm = toAx(ng.skinEntry.x + ng.dir.x * cm, ng.skinEntry.z + ng.dir.z * cm);
    ctx.beginPath(); ctx.arc(pm.x, pm.y, 1.8, 0, Math.PI * 2); ctx.fillStyle = '#090d14'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(pEntry.x, pEntry.y, 4, 0, Math.PI * 2); ctx.fillStyle = '#f59e0b'; ctx.fill();

  ctx.fillStyle = '#09101b'; ctx.fillRect(splitX, 0, w - splitX, h);
  ctx.beginPath(); ctx.moveTo(splitX, 0); ctx.lineTo(splitX, h); ctx.strokeStyle = '#1e2d42'; ctx.lineWidth = 1.5; ctx.stroke();

  const rcx = splitX + (w - splitX) * 0.45, rcy = h * 0.54, rScale = Math.min((w - splitX) / 95, h / 110);
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('CORONAL DOG-LEG', splitX + 8, 17);
  ctx.fillStyle = '#94a3b8'; ctx.font = '9px sans-serif'; ctx.fillText('Infundibulum vs. Needle', splitX + 8, 29);

  const infRad = c.targetCalyx.coronalDeg * Math.PI / 180, needRad = ng.effCor * Math.PI / 180;
  ctx.beginPath();
  ctx.moveTo(rcx - Math.cos(infRad) * 28 * rScale, rcy - Math.sin(infRad) * 28 * rScale);
  ctx.lineTo(rcx + Math.cos(infRad) * 28 * rScale, rcy + Math.sin(infRad) * 28 * rScale);
  ctx.lineWidth = 8 * rScale; ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)'; ctx.lineCap = 'round'; ctx.stroke();

  ctx.beginPath(); ctx.moveTo(rcx + Math.cos(needRad) * 34 * rScale, rcy + Math.sin(needRad) * 34 * rScale); ctx.lineTo(rcx, rcy);
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#facc15'; ctx.stroke();

  ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 10.5px monospace'; ctx.fillText(`3D Kink: ${d.dogLegDeg.toFixed(1)}°`, splitX + 8, h - 22);
  ctx.fillStyle = '#94a3b8'; ctx.font = '9px monospace'; ctx.fillText(`Neck:${c.targetCalyx.coronalDeg}° | Aim:${state.corDeg.toFixed(1)}°`, splitX + 8, h - 9);
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3B. WORKBENCH TAB 2: TECHNIQUE COMPARATOR
// ----------------------------------------------------------------------------
function drawTechniqueCompareBench(ctx, w, h) {
  ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#070b12'; ctx.fillRect(0, 0, w, h);
  const cal = getTargetCalyxBase(), gHyb = computeOptimalGeometryForTechnique('hybrid'), gTri = computeOptimalGeometryForTechnique('triangulation'), gBul = computeOptimalGeometryForTechnique('bullseye'), dCur = computeDiagnostics();
  const curTract = Math.round(Math.hypot(state.latCm * 10, state.ccCm * 10, cal.z));
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px sans-serif'; ctx.fillText(`TECHNIQUE IMPACT — TARGET: ${cal.label.toUpperCase()}`, 10, 18);

  const rows = [
    { name: "Your Setup", lat: `${state.latCm.toFixed(1)}`, cc: `${state.ccCm >= 0 ? '+' : ''}${state.ccCm.toFixed(1)}`, pitch: `${state.pitchDeg.toFixed(1)}°`, cor: `${state.corDeg.toFixed(1)}°`, dist: `${curTract}mm`, dog: `${dCur.dogLegDeg.toFixed(1)}°`, note: dCur.dogLegDeg <= 18 ? 'Coaxial' : 'Dog-Leg!', col: '#fde047' },
    { name: "1. Hybrid", lat: `${gHyb.latCm.toFixed(1)}`, cc: `${gHyb.ccCm >= 0 ? '+' : ''}${gHyb.ccCm.toFixed(1)}`, pitch: `${gHyb.pitchDeg.toFixed(1)}°`, cor: `${gHyb.corDeg.toFixed(1)}°`, dist: `${gHyb.tractDistMm}mm`, dog: `${gHyb.dogLegDeg.toFixed(1)}°`, note: 'Best Overall', col: '#4ade80' },
    { name: "2. Triangul.", lat: `${gTri.latCm.toFixed(1)}`, cc: `${gTri.ccCm >= 0 ? '+' : ''}${gTri.ccCm.toFixed(1)}`, pitch: `${gTri.pitchDeg.toFixed(1)}°`, cor: `${gTri.corDeg.toFixed(1)}°`, dist: `${gTri.tractDistMm}mm`, dog: `${gTri.dogLegDeg.toFixed(1)}°`, note: 'Under 12th Rib', col: '#38bdf8' },
    { name: "3. Bull's Eye", lat: `${gBul.latCm.toFixed(1)}`, cc: `0.0`, pitch: `${gBul.pitchDeg.toFixed(1)}°`, cor: `0.0°`, dist: `${gBul.tractDistMm}mm`, dog: `${gBul.dogLegDeg.toFixed(1)}°`, note: gBul.dogLegDeg > 20 ? 'Roof Trap!' : 'Short Tract', col: gBul.dogLegDeg > 20 ? '#f87171' : '#cbd5e1' }
  ];
  const cols = [{ lbl: "Tech", x: 8 }, { lbl: "Point B(cm)", x: w * 0.24 }, { lbl: "Pitch/Cor", x: w * 0.44 }, { lbl: "Tract", x: w * 0.62 }, { lbl: "Kink", x: w * 0.74 }, { lbl: "Verdict", x: w * 0.84 }];
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 9.5px monospace'; cols.forEach(c => ctx.fillText(c.lbl, c.x, 36));
  rows.forEach((r, idx) => {
    const y = 58 + idx * 24; ctx.fillStyle = r.col; ctx.font = 'bold 9.8px monospace';
    ctx.fillText(r.name, cols[0].x, y); ctx.fillText(`${r.lat},${r.cc}`, cols[1].x, y); ctx.fillText(`${r.pitch}/${r.cor}`, cols[2].x, y);
    ctx.fillText(r.dist, cols[3].x, y); ctx.fillText(r.dog, cols[4].x, y); ctx.fillText(r.note, cols[5].x, y);
  });
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3C. WORKBENCH TAB 3: REAL-TIME 3D B-MODE ULTRASOUND WITH SHADOWING
// ----------------------------------------------------------------------------
function drawUltrasoundBench(ctx, w, h) {
  ctx.save(); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#030508'; ctx.fillRect(0, 0, w, h);
  const c = getLiveAnatomy(), ng = getNeedle3D(), d = computeDiagnostics(), cal = c.targetCalyx;
  const probeCenterX = cal.x + 12, maxDepthMm = Math.max(115, cal.z + 45);
  const cx = w * 0.5, topY = 14, maxR = h - 22, scale = maxR / maxDepthMm;

  ctx.beginPath(); ctx.moveTo(cx, topY - 12); ctx.arc(cx, topY - 12, maxR + 12, Math.PI * 0.22, Math.PI * 0.78); ctx.closePath();
  ctx.fillStyle = '#121821'; ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.clip();

  const toUS = (wx, wz) => ({ x: cx + (wx - probeCenterX) * scale, y: topY + wz * scale });

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, topY + 26 * scale); ctx.lineTo(w, topY + 26 * scale); ctx.stroke();

  const pKid = toUS(cal.x - 6, cal.z + 10);
  ctx.beginPath(); ctx.ellipse(pKid.x, pKid.y, 38 * scale, 24 * scale, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#1e2733'; ctx.fill(); ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)'; ctx.lineWidth = 1.6; ctx.stroke();

  const pSinus = toUS(c.pelvis.x, c.pelvis.z);
  ctx.beginPath(); ctx.ellipse(pSinus.x, pSinus.y, 18 * scale, 12 * scale, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.35)'; ctx.fill();

  const pCal = toUS(cal.x, cal.z);
  ctx.beginPath(); ctx.arc(pCal.x, pCal.y, cal.cupR * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#040609'; ctx.fill(); ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 1.2; ctx.stroke();

  const stonePt = c.stoneType === 'diverticulum' ? cal : c.pelvis;
  const pSt = toUS(stonePt.x, stonePt.z);
  ctx.beginPath(); ctx.moveTo(pSt.x - 5 * scale, pSt.y); ctx.lineTo(pSt.x + 5 * scale, pSt.y);
  ctx.lineTo(pSt.x + 14 * scale, h); ctx.lineTo(pSt.x - 14 * scale, h); ctx.closePath();
  ctx.fillStyle = 'rgba(2, 3, 5, 0.88)'; ctx.fill();
  ctx.beginPath(); ctx.arc(pSt.x, pSt.y, 4.8 * scale, Math.PI * 1.1, Math.PI * 1.9);
  ctx.lineWidth = 3.2; ctx.strokeStyle = '#f8fafc'; ctx.stroke();

  if (cal.forceSubcostal || cal.supracostal) {
    const pRib = toUS(cal.x + 8, 18);
    ctx.beginPath(); ctx.moveTo(pRib.x - 5 * scale, pRib.y); ctx.lineTo(pRib.x + 5 * scale, pRib.y);
    ctx.lineTo(pRib.x + 12 * scale, h); ctx.lineTo(pRib.x - 12 * scale, h); ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)'; ctx.fill();
    ctx.beginPath(); ctx.arc(pRib.x, pRib.y, 4.5 * scale, Math.PI, 0); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  const inPlaneAlpha = Math.max(0.15, 1.0 - d.coronalMismatch / 16);
  const pNStart = toUS(ng.skinEntry.x, ng.skinEntry.z), pNTip = toUS(ng.tip.x, ng.tip.z);
  if (state.depthMm > 0) {
    ctx.beginPath(); ctx.moveTo(pNStart.x, pNStart.y); ctx.lineTo(pNTip.x, pNTip.y);
    ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(248, 250, 252, ${inPlaneAlpha})`; ctx.stroke();
    ctx.beginPath(); ctx.arc(pNTip.x, pNTip.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, inPlaneAlpha + 0.2)})`; ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 9.5px monospace';
  ctx.fillText(`3.5 MHz CONVEX US | IN-PLANE: ${d.coronalMismatch <= 6 ? 'CRISP' : 'FADING (ALIGN CORONAL!)'}`, 10, h - 8);
}

initCase(0, false);
requestAnimationFrame(loop);
// === END OF FILE renderer.js ===
