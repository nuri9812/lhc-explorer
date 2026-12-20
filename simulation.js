"use strict";

const phases = [
  {
    id: "ion-source", time: 0, code: "LINAC4", title: tr("수소 음이온 생성"),
    description: tr("수소 기체를 이온원의 진공 챔버에 넣고 RF로 플라스마를 만듭니다. 일부 수소 원자는 세슘을 입힌 전극 표면에서 전자 하나를 얻어 H⁻가 됩니다."),
    label: tr("빔 입자"), detail: tr("수소 음이온 H⁻"),
    energyLabel: tr("이온원 추출 에너지"), energy: "45 keV",
    view: tr("Linac4 · 수소 이온원"), caption: tr("수소 기체 H₂ → RF 플라스마 → 수소 음이온 H⁻"),
  },
  {
    id: "extraction", time: 4, code: "LINAC4", title: tr("음이온 추출과 전자 분리"),
    description: tr("45 kV 전위차로 음이온과 자유 전자를 플라스마 밖으로 끌어냅니다. 함께 나온 자유 전자는 자석으로 휘어 흡수기에 보내고, H⁻ 빔은 45 keV로 저에너지 전송관(LEBT)에 들어갑니다."),
    label: tr("빔 입자"), detail: tr("수소 음이온 H⁻"),
    energyLabel: tr("이온원 추출 에너지"), energy: "45 keV",
    view: tr("Linac4 · 추출 전극"), caption: tr("H⁻ → 저에너지 전송관 · 자유 전자 → 흡수기"),
  },
  {
    id: "rfq", time: 8, code: "LINAC4", title: tr("RFQ 주입과 선형 가속"),
    description: tr("저에너지 전송관이 45 keV의 H⁻ 빔을 RFQ 입구에 맞춰 보냅니다. RFQ는 빔을 다발로 모으며 3 MeV까지 가속합니다. 이어지는 RF 구조가 160 MeV까지 높인 뒤 빔을 PSB로 보냅니다."),
    label: tr("빔 입자"), detail: tr("수소 음이온 H⁻"),
    energyLabel: tr("Linac4 출구 에너지"), energy: "160 MeV",
    view: tr("Linac4 · RFQ부터 출구까지"), caption: tr("45 keV → RFQ에서 3 MeV → Linac4 출구 160 MeV"),
  },
  {
    id: "psb", time: 12, code: "BOOSTER", title: "PS Booster",
    description: tr("분배 자석이 H⁻ 빔을 위아래로 쌓인 PSB 링으로 보냅니다. 각 링의 주입부에서 탄소 박막이 전자 두 개를 떼어내고, 양성자는 2 GeV까지 가속됩니다. 각 링에서 꺼낸 번치는 BT에서 합류해 BTP 전송선을 따라 별도의 PS 링에 들어갑니다."),
    energy: "2 GeV", label: tr("구성"), detail: tr("수직으로 쌓인 링 4개"),
    view: tr("PSB에서 PS로 이동"), caption: tr("보라색 H⁻를 링별로 분배 → 각 링 입구의 박막에서 양성자로 전환 → BT·BTP로 추출"),
  },
  {
    id: "ps", time: 16, code: "PS", title: "Proton Synchrotron",
    description: tr("PS는 PSB에서 받은 번치를 가속하고 분할합니다. 이 모형에서는 네 링에서 온 대표 번치 R3·R4·R2·R1과 각 대표 번치에서 나뉜 후속 번치 하나씩을 따라갑니다. 실제 주입 번치 수는 운전 방식에 따라 달라집니다."),
    energy: "≈25 GeV", label: tr("링 둘레"), detail: "628 m",
    view: tr("PS 확대"), caption: tr("R1–R4는 출발한 PSB 링을 가리킵니다. 점 하나는 대표 번치 한 개입니다."),
  },
  {
    id: "sps", time: 18, code: "SPS", title: "Super Proton Synchrotron",
    description: tr("SPS는 PS에서 여러 차례 받은 번치 묶음을 모아 450 GeV까지 가속한 뒤 TI2 또는 TI8로 보냅니다. 화면에서는 대표 번치 네 개씩 두 전송선에 번갈아 보냅니다. 실제 번치 수와 추출 순서는 필의 주입 계획에 따릅니다."),
    energy: "450 GeV", label: tr("링 둘레"), detail: "6.9 km",
    view: tr("SPS 확대"), caption: tr("PS에서 온 번치 4개가 주입선으로 들어와 SPS를 순환한 뒤 TI2 또는 TI8로 나갑니다."),
  },
  {
    id: "injection", time: 25, code: "INJECTION", title: tr("LHC 주입"),
    description: tr("SPS가 TI2를 통해 ALICE 근처로 빔 1을, TI8을 통해 LHCb 근처로 빔 2를 보냅니다. 두 빔은 별도의 빔 파이프에서 반대 방향으로 돕니다."),
    energy: "450 GeV", label: tr("전송선"), detail: "TI2 / TI8",
    view: "SPS → LHC", caption: tr("전송선마다 대표 번치 4개 · TI2는 P2, TI8은 P8로 주입"),
  },
  {
    id: "ramp", time: 31, code: "ENERGY RAMP", title: tr("에너지 램프"),
    description: tr("램프 동안 양성자 번치는 RF 공동을 반복 통과하며 에너지를 얻습니다. 쌍극 자석의 자기장도 함께 높여 궤도를 유지합니다. 목표 에너지에 도달한 뒤에도 RF는 양성자를 번치에 가둡니다."),
    label: tr("목표 에너지"), detail: "6.80 TeV",
    view: tr("LHC RF 구간 · P4"), caption: tr("램프 중에는 가속과 번치 포획 · 목표 에너지에 도달한 뒤에는 번치 포획 유지"),
  },
  {
    id: "collision", time: 41, code: "SQUEEZE & COLLIDE", title: tr("IP 충돌"),
    energy: "6.80 TeV", label: tr("질량중심 에너지 √s"), detail: "13.6 TeV",
    caption: tr("대표 번치 네 쌍이 차례로 교차 · 섬광 하나는 번치 교차 한 번을 표시"),
  },
];
if (filling) {
  const {say}=filling;
  const batch=say("SPS 추출 예 · 48번치 × 5열, 열 사이 빈 슬롯 7개","Example extraction · 5 trains of 48 with seven vacant slots between trains");
  phases[5].description=say("SPS가 PS에서 받은 48번치 열을 모읍니다. 이 후보에서는 빔당 총 13회 주입합니다. 첫 주입은 12개, 다음은 96개, 나머지는 각각 240개입니다.","The SPS collects 48-bunch trains from the PS. Each beam receives 13 injections, first 12, then 96, then 240 bunches each.");
  phases[5].caption=phases[6].caption=batch;
  bunchDescriptions.sps=bunchDescriptions.injection=say("아래 분포는 저장된 빔의 IP5 통과 예입니다. 위는 별도의 SPS 추출 과정입니다.","The distribution shows stored beams passing IP5. The upper view illustrates a separate SPS extraction.");
  phases[8].caption=say("두 빔에 번치가 있는 슬롯에서만 교차합니다. 입자 궤적은 사건 예시입니다.","Only paired slots cross. Particle tracks are illustrative events.");
  document.querySelector(".model-note").textContent=say("지도는 충전 완료 후의 두 빔입니다. 주입기와 이송선 확대는 별도의 운전 예시입니다. 고속에서는 여러 교차가 한 프레임에 들어갑니다.","The map shows stored beams. Injector and transfer close-ups illustrate a separate part of the cycle. Fast playback can span several crossings per frame.");
  document.querySelector(".visual-footer span:nth-child(3)").textContent=say("색 띠는 조밀한 번치 열","Bands represent dense trains");
  document.querySelector(".transfer-status span").textContent=say("한 바퀴","Per turn");
  document.querySelector(".playback label").textContent=say("충전 완료","Filled");
}
const mapCanvas = byId("ring");
const machineCanvas = byId("machine-diagram");
const bunchCanvas = byId("bunch-diagram");
const progressBar = byId("progress");
const mapOverviewButton = byId("map-overview");
const mapZoomOutButton = byId("map-zoom-out");
const phaseButtons = [...document.querySelectorAll(".steps button")];
const collisionButtons = [...document.querySelectorAll("[data-collision-experiment]")];
const collisionOptions = byId("collision-options");
const phaseById = Object.fromEntries(phases.map(phase => [phase.id, phase]));
const injectionTime = phaseById.injection.time;
const rampTime = phaseById.ramp.time;
const squeezeTime = phaseById.collision.time;
const collisionStart = squeezeTime + 2.6;
const collisionPeriod = 4.8;
const firstCollisionTime = collisionStart + .55 * collisionPeriod;
const initialElapsed = firstCollisionTime + .05;
const cmsProgress = siteProgress(collisionExperiments.cms.ip);
const crossingWindow = .063;
const crossingFlashDuration = .09;
const trainCadence = 2.8;
const boosterDemoPeriod = 4.8;
const boosterOrder = [3, 4, 2, 1];
const boosterFirstExtraction = .49;
const boosterExtractionGap = .07;
const boosterTransferTime = .20;
const psExit = .45;
const psApproachTime = .28;
const psOrbitTime = 2.05;
const psToSpsTime = 1.55;
const representativeRadius = 3.2;
const transferDuration = 3.2;
const transferApproachDuration = .18;
const handoffApproachTime = .08;
const trainBunchCount = boosterOrder.length;
const psBunchInterval = boosterExtractionGap * boosterDemoPeriod;
const crossingBunchGap = psBunchInterval / collisionPeriod;
const transferCycle = boosterDemoPeriod * injectionSites.length;
const trainArrivalTime = transferDuration + (trainBunchCount - 1) * psBunchInterval;
const joinVisibleTime = .6;
const orbitSpeed = lhcRoute.length / collisionPeriod;
const firstTransferLaunches = injectionSites.map((beam, index) => {
  const towardCms = (cmsProgress - beam.progress) * beam.direction;
  const turnsToCms = towardCms - Math.floor(towardCms);
  const entryEpoch = firstCollisionTime - turnsToCms * collisionPeriod;
  const earliestArrival = injectionTime + index * boosterDemoPeriod + transferDuration;
  const turns = Math.ceil((earliestArrival - entryEpoch) / collisionPeriod);
  return entryEpoch + turns * collisionPeriod - transferDuration;
});
const transferCounters = [byId("ti2-count"), byId("ti8-count")];
const crossingCounter = byId("ip-count");
progressBar.max = firstCollisionTime;

let startedAt;
let camera = overviewCamera;
let displayedCamera = camera;
let cameraMove;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function moveCamera(target) {
  camera = target;
  cameraMove = reducedMotion.matches ? null : { from: displayedCamera };
  if (!cameraMove) displayedCamera = target;
}

function advanceCamera(now) {
  if (!cameraMove) return;
  cameraMove.start ??= now;
  const t = (now - cameraMove.start) / 300;
  if (t >= 1 || reducedMotion.matches) {
    displayedCamera = camera;
    cameraMove = null;
    return;
  }
  const { from } = cameraMove;
  const weight = 1 - (1 - t) ** 3;
  displayedCamera = {
    center: from.center.map((value, axis) => mix(value, camera.center[axis], weight)),
    zoom: mix(from.zoom, camera.zoom, weight),
  };
}
let mapSelection = -1;
let selectedExperiment = "cms";
let renderedPhase = -1;
let renderedExperiment;
let renderedLivePhase = -1;
let renderedEnergy = "";
let renderedCrossingLabel;
const displayedTransferCounts = [0, 0];

const spsInsetTransferEnd = .25;
const p4Progress = siteProgress(4);

function nearbyBunches(bunches, station, windowSize) {
  const nearby = [];
  for (const bunch of bunches) {
    const offset = bunch.turn - station;
    const distance = offset - Math.round(offset);
    if (Math.abs(distance) <= windowSize) nearby.push({ bunch, local: distance / windowSize });
  }
  return nearby;
}

function psOrbitTurn(age) {
  return age / psOrbitTime * (1 + psExit);
}

function psArrivalTime(cycle, index) {
  return phaseById.psb.time + (boosterFirstExtraction + boosterTransferTime
    + index * boosterExtractionGap + cycle) * boosterDemoPeriod;
}

function psBunchesAt(elapsed) {
  return boosterOrder.flatMap((ring, index) => {
    const sinceApproach = elapsed - psArrivalTime(0, index) + psApproachTime;
    if (sinceApproach < 0) return [];
    const train = Math.floor(sinceApproach / boosterDemoPeriod);
    const beam = injectionSites[train % injectionSites.length];
    const age = sinceApproach % boosterDemoPeriod - psApproachTime;
    if (age < 0) return [{ ring, train, beam, inlet: 1 + age / psApproachTime }];
    if (age < psOrbitTime) return [{ ring, train, beam, turn: psOrbitTurn(age) }];
    if (age < psOrbitTime + psToSpsTime) return [{ ring, train, beam, toSps: (age - psOrbitTime) / psToSpsTime }];
    return [];
  });
}

function transferProgress(age, pathLength) {
  const approachStart = transferDuration - transferApproachDuration;
  const halfApproach = transferApproachDuration / 2;
  const lineSpeed = (pathLength - orbitSpeed * halfApproach) / (transferDuration - halfApproach);
  if (age <= approachStart) return age * lineSpeed / pathLength;
  if (age >= transferDuration) return 1 + (age - transferDuration) * orbitSpeed / pathLength;
  // The screen speed eases into the speed of the circulating bunch at entry.
  const approachAge = age - approachStart;
  const speedChange = (orbitSpeed - lineSpeed) * approachAge / transferApproachDuration;
  return (age * lineSpeed + approachAge * speedChange / 2) / pathLength;
}

function collisionState(experiment, elapsed, orbitBunches) {
  const sinceFirst = elapsed - firstCollisionTime - experiment.phase * collisionPeriod;
  const revolution = Math.floor((sinceFirst + 1e-9) / collisionPeriod);
  const withinTurn = sinceFirst - revolution * collisionPeriod;
  const lastBunch = Math.min(trainBunchCount - 1, Math.floor((withinTurn + 1e-9) / psBunchInterval));
  const flashAge = Math.max(0, withinTurn - lastBunch * psBunchInterval);
  const hasCrossed = sinceFirst >= 0;
  const progress = siteProgress(experiment.ip);
  const count = hasCrossed ? revolution * trainBunchCount + lastBunch + 1 : 0;
  return {
    progress,
    ready: elapsed >= collisionStart,
    squeezing: elapsed >= squeezeTime && elapsed < collisionStart,
    squeeze: clamp((elapsed - squeezeTime) / (collisionStart - squeezeTime), 0, 1),
    nearby: nearbyBunches(orbitBunches, progress, crossingWindow),
    pair: hasCrossed ? lastBunch + 1 : 0,
    count,
    sinceCrossing: flashAge,
    event: count > 0 && experiment.standardObjects ? standardCollisionEvent(count - 1) : null,
    flash: hasCrossed ? Math.max(0, 1 - flashAge / crossingFlashDuration) : 0,
  };
}

function frameAt(elapsed) {
  const stages = phases.map(({ id, time: start }) => ({
    ready: elapsed >= start,
    progress: Math.max(0, elapsed - start) / (id === "psb" ? boosterDemoPeriod : trainCadence) % 1,
  }));
  if (filling) {
    const collisions = Object.fromEntries(Object.entries(collisionExperiments).map(([id,experiment])=>{
      const state=filling.crossing(experiment.ip);
      state.event=experiment.standardObjects && state.sinceCrossing !== Infinity ? standardCollisionEvent(state.count-1) : null;
      return [id,state];
    }));
    return {elapsed,stages,collisions,psBunches:psBunchesAt(elapsed),rfBunches:filling.nearby(filling.stations[3])};
  }
  const lines = injectionSites.map((beam, index) => {
    const firstLaunch = firstTransferLaunches[index];
    const firstSpsArrival = psArrivalTime(index, 0) + psOrbitTime + psToSpsTime;
    const spsResidence = firstLaunch - firstSpsArrival;
    const orbitDistance = Math.floor(spsResidence * .72) + beam.spsExit - spsEntrance;
    const sinceLaunch = elapsed - firstLaunch;
    const oldest = Math.max(0, Math.ceil((sinceLaunch - trainArrivalTime - joinVisibleTime) / transferCycle));
    const newest = Math.floor((elapsed - firstSpsArrival) / transferCycle);
    const records = [];
    const path = transferRoutes[index];
    for (let batch = oldest; batch <= newest; batch++) {
      const train = batch * injectionSites.length + index;
      for (let i = trainBunchCount - 1; i >= 0; i--) {
        const age = sinceLaunch - batch * transferCycle - i * psBunchInterval;
        if (age < -spsResidence) continue;
        const timeSinceEntry = age - transferDuration;
        if (timeSinceEntry >= joinVisibleTime) continue;
        const progress = transferProgress(age, path.length);
        const record = { progress, timeSinceEntry, opacity: 1, radius: representativeRadius, ring: boosterOrder[i], train };
        if (age < 0) {
          record.spsTurn = spsEntrance + (1 + age / spsResidence) * orbitDistance;
        } else if (timeSinceEntry >= 0) {
          record.lhcTurn = beam.progress + beam.direction * timeSinceEntry / collisionPeriod;
        }
        records.push(record);
      }
    }
    return {
      beam, path, records,
      arrivals: Math.max(0, 1 + Math.floor((sinceLaunch - trainArrivalTime) / transferCycle)),
    };
  });

  const orbitBunches = [];
  const turn = (elapsed - firstCollisionTime) / collisionPeriod;
  for (const { beam, records } of lines) {
    const handoffRings = new Set();
    for (const record of records) {
      if (record.timeSinceEntry >= -handoffApproachTime) handoffRings.add(record.ring);
      if (record.lhcTurn !== undefined) {
        orbitBunches.push({ ...record, turn: record.lhcTurn, pipeOffset: 3 * beam.direction, beam });
      }
    }
    if (elapsed < collisionStart) continue;
    for (const [id, experiment] of Object.entries(collisionExperiments)) {
      const progress = siteProgress(experiment.ip);
      for (let i = 0; i < trainBunchCount; i++) {
        // Injection follows the CMS train slots and substitutes their markers at the merge.
        if (id === "cms" && handoffRings.has(boosterOrder[i])) continue;
        const bunchTurn = turn - experiment.phase - i * crossingBunchGap;
        const pipeOffset = Math.min(3, Math.abs(Math.sin(bunchTurn * Math.PI)) * 21) * beam.direction;
        orbitBunches.push({
          turn: progress + bunchTurn * beam.direction, pipeOffset, experiment: id,
          opacity: .9, radius: representativeRadius, ring: boosterOrder[i], beam,
        });
      }
    }
  }
  const collisions = Object.fromEntries(Object.entries(collisionExperiments)
    .map(([id, experiment]) => [id, collisionState(experiment, elapsed, orbitBunches)]));
  return {
    elapsed, stages, lines, orbitBunches, collisions,
    rfBunches: nearbyBunches(orbitBunches, p4Progress, .055),
    psBunches: psBunchesAt(elapsed),
  };
}

let frame = frameAt(initialElapsed);

function drawBunchRecord(context, record, color, position) {
  context.save();
  context.globalAlpha = record.opacity;
  particle(context, ...position, record.radius, color);
  context.restore();
}

function drawMap(index) {
  const surface = drawing(mapCanvas, mapWidth, mapHeight);
  if (!surface) return;
  const { context, cssScale, visibleWidth, visibleHeight } = surface;
  const size = clamp(11 / cssScale, 11, 17);
  const phase = phases[index];
  const spsReady = frame.elapsed >= phaseById.sps.time;
  const transfersReady = frame.elapsed >= injectionTime;
  const { center, zoom } = displayedCamera;
  context.save();
  context.translate(mapWidth / 2, mapHeight / 2);
  context.scale(zoom, zoom);
  context.translate(-center[0], -center[1]);
  drawMapBase(context, phase.id, spsReady, transfersReady, size / zoom, zoom, collisionExperiments[selectedExperiment].ip);
  drawMapBeams(context);
  context.restore();
  drawMapKey(context, size, visibleWidth, visibleHeight, zoom);
}

function drawMapBeams(context) {
  if(filling) return filling.map(context);
  const sourcePulse = .5 + .5 * Math.cos(frame.stages[0].progress * tau * 2);
  particle(context, ...meyrin, 2 + 1.8 * sourcePulse, ink.ion);
  for (const bunch of frame.psBunches) {
    if (bunch.toSps !== undefined) particle(context, ...meyrinToSps.at(bunch.toSps), representativeRadius, bunch.beam.color);
  }
  for (const line of frame.lines) {
    const { beam, path, records } = line;
    for (const record of records) {
      if (record.lhcTurn !== undefined) continue;
      const position = record.spsTurn !== undefined ? atLoop(spsRoute, record.spsTurn)
        : path.at(record.progress);
      drawBunchRecord(context, record, beam.color, position);
    }
  }
  for (const bunch of frame.orbitBunches) {
    drawBunchRecord(context, bunch, bunch.beam.color, atLoop(lhcRoute, bunch.turn, bunch.pipeOffset));
  }
  for (const { flash, progress } of Object.values(frame.collisions)) {
    if (flash > 0) particle(context, ...atLoop(lhcRoute, progress), 8 * flash, ink.amber);
  }
}

function rail(context, points, color) {
  traced(context, points, ink.rail, 11);
  traced(context, points, color, 1.6);
}

function moduleBlock(context, x, y, width, height, active = false) {
  context.fillStyle = active ? ink.active : ink.rail;
  context.strokeStyle = active ? ink.cyan : ink.line;
  context.lineWidth = 1;
  context.fillRect(x, y, width, height);
  context.strokeRect(x, y, width, height);
}

function drawIonSource(context, progress, size, extracting) {
  const axis = 106;
  const gas = route([[26, 43], [49, 43], [49, axis]]);
  const beam = route([[111, axis], [132, axis], [311, axis]]);
  const electron = curve([[143, axis], [175, axis], [171, 161], [210, 161]]);
  rail(context, gas.points, ink.line);
  rail(context, beam.points, extracting ? ink.cyan : ink.line);
  moduleBlock(context, 49, 66, 80, 80);
  traced(context, [[110, 70], [126, 87], [126, 97]], ink.ion, 3);
  traced(context, [[126, 115], [126, 125], [110, 142]], ink.ion, 3);
  for (const [x, y] of [[65, 85], [82, 92], [104, 84], [72, 112], [96, 119], [78, 132], [108, 130], [100, 103]]) {
    const pulse = 1 + (1 + Math.sin(x + progress * tau * 2)) * 1.4;
    disc(context, x, y, pulse, ink.ion);
  }
  for (const x of [145, 158]) {
    moduleBlock(context, x, 83, 5, 17, extracting);
    moduleBlock(context, x, 112, 5, 17, extracting);
  }
  drawRoute(context, electron, extracting ? ink.amber : ink.line, 1.5);
  moduleBlock(context, 211, 151, 32, 20);
  arrow(context, 311, axis, 0, ink.cyan, 8);
  label(context, "H₂", 27, 27, { size, color: ink.white });
  label(context, "RF PLASMA", 89, 54, { size, align: "center", color: ink.ion });
  label(context, "45 kV", 153, 67, { size, align: "center", color: extracting ? ink.cyan : ink.muted });
  label(context, "H⁻  →  LEBT", 312, 86, { size, align: "right", color: ink.cyan });
  label(context, "e⁻ DUMP", 246, 180, { size, align: "right", color: ink.amber });
  if (extracting) {
    particle(context, ...beam.at(progress), 4.5, ink.cyan);
    particle(context, ...electron.at(progress), 3.3, ink.amber);
  } else {
    particle(context, ...gas.at(Math.min(1, progress * 2)), 3.7, ink.ion);
    if (progress > .4) particle(context, mix(102, 133, (progress - .4) / .6), axis, 4, ink.cyan);
  }
}

function drawLinac(context, progress, size) {
  const axis = 101;
  const from = 25;
  const end = 311;
  const motion = Math.min(.98, progress);
  const head = mix(from, end, motion);
  rail(context, [[from, axis], [end, axis]], ink.line);
  for (let index = 0; index < 7; index++) {
    const x = 53 + 35 * index;
    const active = Math.abs(head - x - 12) < 24;
    moduleBlock(context, x, axis - 30, 25, 19, active);
    moduleBlock(context, x, axis + 11, 25, 19, active);
    if (active) arrow(context, x + 21, axis - 43, 0, ink.cyan, 8);
  }
  arrow(context, end, axis, 0, ink.cyan, 8);
  for (let i = 4; i >= 0; i--) {
    if (head - i * 5 >= from) particle(context, head - i * 5, axis, i ? 1.6 : 4.4, ink.ion);
  }
  label(context, "LINAC4 · RF SECTIONS", 168, 29, { align: "center", size, color: ink.white, bold: true });
  label(context, "RFQ", from, 147, { size, color: ink.ion });
  label(context, "160 MeV", end - 1, 147, { align: "right", size, color: ink.cyan });
}

function drawRfPassage(context, size) {
  const left = 32;
  const right = 304;
  const active = frame.rfBunches.some(bunch => Math.abs(bunch.local) < .48);
  label(context, "P4 · RF CAVITIES", 168, 29, { align: "center", size, color: ink.white, bold: true });
  for (const direction of [1, -1]) {
    const axis = direction > 0 ? 77 : 125;
    const color = direction > 0 ? ink.cyan : ink.amber;
    rail(context, [[left, axis], [right, axis]], color);
    for (let cavity = 0; cavity < 8; cavity++) {
      moduleBlock(context, 90 + cavity * 20, axis - 13, 15, 26, active);
    }
    arrow(context, direction > 0 ? right : left, axis, direction > 0 ? 0 : Math.PI, color);
  }
  for (const { bunch, local } of frame.rfBunches) {
    const x = mix(left, right, (local + 1) / 2);
    drawBunchRecord(context, bunch, bunch.beam.color, [x, bunch.beam.direction > 0 ? 77 : 125]);
  }
  const rfMode = frame.elapsed < squeezeTime ? tr("램프 · 가속과 번치 포획") : tr("목표 에너지 · 번치 포획 유지");
  label(context, rfMode, 168, 165, { size, align: "center", color: ink.muted });
}

function oval(context, x, y, rx, ry, color, width = 1.6) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, tau);
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

const boosterDistributor = [44, 95];
const boosterFoilProgress = .84;
const boosterInletTime = .065;
const boosterRingX = 111;
const boosterRingRadius = 37;
const boosterJoin = [217, 95];
const boosterPs = { x: 283, y: 95, rx: 35, ry: 26 };
const boosterPsEntrance = [boosterPs.x - boosterPs.rx, boosterPs.y];
const boosterLine = route([boosterJoin, boosterPsEntrance]);
const boosterRings = [4, 3, 2, 1].map((number, index) => {
  const y = 46 + index * 32;
  const order = boosterOrder.indexOf(number);
  const left = [boosterRingX - boosterRingRadius, y];
  const right = [boosterRingX + boosterRingRadius, y];
  const pairJoin = [181, index < 2 ? 62 : 126];
  const inlet = curve([boosterDistributor, [54, 95], [57, y], left]);
  const branch = curve([right, [163, y], [168, pairJoin[1]], pairJoin]);
  const verticalMerge = curve([pairJoin, [195, pairJoin[1]], [200, 95], boosterJoin]);
  const toJoin = route([...branch.points, ...verticalMerge.points.slice(1)]);
  return {
    number, y, inlet, foil: inlet.at(boosterFoilProgress), toJoin,
    injection: .14 + order * .033,
    extraction: boosterFirstExtraction + order * boosterExtractionGap,
  };
});

function drawBooster(context, progress, size) {
  const infeed = [[12, 95], boosterDistributor];
  rail(context, infeed, ink.ion);
  moduleBlock(context, boosterDistributor[0] - 3, 88, 6, 14, progress >= .10 && progress <= .28);
  label(context, "H⁻", 14, 76, { size, color: ink.ion });
  label(context, tr("분배"), 31, 115, { size: size - 1, align: "center" });
  label(context, tr("박막"), 65, 170, { size: size - 1, align: "center" });
  label(context, "PSB", boosterRingX, 19, { size, align: "center", color: ink.cyan, bold: true });
  label(context, "PS", boosterPs.x, 47, { size, align: "center", color: ink.white, bold: true });
  label(context, tr("BT · BTP 전송선"), 231, 157, { size: size - 1, align: "center" });

  const particles = [];
  for (const ring of boosterRings) {
    const { number, y, inlet, foil, toJoin, injection, extraction } = ring;
    const injected = progress - injection;
    const extracted = progress - extraction;
    drawRoute(context, inlet, ink.line, 1.3);
    const timeSinceFoil = injected - boosterInletTime * boosterFoilProgress;
    moduleBlock(context, foil[0] - 2, foil[1] - 6, 4, 12, timeSinceFoil >= 0 && timeSinceFoil < .03);
    drawRoute(context, toJoin, extracted >= 0 && extracted < boosterTransferTime ? ink.cyan : ink.line, 1.5);
    oval(context, boosterRingX, y, boosterRingRadius, 10, ink.rail, 5);
    oval(context, boosterRingX, y, boosterRingRadius, 10, ink.cyan, 1.25);
    label(context, `R${number}`, boosterRingX, y, { size: size - 1, color: ink.muted, align: "center" });

    if (injected >= 0 && injected < boosterInletTime) {
      particle(context, ...inlet.at(injected / boosterInletTime), representativeRadius, timeSinceFoil < 0 ? ink.ion : ink.cyan);
    } else if (injected >= boosterInletTime && extracted < 0) {
      const turn = (injected - boosterInletTime) / (extraction - injection - boosterInletTime);
      const angle = Math.PI + turn * 1.5 * tau;
      particles.push([boosterRingX + boosterRingRadius * Math.cos(angle), y + 10 * Math.sin(angle)]);
    } else if (extracted >= 0 && extracted < boosterTransferTime) {
      const distance = extracted / boosterTransferTime * (toJoin.length + boosterLine.length);
      particles.push(distance < toJoin.length
        ? toJoin.at(distance / toJoin.length)
        : boosterLine.at((distance - toJoin.length) / boosterLine.length));
    } else if (extracted >= boosterTransferTime) {
      const angle = Math.PI + psOrbitTurn((extracted - boosterTransferTime) * boosterDemoPeriod) * tau;
      particles.push([boosterPs.x + boosterPs.rx * Math.cos(angle), boosterPs.y + boosterPs.ry * Math.sin(angle)]);
    }
    if (timeSinceFoil >= 0 && timeSinceFoil < .035) {
      const drift = timeSinceFoil * 185;
      particle(context, foil[0] - drift, foil[1] - 4 - drift, 1.9, ink.amber);
      particle(context, foil[0] - drift, foil[1] + 4 + drift, 1.9, ink.amber);
    }
  }

  rail(context, boosterLine.points, progress >= boosterFirstExtraction ? ink.cyan : ink.line);
  arrow(context, ...boosterLine.at(.75), 0, ink.cyan, 7);
  oval(context, boosterPs.x, boosterPs.y, boosterPs.rx, boosterPs.ry, ink.rail, 6);
  oval(context, boosterPs.x, boosterPs.y, boosterPs.rx, boosterPs.ry, ink.white, 1.35);
  for (const position of particles) particle(context, ...position, representativeRadius, ink.cyan);

  if (progress < .14) {
    particle(context, mix(infeed[0][0], boosterDistributor[0], progress / .14), 95, 3.8, ink.ion);
  }

  const status = progress < .31 ? tr("H⁻ 분배 · 링별 탄소 박막에서 전하 교환")
    : progress < boosterFirstExtraction ? tr("PSB의 네 링에서 가속")
      : progress < boosterFirstExtraction + boosterTransferTime ? tr("각 링에서 추출 · 한 빔라인으로 합류")
        : tr("BTP 전송선을 거쳐 PS에 주입");
  label(context, status, 168, 180, { size, align: "center", color: ink.white });
}

const psZoom = loop([[90, 105], [120, 56], [218, 56], [257, 105], [220, 151], [121, 151]]);
const psInlet = route([[24, 105], psZoom.at(0)]);
const psExtraction = route([psZoom.at(psExit), [279, 82], [315, 82]]);
const spsXs = spsRoute.points.map(([x]) => x);
const spsYs = spsRoute.points.map(([, y]) => y);
const spsBounds = { left: Math.min(...spsXs), right: Math.max(...spsXs), top: Math.min(...spsYs), bottom: Math.max(...spsYs) };

function spsDiagramPoint([x, y]) {
  const { left, right, top, bottom } = spsBounds;
  return [mix(100, 246, (x - left) / (right - left)), mix(45, 132, (y - top) / (bottom - top))];
}

const spsDiagramRing = spsRoute.points.map(spsDiagramPoint);
const spsDiagramInlet = curve([[24, 154], [66, 154], [92, 139], spsDiagramPoint(spsRoute.at(spsEntrance))]);
const spsDiagramExits = injectionSites.map(({ spsExit }, index) => {
  const start = spsDiagramPoint(spsRoute.at(spsExit));
  return index === 0
    ? curve([start, [86, start[1]], [63, 74], [23, 74]])
    : curve([start, [267, start[1]], [281, 146], [313, 146]]);
});

function drawPsSynchrotron(context, size) {
  rail(context, psInlet.points, ink.line);
  drawRoute(context, psZoom, ink.rail, 9);
  drawRoute(context, psZoom, ink.cyan, 1.7);
  const transfer = frame.psBunches.some(bunch => bunch.toSps !== undefined);
  drawRoute(context, psExtraction, transfer ? ink.cyan : ink.line, 1.5);
  const [outX, outY] = psExtraction.at(1);
  arrow(context, outX, outY, 0, ink.cyan);
  label(context, "SPS", outX, outY - 16, { size: size - 1, color: ink.cyan, align: "right" });
  for (const bunch of frame.psBunches) {
    const position = bunch.inlet !== undefined ? psInlet.at(bunch.inlet)
      : bunch.toSps !== undefined ? psExtraction.at(bunch.toSps) : atLoop(psZoom, bunch.turn);
    const [x, y] = position;
    const color = bunch.toSps === undefined ? ink.cyan : bunch.beam.color;
    particle(context, x, y, representativeRadius, color);
    const below = y > 105;
    label(context, `R${bunch.ring}`, x, y + (below ? 13 : -13),
      { size: size - 2, color, align: "center" });
  }
  label(context, "628 m", 169, 106, { align: "center", size: size + 5, color: ink.white, bold: true });
  label(context, "PSB", 24, 88, { size, color: ink.muted });
}

function drawSps(context, size) {
  const incoming = frame.psBunches.filter(bunch => bunch.toSps !== undefined);
  rail(context, spsDiagramInlet.points, incoming.length ? ink.cyan : ink.line);
  arrow(context, ...spsDiagramInlet.at(.38), -.26, ink.muted, 7);
  label(context, tr("PS → SPS 주입"), 24, 174, { size: size - 1, color: ink.white });
  traced(context, spsDiagramRing, ink.rail, 8);
  traced(context, spsDiagramRing, ink.ion, 1.7);

  spsDiagramExits.forEach((exit, index) => {
    const { beam, records } = frame.lines[index];
    const { color, name } = beam;
    const [x, y] = exit.at(1);
    drawRoute(context, exit, color, 1.7);
    arrow(context, x, y, index === 0 ? Math.PI : 0, color);
    label(context, name, x, y - 15, { size, color, align: index === 0 ? "left" : "right", bold: true });
    for (const record of records) {
      if (record.spsTurn !== undefined) {
        drawBunchRecord(context, record, color, spsDiagramPoint(atLoop(spsRoute, record.spsTurn)));
      } else if (record.progress <= spsInsetTransferEnd) {
        drawBunchRecord(context, record, color, exit.at(record.progress / spsInsetTransferEnd));
      }
    }
  });

  for (const bunch of incoming) {
    const [x, y] = spsDiagramInlet.at(bunch.toSps);
    particle(context, x, y, representativeRadius, bunch.beam.color);
    label(context, `R${bunch.ring}`, x, y - 12, { size: size - 2, color: bunch.beam.color, align: "center" });
  }
  label(context, "6.9 km", 174, 92, { align: "center", size: size + 5, color: ink.white, bold: true });
}

const injectionZoomRoutes = [
  curve([[37, 100], [105, 100], [127, 58], [240, 58]]),
  curve([[37, 100], [105, 100], [127, 142], [240, 142]]),
];

function drawInjection(context, size) {
  label(context, "SPS", 29, 79, { size, color: ink.white });
  injectionZoomRoutes.forEach((path, index) => {
    const { beam, records } = frame.lines[index];
    const { color, name, id } = beam;
    const [joinX, joinY] = path.at(1);
    const orbitEnd = 312;
    drawRoute(context, path, color, 2.4);
    traced(context, [[joinX, joinY], [orbitEnd, joinY]], color, 2.4);
    traced(context, [[joinX, joinY - 8], [joinX, joinY + 8]], ink.muted, 1);
    for (const record of records) {
      if (record.progress >= 0 && record.progress <= 1) {
        drawBunchRecord(context, record, color, path.at(record.progress));
      } else if (record.lhcTurn !== undefined) {
        const x = joinX + (record.progress - 1) * path.length;
        if (x <= orbitEnd) drawBunchRecord(context, record, color, [x, joinY]);
      }
    }
    arrow(context, orbitEnd, joinY, 0, color, 8);
    const y = index === 0 ? 39 : 166;
    label(context, `${name}  →  P${id}`, joinX, y, { size, color, align: "right", bold: true });
    label(context, "LHC", orbitEnd, y, { size, color, align: "right" });
  });
}

function drawIP(context, size) {
  const experiment = collisionExperiments[selectedExperiment];
  const centerX = experiment.forward ? 80 : 168;
  const axis = 100;
  const { ready, squeezing, squeeze, nearby, flash, pair, count, event, sinceCrossing } = frame.collisions[selectedExperiment];
  label(context, `IP${experiment.ip}  /  ${experiment.name}`, 168, 23, { size: size + 2, color: ink.white, align: "center", bold: true });
  label(context, filling ? "" : `#${count.toLocaleString(appLocale)}`, 312, 23, { size, color: ink.muted, align: "right" });
  context.save();
  context.translate(centerX, axis);
  context.scale(experiment.forward ? .42 : .5, .64);
  context.translate(-experiment.origin, -125);
  drawLongitudinalLayers(context, experiment);
  context.restore();
  traced(context, [[19, axis], [317, axis]], ink.line, .9);
  for (const [direction, color] of [[-1, ink.cyan], [1, ink.amber]]) {
    const edge = direction < 0 ? 19 : 317;
    const magnetX = mix(centerX, edge, .84);
    for (const sign of [-1, 1]) {
      const wide = axis + sign * 13;
      const narrow = axis + sign * mix(10, 2.5, squeeze);
      traced(context, [[edge, wide], [magnetX, wide], [centerX, narrow]], color + "5e");
    }
  }
  for (const { bunch, local } of nearby) {
    const x = centerX + local * (317 - centerX);
    if (x >= 19 && x <= 317) drawBunchRecord(context, bunch, bunch.beam.color, [x, axis + bunch.pipeOffset * 3]);
  }
  if (flash > 0) {
    particle(context, centerX, axis, 5.6 * flash + 2, ink.amber);
  }
  if (event && sinceCrossing < .58) {
    drawStandardCollisionObjects(context, experiment, event, [centerX, axis], clamp(sinceCrossing / .14, 0, 1), { longitudinal: true });
  } else if (!event && flash > 0) {
    const directions = experiment.forward ? [-.38, -.22, -.1, .09, .2, .38] : [-2.85, -2.22, -1.7, -1.05, -.6, -.25, .5, .89, 1.2, 2.1, 2.7];
    directions.forEach((direction, index) => {
      const length = mix(15, 48 + (index % 4) * 9, 1 - flash);
      const dx = Math.cos(direction) * length;
      const dy = Math.sin(direction) * length;
      traced(context, [[centerX, axis], [centerX + dx * .5, axis + dy * .54], [centerX + dx, axis + dy]],
        [ink.cyan, ink.amber, ink.ion][index % 3], 1.3);
    });
  }
  const status = filling ? (sinceCrossing!==Infinity ? "#"+pair : "—") : squeezing ? tr("빔 집속 중") : !ready ? tr("빔 대기")
    : flash > 0 ? tr`번치 교차 ${pair} / ${trainBunchCount}` : nearby.length ? tr("번치 통과 중") : tr("다음 번치 대기");
  label(context, status, 168, 176, { size, align: "center", color: flash > 0 ? ink.amber : ink.cyan });
  label(context, tr("빔 1 →"), 20, 178, { size: size - 1, color: ink.cyan });
  label(context, tr("← 빔 2"), 316, 178, { align: "right", size: size - 1, color: ink.amber });
}

function drawBatchExample(context,id,size) {
  const t=(frame.elapsed-initialElapsed)/12;
  const {groups,length,pitch}=filling.beams[0].injections[2];
  label(context,"SPS   ·   5 × 48 = 240",168,22,{align:"center",size,color:ink.white});
  injectionSites.forEach((beam,i)=>{
    const y=65+i*72;
    label(context,beam.name,16,y-18,{size,color:beam.color});
    const path=injectionZoomRoutes[i];
    if(id==="injection") drawRoute(context,path,ink.line,2);
    else traced(context,[[14,y],[322,y]],ink.line);
    for(let j=0;j<groups;j++)for(let k=0;k<length;k++){
      const u=((t-i*.5-(j*pitch+k)/620)%1+1)%1;
      if(u>.5)continue;
      const point=id==="injection"?path.at(2*u):[14+616*u,y];
      disc(context,...point,1.1,beam.color);
    }
  });
  label(context,"25 ns  ·  48b + 7e",168,178,{align:"center",size});
}

function drawMachine(index) {
  const surface = drawing(machineCanvas, 336, 196);
  if (!surface) return;
  const { context, cssScale } = surface;
  const size = clamp(11 / cssScale, 12, 18);
  const { id } = phases[index];
  const { ready, progress } = frame.stages[index];
  if(filling && (id==="sps"||id==="injection")) return drawBatchExample(context,id,size);
  if (!ready && id !== "collision" && id !== "sps") {
    label(context, tr("번치 도착 대기"), 168, 98, { size, align: "center", color: ink.muted });
    return;
  }
  switch (id) {
    case "ion-source":
    case "extraction":
      drawIonSource(context, progress, size, id === "extraction");
      break;
    case "rfq":
      drawLinac(context, progress, size);
      break;
    case "ramp":
      drawRfPassage(context, size);
      break;
    case "psb":
      drawBooster(context, progress, size);
      break;
    case "ps":
      drawPsSynchrotron(context, size);
      break;
    case "sps":
      drawSps(context, size);
      break;
    case "injection":
      drawInjection(context, size);
      break;
    case "collision":
      drawIP(context, size);
      break;
  }
}

function drawBunchView(index) {
  const { id } = phases[index];
  drawBunchStructure(bunchCanvas, id, frame.stages[index], frame, selectedExperiment);
}

function updateTransferCounters() {
  if(filling){
    byId("ti2-count").textContent="B1 · 2,748";
    byId("ti8-count").textContent="B2 · 2,748";
    return;
  }
  for (const [index, { beam, arrivals: count }] of frame.lines.entries()) {
    if (displayedTransferCounts[index] !== count) {
      displayedTransferCounts[index] = count;
      transferCounters[index].textContent = tr`${beam.name} · ${count.toLocaleString(appLocale)}개 번치 열 도착`;
    }
  }
}

function update() {
  const { elapsed } = frame;
  const livePhase = phases.findLastIndex(item => elapsed >= item.time);
  const phase = mapSelection < 0 ? livePhase : mapSelection;
  const current = phases[phase];
  const isCollision = current.id === "collision";
  const experiment = collisionExperiments[selectedExperiment];
  const crossing = frame.collisions[selectedExperiment];
  if(filling) filling.display(experiment.ip);
  if (renderedLivePhase !== livePhase) {
    renderedLivePhase = livePhase;
    phaseButtons.forEach((button, index) => {
      if (index === livePhase) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  }
  if (renderedPhase !== phase || (isCollision && renderedExperiment !== selectedExperiment)) {
    renderedPhase = phase;
    renderedExperiment = selectedExperiment;
    byId("phase-code").textContent = current.code;
    byId("phase-number").textContent = `${String(phase + 1).padStart(2, "0")} / ${String(phases.length).padStart(2, "0")}`;
    const station = `IP${experiment.ip} · ${experiment.name}`;
    byId("phase-title").textContent = isCollision ? station : current.title;
    byId("phase-description").textContent = isCollision ? experiment.overview : current.description;
    byId("energy-label").textContent = current.energyLabel ?? (current.time < injectionTime ? tr("추출 운동 에너지") : tr("빔당 에너지"));
    byId("detail-label").textContent = current.label;
    byId("detail").textContent = current.detail;
    const view = isCollision ? station + tr(" 확대") : current.view;
    byId("machine-view-title").textContent = view;
    byId("machine-projection").textContent = isCollision ? tr("종단면 · 빔 축을 옆에서 본 개념도") : tr("개념도 · 축척 없음");
    byId("machine-caption").textContent = current.caption;
    machineCanvas.setAttribute("aria-label", view + ". " + current.caption);
    byId("bunch-caption").textContent = bunchDescriptions[current.id];
    bunchCanvas.setAttribute("aria-label", bunchDescriptions[current.id]);
    const topic = isCollision ? selectedExperiment : current.id;
    byId("topic-link").href = preferenceLink(`principles.html#${topic}`);
  }
  const ramp = mix(.45, 6.8, clamp((elapsed - rampTime) / (squeezeTime - rampTime), 0, 1));
  const energy = current.energy ?? (ramp < 1 ? `${Math.round(ramp * 1000)} GeV` : `${ramp.toFixed(2)} TeV`);
  if (renderedEnergy !== energy) {
    renderedEnergy = energy;
    const [value, unit] = energy.split(" ");
    const small = document.createElement("small");
    small.textContent = unit;
    byId("energy").replaceChildren(value + " ", small);
  }
  if (progressBar.value < firstCollisionTime) {
    progressBar.value = Math.min(elapsed, firstCollisionTime);
  }
  updateTransferCounters();
  const eventCaption = byId("collision-event-caption");
  eventCaption.hidden = !(isCollision && crossing.event);
  if (!eventCaption.hidden) {
    const eventLabel = tr("예시 · ") + collisionEventLabel(crossing.event);
    if (eventCaption.textContent !== eventLabel) eventCaption.textContent = eventLabel;
  }
  const count = crossing.count;
  const crossingLabel = filling ? "IP"+experiment.ip+" · "+filling.pairs[experiment.ip][3564]+filling.say("쌍"," pairs") : tr`IP${experiment.ip} · 번치 교차 ${count.toLocaleString(appLocale)}회`;
  if (renderedCrossingLabel !== crossingLabel) {
    renderedCrossingLabel = crossingLabel;
    crossingCounter.textContent = crossingLabel;
  }
  drawMap(phase);
  drawMachine(phase);
  drawBunchView(phase);
}

let lastSlotTime;
function tick(now) {
  startedAt ??= now;
  advanceCamera(now);
  if (filling) {
    const dt=Math.min(.1,(now-(lastSlotTime??now))/1000);
    lastSlotTime=now;
    filling.advance(dt);
    frame=frameAt(frame.elapsed+(filling.clock.paused?0:dt));
  } else frame = frameAt(initialElapsed + (now - startedAt) / 1000);
  update();
  requestAnimationFrame(tick);
}

function selectMapArea(index = -1) {
  mapSelection = index;
  const stage = phases[index]?.id;
  collisionOptions.hidden = stage !== "collision";
  moveCamera(index < 0 ? overviewCamera : stage === "collision" ? collisionCamera(collisionExperiments[selectedExperiment])
    : phaseCameras[stage] ?? meyrinCamera);
  byId("map-area").textContent = camera.label;
  mapOverviewButton.setAttribute("aria-pressed", String(index < 0));
  mapZoomOutButton.disabled = index < 0;
  phaseButtons.forEach((button, buttonIndex) => {
    button.setAttribute("aria-pressed", String(buttonIndex === index));
  });
  update();
}

mapOverviewButton.addEventListener("click", () => selectMapArea());
mapZoomOutButton.addEventListener("click", () => {
  const zoom = camera.zoom / 1.28;
  if (zoom <= 1.08) {
    selectMapArea();
  } else {
    moveCamera({ ...camera, zoom });
    drawMap(renderedPhase);
  }
});
phaseButtons.forEach((button, index) => button.addEventListener("click", () => selectMapArea(index)));
for (const button of collisionButtons) {
  button.addEventListener("click", () => {
    selectedExperiment = button.dataset.collisionExperiment;
    collisionButtons.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    selectMapArea(phases.indexOf(phaseById.collision));
  });
}
window.addEventListener("inkchange", update);
new ResizeObserver(() => drawMap(renderedPhase)).observe(mapCanvas);
new ResizeObserver(() => drawMachine(renderedPhase)).observe(machineCanvas);
new ResizeObserver(() => drawBunchView(renderedPhase)).observe(bunchCanvas);
update();
requestAnimationFrame(tick);
