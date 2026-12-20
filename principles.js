"use strict";

const stages = [...document.querySelectorAll(".lesson")];
const stageLinks = [...document.querySelectorAll(".principle-steps a")];
const routeLinks = [...stageLinks, ...document.querySelectorAll("[data-lesson-link]")];
const legacyRoutes = { rf: "rfq", magnets: "ramp", collimation: "ramp" };
const canvas = byId("experiment-diagram");
const title = byId("experiment-title");
const hint = byId("experiment-hint");
const settings = byId("experiment-settings");
const result = byId("experiment-result");
const playButton = byId("experiment-play");
const resetButton = byId("experiment-reset");
const detectorView = byId("experiment-view");
const detectorHotspots = byId("detector-hotspots");
const detectorKeys = byId("detector-keys");
const detectorControls = byId("detector-controls");
const detectorTabs = byId("detail-ip-options");
const objectDescription = byId("standard-object-event-description");
const savedSettings = new Map();
const rendering = { width: 640, height: 250 };

let selectedStage;
let selectedDetector;
let activeLayer;
let experiment;
let values;
let frame = 0;
let lastTime;
let elapsed = 0;
let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function drawExperiment() {
  const cycle = elapsed / experiment.duration;
  const phase = cycle % 1;
  const event = selectedDetector?.standardObjects ? standardCollisionEvent(Math.floor(cycle)) : null;
  const status = event ? collisionEventLabel(event) : experiment.status(values, phase);
  if (result.textContent !== status) {
    result.textContent = status;
    if (event) objectDescription.textContent = event.summary;
  }
  const surface = drawing(canvas, rendering.width, rendering.height);
  if (surface) {
    const size = clamp(11 / surface.cssScale, 13, 23);
    experiment.draw(surface.context, values, phase, size, selectedDetector, activeLayer, event);
  }
}

function step(now) {
  if (lastTime !== undefined) elapsed += Math.min(.06, (now - lastTime) / 1000);
  lastTime = now;
  drawExperiment();
  frame = requestAnimationFrame(step);
}

function updatePlayback() {
  lastTime = undefined;
  playButton.textContent = playing ? tr("일시정지") : tr("재생");
  cancelAnimationFrame(frame);
  if (playing) frame = requestAnimationFrame(step);
}

function buildControl(control) {
  const group = document.createElement("div");
  group.className = "experiment-setting";
  const input = document.createElement(control.choices ? "select" : "input");
  input.id = "experiment-setting-" + control.key;
  const label = document.createElement("label");
  label.htmlFor = input.id;
  label.textContent = control.name;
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
    if (output) output.value = control.format(values[control.key]);
    drawExperiment();
  });
  group.append(input);
  return group;
}

function showDetectorLayer(index) {
  activeLayer = index;
  const layer = selectedDetector.layers[index];
  byId("detector-name").textContent = layer.name;
  byId("detector-principle").textContent = layer.principle;
  byId("detector-purpose").textContent = layer.purpose;
  for (const group of [detectorHotspots, detectorKeys]) {
    [...group.children].forEach((button, layerIndex) => {
      button.dataset.active = String(layerIndex === index);
      button.setAttribute("aria-pressed", String(layerIndex === index));
    });
  }
  drawExperiment();
}

function detectorButton(layer, index, marker) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = marker ? String(index + 1) : `${index + 1} ${layer.short}`;
  button.setAttribute("aria-label", layer.name);
  button.setAttribute("aria-controls", "detector-explanation");
  button.style.setProperty("--detector-color", layer.color);
  if (marker) {
    const [x, y] = detectorMarkerPosition(selectedDetector, index);
    button.style.left = `${x / rendering.width * 100}%`;
    button.style.top = `${y / rendering.height * 100}%`;
  }
  button.addEventListener("pointerenter", () => showDetectorLayer(index));
  button.addEventListener("focus", () => showDetectorLayer(index));
  button.addEventListener("click", () => showDetectorLayer(index));
  return button;
}

function buildDetectorOverview(detectorId) {
  const detector = selectedDetector;
  byId("collision-title").textContent = tr`${detector.name}의 연구와 검출기`;
  byId("collision-value").textContent = `IP${detector.ip} · ${detector.name}`;
  byId("collision-purpose").textContent = detector.purpose;
  byId("collision-structure").textContent = detector.structure;
  byId("collision-source").href = detector.source;
  byId("collision-source").textContent = tr`${detector.name} 공식 검출기 자료 ↗`;
  byId("collision-design").href = detector.design;
  byId("collision-geometry-source").href = detector.geometrySource;
  const diagramNotes = {
    cms: tr("배럴 횡단면의 2 m 눈금은 전체 지름 약 15 m를 기준으로 합니다. 오른쪽 트래커 확대도는 별도의 1 m 눈금을 사용합니다. 철 요크의 세부 형상과 입자 궤적은 설명용입니다."),
    atlas: tr("배럴 횡단면의 5 m 눈금은 빔 축에 수직인 평면의 거리를 나타냅니다. 검출기 층은 대표 반경에 맞췄습니다. 중앙 솔레노이드는 액체 아르곤 열량계 안쪽에 있고, 외곽 토로이드와 뮤온 측정층은 겹치는 반경에 놓입니다."),
    lhcb: tr("가로 눈금은 IP8을 0 m로 한 빔 축 방향의 거리입니다. 검출기 중심은 근사 위치에 표시했고, 세로 치수와 검출기 두께는 설명용입니다."),
    alice: tr("왼쪽 중앙 배럴 횡단면의 2 m 눈금은 빔 축에 수직인 거리입니다. 오른쪽 전방 뮤온 팔은 IP2에서 빔 축을 따라 잰 거리 |z|를 5 m 간격으로 표시합니다. 오른쪽 그림의 세로 치수는 설명용입니다."),
  };
  byId("collision-simulation-note").textContent = diagramNotes[detectorId];
  detectorHotspots.replaceChildren(...detector.layers.map((layer, index) => detectorButton(layer, index, true)));
  detectorKeys.replaceChildren(...detector.layers.map((layer, index) => detectorButton(layer, index, false)));
  showDetectorLayer(0);
}

function selectStage() {
  const hash = location.hash.slice(1);
  const id = legacyRoutes[hash] ?? hash;
  const detectorId = Object.hasOwn(collisionExperiments, id) ? id : id === "collision" ? "cms" : null;
  const detector = detectorId ? collisionExperiments[detectorId] : null;
  const selected = stages.find(stage => stage.id === (detector ? "collision" : id)) ?? stages[0];
  if (selected === selectedStage && selectedDetector === detector) return;

  selectedStage = selected;
  selectedDetector = detector;
  experiment = stageExperiments[selected.id];
  stages.forEach(stage => { stage.hidden = stage !== selected; });
  stageLinks.forEach(link => {
    if (link.hash === "#" + selected.id) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
  detectorTabs.hidden = !detector;
  detectorHotspots.hidden = !detector;
  detectorControls.hidden = !detector;
  result.hidden = Boolean(detector && !detector.standardObjects);
  byId("standard-object-guide").hidden = !detector?.standardObjects;
  byId("standard-object-source").hidden = !detector?.standardObjects;
  detectorView.classList.toggle("detector-mode", Boolean(detector));
  for (const link of detectorTabs.querySelectorAll("a")) {
    if (link.hash === `#${detectorId}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }

  if (!savedSettings.has(selected.id)) {
    savedSettings.set(selected.id, Object.fromEntries(experiment.controls.map(control => [control.key, control.initial])));
  }
  values = savedSettings.get(selected.id);
  const projection = detector?.crossSection ? tr("배럴 횡단면") : tr("종단면");
  title.textContent = detector ? tr`개념 애니메이션 · ${detector.name} ${projection}` : experiment.title;
  hint.textContent = experiment.hint;
  canvas.setAttribute("aria-label", detector ? tr`IP${detector.ip} ${detector.name}의 ${projection}과 충돌 애니메이션` : experiment.hint);
  settings.replaceChildren(...(detector?.crossSection ? [] : experiment.controls.map(buildControl)));
  elapsed = 0;
  lastTime = undefined;
  if (detector) buildDetectorOverview(detectorId);
  else drawExperiment();
}

routeLinks.forEach(link => link.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  selectStage();
}));
window.addEventListener("popstate", selectStage);
window.addEventListener("hashchange", selectStage);
playButton.addEventListener("click", () => {
  playing = !playing;
  updatePlayback();
});
resetButton.addEventListener("click", () => {
  elapsed = 0;
  lastTime = undefined;
  drawExperiment();
});
window.addEventListener("inkchange", drawExperiment);
new ResizeObserver(drawExperiment).observe(canvas);
selectStage();
updatePlayback();
