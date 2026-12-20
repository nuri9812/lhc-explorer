"use strict";

// Positions in the 640 × 250 coordinate system used by experiments.js.
const labMarkers = {
  dump: [[413,26],[134,51],[32,162],[111,156],[190,150],[416,154]],
  "ion-source": [[130,32],[104,213],[497,216]],
  extraction: [[169,58],[198,222],[464,56]],
  rfq: [[158,46],[485,46],[551,70]],
  psb: [[84,212],[314,24],[442,100]],
  ps: [[201,33],[32,136],[609,136]],
  sps: [[90,192],[190,29],[434,72]],
  injection: [[48,51],[244,72],[452,173]],
  ramp: [[39,30],[69,184],[582,37]],
};

// The survey and plate sample one machine cycle. Details retain the
// proton-specific timing, collimator and transverse detector experiments.
const machineMarkers = {
  ps:[[413,24],[408,180],[412,209]],
  sps:[[415,18],[415,83],[415,136]],
  injection:[[191,37],[414,35],[417,233]],
  ramp:[[191,37],[414,35],[417,233]],
  collision:[[415,23],[415,165],[415,217]],
  dump:labMarkers.dump
};
let machineView = false;
function machineTime(id) {
  if (id === "injection") return elapsed%4;
  if (id === "ramp") return 4+elapsed%8;
  return elapsed;
}
function drawMachineCycle(plate,id) {
  const t = machineTime(id);
  let view=id, state=values, note;
  if (id === "ps") {
    note=experiment.status(values);
  } else if (id === "sps") {
    const {step,energy}=leadDiagrams.protonSpsState(t,values.snapshot);
    setText("liveValue",Math.round(energy)+" GeV");
    note=[
      lang("흰 점은 예상 도착 시각입니다. PS의 RF 위상을 조절해 늦게 도착할 두 번치를 함께 앞당깁니다.",
        "White dots show predicted arrivals. Adjusting PS RF phase advances both bunches together."),
      lang("SPS가 두 번치를 5칸 간격으로 포획했습니다. 5 × 5 ns = 25 ns입니다. 이제 450 GeV까지 가속합니다.",
        "The SPS captures both bunches five buckets apart. 5 × 5 ns = 25 ns. The beam now accelerates to 450 GeV."),
      lang("LHC의 400 MHz 버킷에 맞춰 SPS의 RF 주파수를 잠시 바꿉니다. 두 줄은 서로 다른 추출에서의 예상 도착 시각입니다.",
        "The SPS briefly adjusts its RF frequency to match the 400 MHz LHC buckets. The two rows compare separate extractions."),
      lang("SPS RF의 두 배 신호와 LHC RF의 위상이 맞았습니다. 추출하면 두 번치는 LHC에서 10칸 간격으로 들어갑니다.",
        "Twice the SPS RF is locked to the LHC RF. After extraction the bunches will land ten LHC buckets apart."),
      lang("서로 다른 두 번의 추출을 겹쳐 표시합니다. 청록색 번치는 TI2를 거쳐 P2로, 주황색 번치는 TI8을 거쳐 P8로 들어갑니다.",
        "Two separate extractions are overlaid. Cyan bunches enter at P2 via TI2 and orange bunches at P8 via TI8.")
    ][step];
  } else if (id === "injection" || id === "ramp") {
    view="lhc";
    state={pp:true,proton:values.energy ?? .45};
    if (id==="ramp") setText("liveValue",leadDiagrams.lhcState(t,values.energy).p.toFixed(3)+" TeV");
    note=id==="injection" ? lang("두 전송선에서 차례로 들어온 빔이 서로 다른 파이프에서 반대 방향으로 돕니다. 상세에서 키커 타이밍을 조절하세요.",
      "Successive injections fill two counter-rotating beams. Adjust the kicker timing in Details.") :
      lang("목표 에너지를 바꾸며 운동량과 자기장이 함께 증가하는 모습을 보세요. 상세에서 콜리메이터를 조절할 수 있습니다.",
      "Change the target energy and compare momentum with field strength. Adjust the collimator in Details.");
  } else if (id === "collision") {
    view="ip";
    state={protonCrossing:frame.crossing};
    note=lang("위는 CMS에서 만나는 두 빔의 종단면입니다. 아래 봉우리는 같은 번치의 진행 방향 분포입니다. 상세에서 검출기 단면과 사건을 살펴보세요.",
      "The peaks below trace the same bunches passing through CMS above. Open Details for the detector cross section and example events.");
  } else {
    note=experiment.status(values);
  }
  if (selectedPart == null) setText("labNote",note);
  setText("result",note);
  leadDiagrams.drawProton(plate,view,t,state);
}

const settings = byId("settings");
const savedSettings = new Map();
let pinned, experiment, values, selectedDetector, activeLayer, selectedPart;
let elapsed = 0;

function drawExperiment() {
  const canvas = byId("ionView");
  const surface = machineView ? drawing(canvas,440,288) : drawing(canvas,640,250);
  if (!surface) return;
  if (machineView) return drawMachineCycle(surface,phases[stage].id);
  const cycle = elapsed / experiment.duration;
  const phase = cycle % 1;
  const event = selectedDetector?.standardObjects ? standardCollisionEvent(Math.floor(cycle)) : null;
  const status = event ? collisionEventLabel(event) : experiment.status(values, phase);
  if (selectedPart == null) setText("labNote", status);
  if (event) setText("standard-object-event-description", event.summary);
  experiment.draw(surface.context, values, phase, clamp(11 / surface.cssScale, 13, 23), selectedDetector, activeLayer, event);
}

function buildControl(control) {
  const group = document.createElement("div");
  group.className = "experiment-setting";
  const input = document.createElement(control.choices ? "select" : "input");
  input.id = "experiment-setting-" + control.key;
  const label = document.createElement("label");
  label.htmlFor = input.id;
  label.textContent = machineView && control.key === "energy" ? tr("목표 에너지") : control.name;
  group.append(label);

  let output;
  if (control.choices) {
    for (const [value, text] of control.choices) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      input.append(option);
    }
  } else {
    input.type = "range";
    motion.bindRange(input);
    input.min = control.min;
    input.max = control.max;
    input.step = control.step;
    output = document.createElement("output");
    output.setAttribute("for", input.id);
    label.append(output);
  }
  input.value = values[control.key];
  if (output) output.value = control.format(values[control.key]);
  input.addEventListener("input", () => {
    values[control.key] = Number(input.value);
    if (control.key === "snapshot") {
      elapsed=leadDiagrams.protonSpsState(elapsed,values.snapshot).now;
      if (paused !== Boolean(values.snapshot)) byId("freeze").click();
    }
    if (experiment === stageExperiments.dump) elapsed = paused ? 6.7 : 0;
    schedule();
    if (output) output.value = control.format(values[control.key]);
    updateMetrics();
    drawExperiment();
  });
  group.append(input);
  return group;
}

function buildDetectorOverview() {
  const detector = selectedDetector;
  byId("collision-title").textContent = tr`${detector.name}의 연구와 검출기`;
  byId("collision-value").textContent = `IP${detector.ip} · ${detector.name}`;
  byId("collision-purpose").textContent = detector.purpose;
  byId("collision-structure").textContent = detector.structure;
  byId("collision-source").href = detector.source;
  byId("collision-source").textContent = tr`${detector.name} 공식 검출기 자료 ↗`;
  byId("collision-design").href = detector.design;
  byId("collision-geometry-source").href = detector.geometrySource;
  byId("collision-simulation-note").textContent = tr("배럴 횡단면의 2 m 눈금은 전체 지름 약 15 m를 기준으로 합니다. 오른쪽 트래커 확대도는 별도의 1 m 눈금을 사용합니다. 철 요크의 세부 형상과 입자 궤적은 설명용입니다.");
}

function showPart(index) {
  if (index == null) pinned = null;
  selectedPart = index;
  activeLayer = selectedDetector ? index : undefined;
  byId("labPanel").toggleAttribute("data-active", index != null);
  for (const group of [byId("parts"), byId("partMarkers")]) {
    [...group.children].forEach((button, i) => {
      button.toggleAttribute("data-active", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
  }
  if (index != null) {
    const part = parts[index];
    setText("labStep", part.name);
    setText("labNote", part.description);
  }
  drawExperiment();
}

function setupLab(id, lesson) {
  experiment = stageExperiments[id];
  machineView = id === "dump" || id === "sps" || (!detail && Object.hasOwn(machineMarkers,id));
  byId("labDrawing").classList.toggle("cycle",machineView);
  selectedDetector = id === "collision" ? collisionExperiments.cms : null;
  if (selectedDetector) buildDetectorOverview();
  byId("standard-object-guide").hidden = byId("standard-object-source").hidden = !selectedDetector?.standardObjects;
  if (!savedSettings.has(id)) {
    savedSettings.set(id, Object.fromEntries(experiment.controls.map(c => [c.key, c.initial])));
  }
  values = savedSettings.get(id);
  const controls = selectedDetector || (machineView && id==="injection") ? [] :
    machineView && id==="ramp" ? experiment.controls.filter(c=>c.key==="energy") : experiment.controls;
  settings.replaceChildren(...controls.map(buildControl));
  byId("ionView").setAttribute("aria-label", selectedDetector?.name ?? experiment.hint);
  const topics = [...lesson.querySelectorAll("dt")].map(dt => {
    const dd = dt.nextElementSibling.cloneNode(true);
    dd.querySelectorAll('[aria-hidden="true"]').forEach(el => el.remove());
    return {name:dt.textContent, description:dd.textContent.trim().replace(/\s+/g," ")};
  });
  parts = selectedDetector ? selectedDetector.layers.map(layer => ({
    name:layer.name, description:layer.principle + " " + layer.purpose
  })) : topics;
  if (machineView && id === "collision") {
    parts = [topics[1],topics[2],{name:lang("번치 분포","Bunch profile"),description:bunchDescriptions.collision}];
  }
  if (machineView && (id === "injection" || id === "ramp")) {
    parts = [
      {name:"TI2 / TI8",description:phaseById.injection.description},
      {name:"Bρ = p / q",description:phaseById.ramp.description},
      {name:"p⁺",description:lang("양성자의 전하는 +e입니다. 이 에너지 영역에서는 운동량에 빛의 속도를 곱하면 입자 하나의 에너지에 가깝습니다.",
        "A proton carries charge +e. At these energies its momentum times the speed of light closely approximates its energy.")}
    ];
  }
  if (id === "dump") {
    parts = [topics[0], {name:"3 µs",description:leadDump.key},
      ...["MKD","MSD","MKB","TDE"].map((name,i) => ({name,description:leadDump.notes[i<2?1:2]}))];
  }
  byId("partMarkers").replaceChildren();
  byId("parts").replaceChildren();
  parts.forEach((part, i) => {
    const [x,y] = machineView ? machineMarkers[id][i] : selectedDetector ? detectorMarkerPosition(selectedDetector,i) : labMarkers[id][i];
    for (const marker of [true,false]) {
      const button = document.createElement("button");
      button.textContent = marker ? i+1 : (i+1)+" "+part.name;
      button.setAttribute("aria-label",part.name);
      button.setAttribute("aria-controls","labPanel");
      if (marker) {
        button.style.left = x/(machineView?440:640)*100+"%";
        button.style.top = y/(machineView?288:250)*100+"%";
      }
      button.onpointerenter = e => {
        if (e.pointerType === "mouse" && pinned == null) showPart(i);
      };
      button.onpointerleave = () => { if (pinned == null) showPart(null); };
      button.onclick = () => {
        pinned = pinned === i ? null : i;
        showPart(pinned);
      };
      byId(marker ? "partMarkers" : "parts").append(button);
    }
  });
  showPart(null);
  return topics;
}
