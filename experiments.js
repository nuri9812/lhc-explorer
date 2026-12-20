"use strict";

const violet = ink.ion;
const steel = ink.line;
const track = ink.rail;
const wrap = value => value - Math.floor(value);

function beamLine(ctx, ...points) {
  traced(ctx, points, track, 8);
  traced(ctx, points, steel, 1.2);
}

function box(ctx, x, y, width, height, active = false) {
  ctx.fillStyle = active ? ink.active : ink.rail;
  ctx.strokeStyle = active ? ink.cyan : steel;
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, width, height);
  ctx.strokeRect(x, y, width, height);
}

function oval(ctx, x, y, rx, ry, color = steel) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, tau);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function orbitPoint(x, y, rx, ry, turn) {
  const angle = (turn + .5) * tau;
  return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
}

function curveLine(ctx, pointAt, color, width = 1.5) {
  traced(ctx, Array.from({ length: 55 }, (_, index) => pointAt(index / 54)), color, width);
}

function textAt(ctx, value, x, y, size, color = ink.muted, align = "center") {
  label(ctx, value, x, y, { size, color, align });
}

const percent = value => `${value}%`;

// Fade each packet into and out of the finite drawing window.
function smoothStep(t) {
  const u = clamp(t,0,1);
  return u*u*(3-2*u);
}
function passage(ctx,u,x,y,color,r=1) {
  ctx.save();
  ctx.globalAlpha *= smoothStep(Math.min(u,1-u)*12);
  packet(ctx,x,y,color,r);
  ctx.restore();
}

function drawSource(ctx, { power }, phase, size) {
  const level = power / 100;
  // Gas inlet, RF windings, plasma volume and caesiated surface.
  beamLine(ctx,[30,129],[127,129]);
  beamLine(ctx,[430,129],[596,129]);
  box(ctx,126,51,320,145);
  ctx.fillStyle = ink.surface;
  ctx.fillRect(133,58,305,131);
  const glow = ctx.createRadialGradient(283,124,8,283,124,151);
  glow.addColorStop(0,violet+"42");
  glow.addColorStop(1,violet+"00");
  ctx.save();
  ctx.globalAlpha = level*(.85+.15*Math.sin(phase*tau*4));
  ctx.fillStyle = glow;
  ctx.fillRect(134,59,303,129);
  ctx.restore();
  for (let i=0;i<11;i++) {
    const x=160+i*23;
    for (const y of [50,187]) {
      box(ctx,x,y,12,13);
      ctx.fillStyle=ink.field;
      ctx.globalAlpha=.26+level*(.38+.32*Math.cos(i*.9-phase*tau*3));
      ctx.fillRect(x+1,y+1,10,11);
      ctx.globalAlpha=1;
    }
  }
  for (const y of [72,140]) {
    traced(ctx,[[416,y],[416,y+42]],violet,6);
    traced(ctx,[[448,y],[448,y+42]],steel,4);
  }
  curveLine(ctx,t=>[151+t*249,78+6*level*Math.sin(t*tau*5-phase*tau*3)],level?violet:steel);
  for(let i=0;i<18;i++){
    const a=phase*tau*(1+i%2)+i*4.2;
    const x=269+Math.cos(a)*(37+i*4.3), y=130+Math.sin(a+i*.35)*(19+i*1.16);
    ctx.save();
    ctx.globalAlpha=clamp(level*19-i,0,1);
    particle(ctx,x,y,3,violet);
    const angle=phase*tau*5+i*3;
    disc(ctx,x+10*Math.cos(angle),y+6*Math.sin(angle),1.9,ink.amber);
    ctx.restore();
  }
  for(let j=0;j<4;j++){
    const u=wrap(phase*2-j/4);
    passage(ctx,u,32+95*u,129,violet,.7);
  }
  for(let j=0;j<7;j++){
    const u=wrap(phase*2-j/7);
    ctx.save();
    ctx.globalAlpha=clamp(level*8-j,0,1);
    if(u<.32){
      const v=u/.32;
      particle(ctx,mix(337,414,v),129+(j%2?1:-1)*23*v,3,violet);
    }else{
      const v=(u-.32)/.68;
      const y=129+(j%2?1:-1)*23*(1-smoothStep(v*5));
      particle(ctx,414+177*v,y,3.7,ink.cyan);
    }
    ctx.restore();
  }
  arrow(ctx, 109, 129, 0, violet, 8);
  arrow(ctx, 590, 129, 0, ink.cyan, 8);
  textAt(ctx, "H₂", 59, 105, size, violet);
  textAt(ctx, tr("2 MHz RF 플라스마"), 277, 32, size, ink.white);
  textAt(ctx, preferences.language === "en" ? "H₂ → H + H" : tr("전자 충돌로 H₂ 분해"), 242, 217, size - 1);
  textAt(ctx, tr("Cs 표면"), 432, 217, size, violet);
  textAt(ctx, "H⁻", 560, 105, size, ink.cyan);
}

const extractionClock = {turn:0};
function drawExtraction(ctx, { voltage }, phase, size) {
  const axis = 94;
  const start = 128;
  beamLine(ctx, [38, axis], [579, axis]);
  box(ctx, 35, 59, 93, 70, voltage > 0);
  for (const x of [151, 180]) {
    box(ctx, x, 56, 8, 25, voltage > 0);
    box(ctx, x, 107, 8, 25, voltage > 0);
  }
  const electronPath = t => [mix(183, 318, t), axis + 91 * t ** 1.7];
  curveLine(ctx, electronPath, ink.amber, 2);
  box(ctx, 318, 170, 52, 32);
  for (const x of [407, 472]) {
    box(ctx, x, 71, 22, 13, voltage > 0);
    box(ctx, x, 104, 22, 13, voltage > 0);
  }
  textAt(ctx, tr("플라스마"), 80, 42, size);
  textAt(ctx, `${voltage} kV`, 167, 151, size, ink.cyan);
  textAt(ctx, tr("전자 흡수기"), 346, 224, size, ink.amber);
  textAt(ctx, "LEBT", 464, 145, size);
  textAt(ctx, `H⁻ · ${voltage} keV`, 542, 61, size, ink.cyan);
  if (voltage === 0) return;
  // Integrate the velocity instead of rescaling elapsed time on a voltage change.
  const clock = extractionClock.turn;
  for(let i=0;i<5;i++){
    const u=wrap(clock-i/5);
    const x=mix(start,579,u*(.55+.45*u));
    passage(ctx,u,x,axis,ink.cyan,.85);
    const v=wrap(clock*1.7-i/5);
    const [ex,ey]=electronPath(v);
    particle(ctx,ex,ey,2.9,ink.amber);
    ctx.save();
    ctx.globalAlpha = smoothStep((v-.8)*5);
    oval(ctx,318,185,4+9*(1-v),4+9*(1-v),ink.amber);
    ctx.restore();
  }
}

function drawRfq(ctx, { chopper }, phase, size) {
  const axis = 115;
  beamLine(ctx, [28, axis], [610, axis]);
  for (let x = 126; x <= 300; x += 24) {
    const gap = mix(27, 11, (x - 126) / 174);
    const field = .5+.5*Math.sin(x+phase*tau*5);
    for(const y of [axis-gap-20,axis+gap]){
      box(ctx,x,y,18,20);
      ctx.save();
      ctx.globalAlpha=field;
      box(ctx,x,y,18,20,true);
      ctx.restore();
    }
  }
  box(ctx, 391, 72, 19, 20, chopper === 1);
  box(ctx, 391, 137, 19, 18, chopper === 1);
  traced(ctx, [[398, axis], [449, 200]], ink.amber, 1.5);
  box(ctx, 449, 190, 26, 20);
  textAt(ctx, "45 keV", 55, 157, size);
  textAt(ctx, "RFQ", 219, 46, size, ink.cyan);
  textAt(ctx, "3 MeV", 344, 157, size);
  textAt(ctx, tr("초퍼"), 399, 46, size, chopper ? ink.amber : ink.muted);
  textAt(ctx, preferences.language === "en" ? "RF stages" : tr("후속 가속부"), 550, 157, size);
  for (let index = 0; index < 28; index++) {
    const group = Math.floor(index / 4);
    const spread = index % 4 - 1.5;
    const u = wrap(phase * 2 - group/7);
    const center = mix(27, 609, u);
    const compression = smoothStep((center-108)/211);
    const x = center + spread * mix(18, 3, compression);
    const y = axis + Math.sin(index * 17) * mix(18, 4, compression);
    const chopped = chopper && (group === 2 || group === 3);
    if (chopped && x > 398) {
      const drift = (x - 398) / 67;
      if (drift <= 1) particle(ctx, 398 + drift * 51, axis + drift * 85, 2.5, ink.amber);
    } else {
      disc(ctx, x, y, 2.7, ink.cyan);
    }
  }
}

function drawBoosterLab(ctx, { rings }, phase, size) {
  const divider = [113, 122];
  const junction = [426, 122];
  beamLine(ctx, [38, 122], divider);
  beamLine(ctx, junction, [491, 122]);
  oval(ctx, 544, 122, 53, 35, ink.white);
  box(ctx, 110, 106, 6, 32, phase < .28);
  textAt(ctx, "H⁻", 60, 100, size, violet);
  textAt(ctx, tr("분배 자석"), 113, 158, size);
  textAt(ctx, tr("링별 박막"), 198, 225, size);
  textAt(ctx, "PSB", 256, 21, size, ink.cyan);
  textAt(ctx, "PS", 544, 64, size, ink.white);
  textAt(ctx, "BT · BTP", 449, 151, size);
  for (let index = 0; index < 4; index++) {
    const y = 59 + index * 42;
    const on = index < rings;
    const color = on ? ink.cyan : track;
    const foilProgress = .85;
    const inletDuration = .23;
    const u = phase - .10 - index * .025;
    const inlet = t => [mix(divider[0], 196, t), mix(divider[1], y, t)];
    const exit = t => t < .7
      ? [mix(316, junction[0], t / .7), mix(y, junction[1], t / .7)]
      : [mix(junction[0], 491, (t - .7) / .3), junction[1]];
    curveLine(ctx, inlet, color);
    const [foilX, foilY] = inlet(foilProgress);
    const timeSinceFoil = u - inletDuration * foilProgress;
    box(ctx, foilX - 2, foilY - 7, 4, 14, on && timeSinceFoil >= 0 && timeSinceFoil < .04);
    curveLine(ctx, exit, color);
    oval(ctx, 256, y, 60, 13, color);
    textAt(ctx, `R${index + 1}`, 254, y, size - 2);
    if (!on || u < 0) continue;
    const position = u < inletDuration ? inlet(u / inletDuration)
      : u < .55 ? orbitPoint(256, y, 60, 13, (u - inletDuration) / (.55 - inletDuration) * 1.5)
        : u < .79 ? exit((u - .55) / .24)
          : orbitPoint(544, 122, 53, 35, (u - .79) * 2);
    packet(ctx, ...position, timeSinceFoil < 0 ? violet : color,.9);
    if (timeSinceFoil >= 0 && timeSinceFoil < .04) {
      const drift = timeSinceFoil * 200;
      disc(ctx, foilX - drift, foilY - 5 - drift, 2.5, ink.amber);
      disc(ctx, foilX - drift, foilY + 5 + drift, 2.5, ink.amber);
    }
  }
  if (phase < .10) particle(ctx, mix(38, divider[0], phase / .10), divider[1], 4.3, violet);
}

function density(ctx, centers, width, axis, color, height = 54) {
  const points = Array.from({ length: 231 }, (_, index) => {
    const x = mix(30, 610, index / 230);
    const amplitude = centers.reduce((peak, center) => Math.max(peak, Math.exp(-.5 * ((x - center) / width) ** 2)), 0);
    return [x, axis - amplitude * height];
  });
  ctx.beginPath();
  ctx.moveTo(30, axis);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(610, axis);
  ctx.closePath();
  ctx.fillStyle = color + "3b";
  ctx.fill();
  traced(ctx, points, color, 1.75);
}

function splitSlots(count) {
  return Array.from({ length: count }, (_, index) => 320 + ((index + .5) / count - .5) * 470);
}

function drawPsLab(ctx, { split }, phase, size) {
  const stages = [1, 3, 6, 12];
  const last = stages.indexOf(split);
  const sequence = clamp((phase - .10) / .72, 0, 1) * last;
  const step = Math.min(Math.floor(sequence) + 1, last);
  const count = stages[step];
  const previous = stages[Math.max(0, step - 1)];
  const before = splitSlots(previous);
  const after = splitSlots(count);
  const shift = last === 0 ? 0 : smoothStep(sequence-step+1);
  const positions = after.map((x, index) => mix(before[Math.floor(index * previous / count)], x, shift));
  traced(ctx, [[30, 175], [610, 175]], steel, 1);
  ctx.save();
  ctx.globalAlpha = smoothStep(phase/.085)*smoothStep((1-phase)/.10);
  curveLine(ctx, t => {
    const a=(t-.5)*tau;
    return [30+t*580,86-15*mix(Math.cos(a*previous),Math.cos(a*count),shift)];
  },violet);
  density(ctx, positions, mix(Math.min(49, 65 / previous), Math.min(49, 65 / count), shift), 175, ink.cyan);
  ctx.restore();
  textAt(ctx, tr("RF 포획 구간"), 320, 32, Math.min(size,17), violet);
  psTimeTicks(ctx,85,555,175,size);
  textAt(ctx,lang("도착 시간 (ns)","Arrival time (ns)"),320,226,size);
  textAt(ctx, last === 0 ? tr("분할 전 번치") : tr`${previous} → ${count}개 번치`, 96, 32, Math.min(size,18), ink.white);
  if (count === 12 && shift > .9) textAt(ctx, "25 ns", 540, 32, size, ink.amber);
}

const injectionPulseHalfWidth = .35;

function injectionBunchArrivals(timing) {
  return [-.24, -.08, .08, .24].map(offset => {
    const arrival = timing / 100 + offset;
    return { arrival, aligned: Math.abs(arrival) <= injectionPulseHalfWidth };
  });
}

function drawInjectionLab(ctx, { timing }, phase, size) {
  const kickerAt = (278 - 40) / (600 - 40);
  const timeScale = .16;
  const pulseOn = Math.abs(phase - kickerAt) <= injectionPulseHalfWidth * timeScale;
  const inletY = 79;
  const orbitY = 121;
  const beamPath = (x, aligned) => [x, mix(inletY, aligned ? orbitY : 150, smoothStep((x - 278) / 200))];
  const arrivals = injectionBunchArrivals(timing);
  beamLine(ctx, [32, orbitY], [608, orbitY]);
  traced(ctx, [[40, inletY], [278, inletY]], steel, 1.4);
  curveLine(ctx, t => beamPath(mix(278, 600, t), true), ink.cyan);
  curveLine(ctx, t => beamPath(mix(278, 546, t), false), ink.amber);
  box(ctx, 181, 54, 25, 14, true);
  box(ctx, 269, 54, 27, 14, pulseOn);
  box(ctx, 535, 142, 52, 20);
  textAt(ctx, tr("세프텀"), 193, 37, size);
  textAt(ctx, tr("키커"), 280, 37, size);
  textAt(ctx, tr("LHC 궤도"), 557, 101, size);
  textAt(ctx, preferences.language === "en" ? "Absorber" : tr("보호 흡수기"), 549, 177, size);
  for (const { arrival, aligned } of arrivals) {
    const at = mix(40, 600, phase - arrival * timeScale);
    if (at >= 40 && at <= (aligned ? 600 : 546)) {
      particle(ctx, ...beamPath(at, aligned), 3.6, at < 278 || aligned ? ink.cyan : ink.amber);
    }
  }
  traced(ctx, [[124, 217], [516, 217]], steel);
  const timeX = arrival => 320 + arrival * 155;
  const rise = timeX(-injectionPulseHalfWidth);
  const fall = timeX(injectionPulseHalfWidth);
  traced(ctx, [[124, 217], [rise, 217], [rise, 194], [fall, 194], [fall, 217], [516, 217]], ink.cyan, 1.8);
  for (const { arrival, aligned } of arrivals) {
    const mark = timeX(arrival);
    traced(ctx, [[mark, 198], [mark, 227]], aligned ? ink.cyan : ink.amber, 2.6);
  }
  const cursor = timeX(clamp((phase - kickerAt) / timeScale, -1.24, 1.24));
  disc(ctx, cursor, 187, 3, ink.white);
  textAt(ctx, tr("키커 펄스"), 124, 237, size - 1, ink.cyan, "left");
  textAt(ctx, tr("번치 도착"), 516, 237, size - 1, ink.amber, "right");
}

function drawRampLab(ctx, { energy, jaw }, phase, size) {
  const field = energy / 6.8;
  oval(ctx, 184, 123, 132, 69, ink.cyan);
  const rfOn = phase < .34 || phase > .87;
  for (const x of [123, 153, 183]) box(ctx, x, 48, 18, 13, rfOn);
  for (let arc = 0; arc < 7; arc++) {
    const [x, y] = orbitPoint(184, 123, 132, 69, arc / 7);
    box(ctx, x - 6, y - 5, 12, 10, field > .35);
  }
  for (let index = 0; index < 4; index++) {
    packet(ctx, ...orbitPoint(184, 123, 132, 69, phase - .04 * index),ink.cyan,.82);
  }
  textAt(ctx, "RF · 400 MHz", 178, 25, size, violet);
  textAt(ctx, `${energy.toFixed(2)} TeV`, 180, 116, size + 5, ink.white);
  textAt(ctx, preferences.language === "en" ? `B / Bₘₐₓ · ${Math.round(field * 100)}%` : tr`상대 쌍극 자기장 ${Math.round(field * 100)}%`, 180, 150, size);
  textAt(ctx, tr("콜리메이터"), 485, 35, size, ink.white);
  const half = jaw * 10;
  const axis = 119;
  beamLine(ctx, [364, axis], [608, axis]);
  box(ctx, 445, 48, 73, axis - half - 48);
  box(ctx, 445, axis + half, 73, 194 - axis - half);
  for (const offset of [-6, -4, -2.8, 0, 2.8, 4, 6]) {
    const color = offset === 0 ? ink.cyan : ink.amber;
    const clipped = Math.abs(offset) >= jaw;
    const end = clipped ? 445 : 608;
    traced(ctx, [[364, axis + offset * 10], [end, axis + offset * 10]], color + "76");
    const progress = wrap(phase * 2 + Math.abs(offset) * .05);
    if (!clipped || progress < .7) particle(ctx, mix(364, end, Math.min(1, progress * (clipped ? 1.43 : 1))),
      axis + offset * 10, 2.6, color);
  }
  textAt(ctx, tr`조 반간격 ${jaw.toFixed(1)} σ`, 486, 221, size);
}

function drawDetectorRuler(ctx, origin, y, unitsPerMeter, marks, size) {
  traced(ctx, [[origin, y], [origin + marks.at(-1) * unitsPerMeter, y]], ink.white, 1.3);
  marks.forEach((meters, index) => {
    const x = origin + meters * unitsPerMeter;
    traced(ctx, [[x, y - 4], [x, y + 4]], ink.white);
    textAt(ctx, index === marks.length - 1 ? `${meters} m` : String(meters), x, y + 15, size, ink.white);
  });
}

function drawTransverseLab(ctx, phase, size, experiment, activeLayer, event) {
  const { center, scale, reach, forwardInset } = experiment.crossSection;
  drawTransverseLayers(ctx, experiment, activeLayer);
  const sweep = smoothStep((phase-.12)/.55);
  const [x, y] = center;
  const tracks = 10;
  if (event) {
    ctx.save();
    ctx.globalAlpha = smoothStep((1-phase)/.13);
    drawStandardCollisionObjects(ctx, experiment, event, center, sweep);
    if (experiment.ip === 5) {
      drawStandardCollisionObjects(ctx, experiment, event, cmsTrackerZoomCenter, sweep, { trackerZoom: true });
    }
    ctx.restore();
  } else if (sweep > 0) {
    for (let index = 0; index < tracks; index++) {
      const angle = index * tau / tracks + .06 * (index % 5);
      const maxDistance = reach * scale * (forwardInset ? .47 + .5 * (index % 9) / 8 : [.23, .42, .96][index % 3]);
      const distance = sweep * maxDistance;
      const bend = (index % 2 ? -1 : 1) * (forwardInset ? .65 : .24);
      const points = Array.from({ length: 14 }, (_, step) => {
        const u = step / 13;
        return transversePoint(center, distance * u, angle + bend * u * sweep);
      });
      const color = [ink.cyan, ink.amber, ink.ion][index % 3];
      traced(ctx, points, color + (forwardInset ? "b5" : "dd"), 1.05);
      disc(ctx, ...points.at(-1), 1.5, color);
    }
  }
  disc(ctx, x, y, 2.7, ink.white);
  textAt(ctx, forwardInset ? "IP2 · ALICE" : tr`IP${experiment.ip} · ${experiment.name} 횡단면`, x, 234, size, ink.white);
  textAt(ctx, preferences.language === "en" ? "Beam axis ⊥ screen" : tr("빔 축은 화면에 수직"), x, 14, size, ink.muted);
  if (experiment.ip === 5) {
    disc(ctx, ...cmsTrackerZoomCenter, 2.7, ink.white);
    drawDetectorRuler(ctx, 326, 215, scale, [0, 2], size - 1);
    drawDetectorRuler(ctx, 447, 202, cmsTrackerZoomUnitsPerMeter, [0, 1], size - 1);
    textAt(ctx, tr("트래커 확대"), 476, 236, size, ink.white);
  } else if (forwardInset) {
    drawDetectorRuler(ctx, 301, 215, scale, [0, 2], size - 1);
    textAt(ctx, preferences.language === "en" ? "Muon arm · |z|" : tr("전방 뮤온 팔 · IP에서의 거리 |z|"), 499, 59, size - 1, ink.white);
    textAt(ctx, tr("흡수체"), aliceForwardZ(3), 151, size - 1);
    textAt(ctx, tr("쌍극 자석"), aliceForwardZ(9.87), 158, size - 1);
    drawDetectorRuler(ctx, aliceForwardOrigin, 178, aliceForwardUnitsPerMeter, [0, 5, 10, 15], size - 2);
  } else {
    drawDetectorRuler(ctx, 425, 215, scale, [0, 5], size - 1);
  }
}

function detectorBeamApproach(center, collisionPhase, phase) {
  const left = 20;
  const right = 620;
  // Match the previous right-hand screen speed on both sides.
  const speed = (right - center) / .5;
  const distance = (collisionPhase - phase) * speed;
  return [
    { color: ink.cyan, x: center - distance, visible: distance >= 0 && center - distance >= left },
    { color: ink.amber, x: center + distance, visible: distance >= 0 && center + distance <= right },
  ];
}

function drawDetectorLab(ctx, { width }, phase, size, experiment, activeLayer, event) {
  if (experiment.crossSection) {
    drawTransverseLab(ctx, phase, size, experiment, activeLayer, event);
    return;
  }
  const axis = 125;
  const center = experiment.origin;
  const radius = mix(3, 16, width);
  const collisionPhase = .63;
  const sweep = clamp((phase - collisionPhase) / .31, 0, 1);
  traced(ctx, [[20, axis], [620, axis]], ink.line, 1);
  drawLongitudinalLayers(ctx, experiment, activeLayer);
  disc(ctx, center, axis, 3, ink.white);
  if (phase < collisionPhase) {
    for (const { x, color, visible } of detectorBeamApproach(center, collisionPhase, phase)) {
      if (!visible) continue;
      ctx.fillStyle = color + "55";
      ctx.beginPath();
      ctx.ellipse(x, axis, 16, radius, 0, 0, tau);
      ctx.fill();
      particle(ctx, x, axis, 4, color);
    }
  } else {
    const directions = experiment.forward ? [-.15, -.115, -.075, -.04, .045, .08, .115, .15]
      : [-2.91, -2.55, -1.94, -1.25, -.65, -.29, .26, .68, 1.18, 1.67, 2.26, 2.74];
    for (const [index, angle] of directions.entries()) {
      const reach = experiment.forward ? 320 + index % 3 * 88 : 95 + index % 3 * 32;
      const distance = sweep * reach;
      const x = center + Math.cos(angle) * distance;
      const y = axis + Math.sin(angle) * distance;
      const color = [ink.cyan, ink.amber, ink.ion][index % 3];
      traced(ctx, [[center, axis], [mix(center, x, .5), mix(axis, y, .5) + (index % 2 ? 4 : -4) * sweep], [x, y]], color, 1.4);
      disc(ctx, x, y, 2, color);
    }
    if (sweep < .2) particle(ctx, center, axis, 6, ink.amber);
  }
  textAt(ctx, `IP${experiment.ip} · ${experiment.name}`, center, 24, size, ink.white);
  textAt(ctx, tr("빔 1 →"), 56, 158, size - 1, ink.cyan);
  textAt(ctx, tr("← 빔 2"), 580, 158, size - 1, ink.amber);
  textAt(ctx, tr("빔 축 z"), 73, 223, size - 1);
  drawDetectorRuler(ctx, center, 223, lhcbUnitsPerMeter, [0, 5, 10, 15, 20], size - 1);
}

const stageExperiments = {
  "ion-source": {
    title: tr("개념 애니메이션 · 플라스마에서 H⁻ 만들기"),
    hint: tr("RF 세기를 바꿔 보세요. 자유 전자가 수소 분자와 충돌하는 챔버와 세슘 표면을 거쳐 H⁻가 나오는 출구를 표시했습니다."),
    duration: 4.2, draw: drawSource,
    controls: [{ key: "power", name: tr("상대 RF 세기"), min: 0, max: 100, step: 5, initial: 65, format: percent }],
    status: ({ power }) => power === 0 ? tr("RF 꺼짐 · 모형에서 플라스마와 H⁻ 흐름 표시를 끕니다.") : tr("수소와 자유 전자가 챔버 안에서 움직이고, H⁻는 출구를 향합니다. 점 개수는 설명용입니다."),
  },
  extraction: {
    title: tr("개념 애니메이션 · 음이온과 자유 전자 분리"),
    hint: tr("추출 전압을 바꾸고 H⁻가 전송관에 들어가는 에너지를 확인하세요. 함께 나온 자유 전자는 자석에서 휘어 흡수기로 갑니다."),
    duration: 3.8, draw: drawExtraction,
    controls: [{ key: "voltage", name: tr("추출 전압"), min: 0, max: 45, step: 5, initial: 45, format: value => `${value} kV` }],
    status: ({ voltage }) => voltage === 0 ? tr("추출 전기장이 꺼져 빔이 나오지 않습니다.") : tr`H⁻가 얻는 에너지 ≈ ${voltage} keV · 주황색 자유 전자는 흡수기로 향합니다.`,
  },
  rfq: {
    title: tr("개념 애니메이션 · RFQ로 번치 만들고 초퍼로 비우기"),
    hint: tr("RFQ에서 H⁻가 3 MeV까지 가속되고 미세 번치로 모입니다. 초퍼가 만드는 빈 구간을 비교하세요. 도식 오른쪽의 후속 가속부에서 160 MeV까지 높인 뒤 PSB로 보냅니다."),
    duration: 4.7, draw: drawRfq,
    controls: [{ key: "chopper", name: tr("빔 초퍼"), initial: 1, choices: [[0, tr("꺼짐")], [1, tr("켜짐")]] }],
    status: ({ chopper }) => chopper ? tr("선택한 미세 번치가 흡수기로 빠져나갑니다. 남은 구간을 PSB 주입 타이밍에 맞춥니다.") : tr("미세 번치가 초퍼 구간을 그대로 통과합니다."),
  },
  psb: {
    title: tr("개념 애니메이션 · PSB 링에 분배하고 PS로 합류하기"),
    hint: tr("사용할 링 수를 바꿔 보세요. 분배된 H⁻가 각 링 입구의 박막을 지나 양성자로 바뀝니다. 양성자 번치는 링을 돈 뒤 하나의 전송선에 차례로 합류합니다."),
    duration: 6.2, draw: drawBoosterLab,
    controls: [{ key: "rings", name: tr("사용하는 PSB 링"), min: 1, max: 4, step: 1, initial: 4, format: value => tr`${value}개` }],
    status: ({ rings }) => tr`대표 번치 ${rings}개가 BT·BTP 전송선을 거쳐 하나의 PS 링에 들어갑니다.`,
  },
  ps: {
    title: tr("개념 애니메이션 · RF 버킷으로 번치 분할하기"),
    hint: tr("최종 번치 수를 고르면 입자 분포의 봉우리가 나뉩니다. 25 ns 표준 방식에서 부모 번치 하나가 3개로 갈라지고 두 차례 2등분됩니다."),
    duration: 5.2, draw: drawPsLab,
    controls: [{ key: "split", name: tr("최종 번치 수"), initial: 12, choices: [[1, tr("1개 · 분할 전")], [3, tr("3개 · 3분할")], [6, tr("6개 · 첫 2등분")], [12, tr("12개 · 두 번째 2등분")]] }],
    status: ({ split }) => split === 12 ? tr("표준 분할 예에서는 이웃 번치의 중심 간격이 25 ns가 됩니다.") : tr`부모 번치 하나를 기준으로 ${split}개까지 표시합니다.`,
  },
  sps: {
    title: tr("PS에서 LHC까지 번치의 위상 정렬"),
    hint: lang("원은 RF 버킷, 점은 번치의 예상 도착 시각입니다. 가로로 움직이는 두 점이 목표 원의 중심에 함께 맞춰집니다.",
      "Circles mark RF buckets. The dots show predicted arrival times. Watch both dots line up with their target centres."),
    duration: 16,
    controls: [{key:"snapshot",name:lang("위상 정렬","Timing"),initial:0,choices:[
      [0,lang("자동 재생","Automatic")],[1,lang("PS → SPS · 보정 전","PS → SPS · before")],
      [2,lang("SPS · 포획","SPS · captured")],[3,lang("SPS → LHC · 보정 전","SPS → LHC · before")],
      [4,lang("LHC · 위상 고정","LHC · locked")],
      [5,lang("TI2 / TI8 · 추출 비교","TI2 / TI8 · compare transfers")]
    ]}]
  },
  injection: {
    title: tr("개념 애니메이션 · 번치 도착을 주입 키커에 맞추기"),
    hint: tr("네 번치가 키커 펄스의 평탄부를 지나도록 도착 시각을 옮겨 보세요. 상대 시간과 평탄부 폭은 설명용입니다. 빗나간 번치는 모형에서 보호 흡수기로 향합니다."),
    duration: 4.4, draw: drawInjectionLab,
    controls: [{ key: "timing", name: tr("상대 도착 시간 오차"), min: -100, max: 100, step: 5, initial: 0, format: percent }],
    status: ({ timing }) => {
      const arrivals = injectionBunchArrivals(timing);
      const alignedCount = arrivals.filter(bunch => bunch.aligned).length;
      return tr`대표 번치 ${arrivals.length}개 중 ${alignedCount}개가 키커 평탄부에 도착합니다.`;
    },
  },
  ramp: {
    title: tr("개념 애니메이션 · 에너지, 자기장, 콜리메이터"),
    hint: tr("에너지를 높일수록 같은 궤도에 필요한 쌍극 자기장이 커집니다. 옆 도식의 콜리메이터 조를 좁혀 어떤 헤일로 입자가 가로막히는지도 확인하세요."),
    duration: 4, draw: drawRampLab,
    controls: [
      { key: "energy", name: tr("빔당 에너지"), min: .45, max: 6.8, step: .05, initial: 6.8, format: value => `${value.toFixed(2)} TeV` },
      { key: "jaw", name: tr("조 사이의 반간격"), min: 2, max: 6, step: .5, initial: 4.5, format: value => `${value.toFixed(1)} σ` },
    ],
    status: ({ energy, jaw }) => tr`모형 자기장 ≈ ${Math.round(energy / 6.8 * 100)}% (6.8 TeV 기준) · 조 반간격 ${jaw.toFixed(1)} σ`,
  },
  collision: {
    hint: tr("그림의 번호나 검출기 이름에 커서를 올리거나 선택하면 작동 원리와 측정 목적을 볼 수 있습니다."),
    duration: 4.6, draw: drawDetectorLab,
    controls: [{ key: "width", name: tr("충돌점 상대 빔 폭"), min: .2, max: 1, step: .05, initial: .5, format: value => value.toFixed(2) }],
    status: () => tr("양성자 번치와 충돌 뒤 입자 궤적을 보여주는 개념도입니다."),
  },
};
