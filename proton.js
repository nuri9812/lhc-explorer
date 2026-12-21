"use strict";

function setText(id, text) {
  const el = byId(id);
  if (el.textContent !== text) el.textContent = text;
}
const theme = byId("pbTheme");
[lang("다크","Dark"),lang("밝은 테마","Light"),lang("딥 블루","Deep Blue"),
 lang("코퍼","Copper"),lang("페이퍼","Paper"),lang("그래파이트","Graphite")]
  .forEach((name,i) => theme.add(new Option(name,pbThemes[i])));
theme.value = preferenceRoot.dataset.theme;
document.querySelector('meta[name="theme-color"]').content = themeStyles.getPropertyValue("--background").trim();
theme.onchange = () => {
  try { localStorage.setItem(pbThemeKey,theme.value); } catch {}
  const url = new URL(location.href);
  url.searchParams.set("ppTheme",theme.value);
  location.replace(url);
};

// P6 uses the same interlocks and magnets for proton and heavy-ion fills.
const dumpLesson = document.querySelector('[data-stage="dump"]');
const dumpTitle = lang("P6 · 빔 덤프","P6 · Beam dump");
const dumpHint = lang("덤프 요청을 바꾸고 빈 구간이 추출 키커를 지나는 동안 자기장이 어떻게 변하는지 살펴보세요.",
  "Change the dump request and watch the kicker field rise during the abort gap.");
phases.push({
  id:"dump", time:Infinity, title:dumpTitle, view:dumpTitle,
  description:lang("운전이 끝나거나 빔 허가가 해제되면 P6에서 남은 양성자 빔을 꺼냅니다. 두 빔은 각자의 추출선을 따라 서로 다른 흑연 흡수체로 향합니다.",
    "At the end of a fill or when the beam permit is withdrawn, both remaining proton beams leave the ring at P6. Each follows its own extraction line to a separate graphite absorber."),
  energyLabel:lang("번치가 없는 시간","Abort gap"), energy:"3 µs",
  label:lang("흡수체 길이","Absorber length"), detail:"≈ 8 m", caption:leadDump.caption
});
bunchDescriptions.dump = leadDump.key;
setText("dump-title",lang("남은 양성자 빔을 흡수하는 과정","How the remaining proton beams are absorbed"));
leadDump.topics.forEach((topic,i) => {
  const group = document.createElement("div");
  const name = document.createElement("dt"), body = document.createElement("dd");
  name.textContent = topic;
  body.textContent = leadDump.notes[i];
  group.append(name,body);
  dumpLesson.querySelector("dl").append(group);
});
for (const [name,url] of [...leadDump.refs,["CERN · TDE","https://home.cern/autopsy-lhc-beam-dump/"]]) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = name+" ↗";
  dumpLesson.querySelector("footer").append(link);
}
stageExperiments.dump = {
  hint:dumpHint, duration:beamDump.duration,
  controls:[{key:"protection",name:lang("덤프 요청","Dump request"),initial:0,
    choices:[[0,lang("정상 운전 종료","End of fill")],[1,lang("보호 인터록","Protection interlock")]]}],
  status:({protection}) => protection ? leadDump.notes[0] :
    lang("운전팀이 빔 덤프를 요청합니다. 위쪽 곡선은 키커 자기장, 아래쪽 나선은 한 빔의 번치가 흡수체에 닿는 위치입니다.",
      "Operators request a dump. The curve shows the kicker field. The spiral shows where bunches of one beam strike the absorber.")
};

const journeyTitle = tr("양성자의 여정");
const shortNames = [lang("이온원","Source"),lang("추출","Extract"),"RFQ","PSB","PS","SPS",
  lang("주입","Inject"),lang("램프","Ramp"),"CMS",lang("빔 덤프","Dump")];
const number = i => String(i+1).padStart(2,"0");
const jump = byId("jump");
let stage, detail, parts;
// The stored beam keeps circulating when a new device demonstration begins.
let beamElapsed = 0;
let camera = overviewCamera;
let paused = motion.reduced.matches, scheduled = false, previous;
byId("ionSteps").setAttribute("aria-label",journeyTitle);
for (const [id,ko,en] of [
  ["previousIon","이전 단계","Previous step"],["nextIon","다음 단계","Next step"],
  ["zoomIn","지도 확대","Zoom in"],["zoomOut","지도 축소","Zoom out"],
  ["unpin","설명 닫기","Close explanation"],["closeInfo","참고 닫기","Close references"],
  ["jump","단계","Step"]
]) byId(id).setAttribute("aria-label",lang(ko,en));
setText("detailTab",lang("상세","Details"));
setText("info",lang("참고","Info"));
setText("allRefs",lang("참고문헌","References"));
setText("sitePhoto",lang("실사 사진","Photo"));
byId("closePhoto").setAttribute("aria-label",lang("사진 닫기","Close photo"));
setText("explore",lang("장치 탐색","Explore parts"));

const steps = phases.map((phase,i) => {
  const b = document.createElement("button");
  b.innerHTML = "<span>"+number(i)+"</span>"+shortNames[i];
  b.title = number(i)+" · "+phase.title;
  b.onclick = () => navigate(i);
  byId("ionSteps").append(b);
  jump.add(new Option(b.title,phase.id));
  return b;
});
function stageHash(i, details) {
  return "#"+(phases[i].id === "collision" ? "cms" : phases[i].id)+(details ? "-details" : "");
}
function navigate(i, details = detail) {
  const hash = stageHash(i,details);
  if (location.hash !== hash) history.pushState(null,"",hash);
  select();
}
function jumpTo(i) {
  navigate(i);
  steps[i].focus({preventScroll:true});
  document.querySelector(".lead-scene").scrollIntoView({block:"nearest"});
}
jump.onchange = () => jumpTo(jump.selectedIndex);
byId("previousIon").onclick = () => jumpTo(stage-1);
byId("nextIon").onclick = () => jumpTo(stage+1);
function togglePanel(button, panel, open) {
  byId(panel).hidden = !open;
  byId(button).setAttribute("aria-expanded",String(open));
}
function closePanels() {
  togglePanel("info","sources",false);
  togglePanel("explore","parts",false);
  byId("mainMenu").classList.remove("open");
  byId("menu").setAttribute("aria-expanded","false");
}
byId("menu").onclick = () => byId("menu").setAttribute("aria-expanded",String(byId("mainMenu").classList.toggle("open")));
byId("info").onclick = () => {
  togglePanel("info","sources",byId("sources").hidden);
  if (!byId("sources").hidden) byId("closeInfo").focus();
};
byId("closeInfo").onclick = () => { closePanels(); byId("info").focus(); };
byId("explore").onclick = () => togglePanel("explore","parts",byId("parts").hidden);
byId("unpin").onclick = () => showPart(null);
document.addEventListener("keydown", e => {
  if (e.target.closest("#ionSteps") && ["ArrowLeft","ArrowRight"].includes(e.key)) {
    e.preventDefault();
    jumpTo(clamp(stage+(e.key==="ArrowRight"?1:-1),0,phases.length-1));
  }
  if (e.key === "Escape") {
    if (byId("callout").hasAttribute("data-pin")) byId("sitePhoto").focus({preventScroll:true});
    protonMap.hide();
    if (!byId("sources").hidden) byId("info").focus();
    closePanels();
    showPart(null);
  }
});
document.addEventListener("click", e => {
  if (!e.target.closest("#sitePhoto,#callout,#ionMap")) protonMap.hide();
  if (!e.target.closest("#info,#sources")) togglePanel("info","sources",false);
  if (!e.target.closest("#menu,#mainMenu")) {
    byId("mainMenu").classList.remove("open");
    byId("menu").setAttribute("aria-expanded","false");
  }
});

function focusMap(target) {
  protonMap.hide();
  camera = target;
  protonMap.focus(target);
  const local=stage<5 && target!==overviewCamera;
  const key=byId("meyrinKey");
  key.hidden=!local;
  byId("meyrinRefs").hidden=!local;
  key.querySelector("small").textContent=lang("CERN 도면 기반 · 근사 배치","CERN plan · approximate");
  setText("location",target===overviewCamera ? lang("CERN · 전체 지도","CERN · full map") :
    local ? lang("Meyrin · 주입기","Meyrin · injectors") : target.label);
  setText("legend",local ? lang("청록색은 Linac4와 PSB를 거치는 양성자 경로입니다. 납이온은 Linac3와 LEIR을 지나 같은 PS에 들어갑니다.",
    "The cyan proton route runs through Linac4 and the PSB. Lead ions reach the same PS via Linac3 and LEIR.") :
    lang("빔 1은 시계 방향, 빔 2는 반시계 방향입니다.","Beam 1 travels clockwise and beam 2 counterclockwise."));
  setText("mapNote",local ? lang("CERN 평면도 방향으로 배치했습니다. PS 반지름 100 m를 기준으로 장치 위치와 전송선을 추정했습니다. SPS 방향은 TT2 일부만 표시합니다.",
    "Orientation follows the CERN plan. Positions and transfer lines are estimated using the 100 m PS radius. Only the start of TT2 towards the SPS is shown.") :
    phases[stage].id==="dump" ? lang("두 추출선과 흡수체의 위치는 설명을 위한 예시입니다.","Extraction lines and absorber positions are schematic.") :
    lang("북쪽이 위입니다. 터널 경로와 빔 간격은 개략적으로 표시했습니다.","North is up. Tunnel paths and beam spacing are schematic."));
  setText("overview",target === overviewCamera ? lang("선택 확대","Focus") : lang("전체 지도","Full map"));
  mapCanvas.setAttribute("aria-label",byId("location").textContent+" · "+phases[stage].title);
  byId("zoomOut").disabled = target.zoom <= 1;
  byId("zoomIn").disabled = target.zoom >= 6;
  schedule();
}
function stageCamera() {
  if (phases[stage].id === "dump") return {center:project(lhcSites[5].position),zoom:2.6,label:dumpTitle};
  if (phases[stage].id === "sps") return {...phaseCameras.sps,center:project([46.244,6.054]),zoom:2.1};
  return selectedDetector ? collisionCamera(selectedDetector) : phaseCameras[phases[stage].id] ?? meyrinCamera;
}
byId("overview").onclick = () => focusMap(camera === overviewCamera ? stageCamera() : overviewCamera);
byId("zoomOut").onclick = () => focusMap(camera.zoom <= 1.28 ? overviewCamera : {...camera,zoom:camera.zoom/1.28});
byId("zoomIn").onclick = () => {
  const base = camera === overviewCamera ? stageCamera() : camera;
  focusMap({...base,zoom:Math.min(6,base.zoom*(camera === overviewCamera ? 1 : 1.28))});
};

function updateMetrics() {
  const phase = phases[stage];
  const energy = phase.energy ?? values.energy.toFixed(2)+" TeV";
  setText("liveValue",phase.id === "extraction" ? values.voltage+" keV" : energy);
  setText("metric",(phase.energyLabel ?? (phase.time < injectionTime ? tr("추출 운동 에너지") : tr("빔당 에너지")))+" · "+energy);
  setText("meaning",phase.label+" · "+(phase.id==="ramp" ? energy : phase.detail));
  if (detail) {
    if (phase.id==="ps") {
      setText("law","N = nᵦ × Nₚ");
      setText("worked","1 × Nₚ = "+values.split+" × (Nₚ / "+values.split+")");
      setText("interpretation",lang("손실 없이 균일하게 나누면 전체 양성자 수는 그대로입니다. 번치 수만큼 각 번치의 입자 수가 줄어듭니다.",
        "An equal, lossless split conserves the total number of protons. Each daughter bunch holds an equal fraction."));
    }
    if (phase.id==="sps") {
      setText("law","T = 1 / f");
      setText("worked","25 ns = 5 × 5 ns = 10 × 2.5 ns");
      setText("interpretation",lang("원은 RF 버킷, 점은 예상 도착 시각입니다. Δt는 목표 중심보다 늦으면 양수, 빠르면 음수입니다. 오차는 설명용 예시입니다.",
        "Circles mark RF buckets and dots predict arrival times. Δt is positive for late arrivals and negative for early ones. Offsets are illustrative."));
    }
    if (phase.id==="ramp") {
      setText("law","Bρ = p / e");
      setText("worked","B / Bₘₐₓ ≈ "+values.energy.toFixed(2)+" / 6.80 ≈ "+(100*values.energy/6.8).toFixed(1)+"%");
      setText("interpretation",lang("같은 곡률 반경에서 필요한 자기장은 양성자의 운동량에 비례합니다. 여기서는 E ≈ pc를 사용합니다.",
        "At fixed bending radius the field scales with proton momentum. The estimate uses E ≈ pc."));
    }
  }
}
function displayMode() {
  byId("counts").hidden = stage < 5;
  byId("ip-count").hidden = !selectedDetector;
  togglePanel("explore","parts",false);
  showPart(null);
  const phase = phases[stage];
  const captions = {
    ps:lang("RF 전압에 따라 번치가 갈라집니다. 아래 봉우리는 도착 시간에 따른 입자 분포입니다.","The lower peaks show the distribution of particle arrival times as the RF splits the bunch."),
    sps:lang("Δt는 목표 버킷 중심에 대한 도착 시간 오차입니다. 양수는 지각, 음수는 조기 도착입니다. 초기 오차는 설명용 예시입니다.",
      "Δt is the arrival error relative to the target centre. Positive means late and negative means early. Initial errors are illustrative."),
    injection:lang("TI2는 P2로, TI8은 P8로 이어집니다.","TI2 leads to P2 and TI8 to P8."),
    collision:lang("두 색은 반대 방향으로 이동하는 두 빔을 나타냅니다.","The two colours distinguish the counter-rotating beams.")
  };
  setText("caption",machineView ? captions[phase.id] ?? phase.caption : phase.caption);
  if (!machineView) setText("result",experiment.hint);
  updateMetrics();
  schedule();
}
function clearSnapshot() {
  if (!values?.snapshot) return;
  values.snapshot = 0;
  byId("experiment-setting-snapshot").value = "0";
}
byId("restart").onclick = () => {
  clearSnapshot();
  elapsed = 0;
  beamElapsed = 0;
  extractionClock.turn = 0;
  previous = undefined;
  schedule();
};
function select() {
  closePanels();
  const hash = location.hash.slice(1);
  const id = hash.replace(/-details$/,"");
  detail = hash.endsWith("-details");
  // Bookmarks for former detector tabs now open the CMS view.
  const key = Object.hasOwn(collisionExperiments,id) ? "collision" :
    ({rf:"rfq",magnets:"ramp",collimation:"ramp"})[id] ?? id;
  if (key === "collision" && id !== "cms") {
    history.replaceState(null,"",detail ? "#cms-details" : "#cms");
  }
  const oldStage = stage;
  if (phases[oldStage]?.id !== key) clearSnapshot();
  stage = Math.max(0,phases.findIndex(p => p.id === key));
  if (oldStage !== stage) {
    // Show a populated frame when reduced motion starts a paused scene.
    extractionClock.turn = 0;
    const still = {psb:.46,ps:.84,sps:.8625,injection:.75,ramp:.95,collision:.58,dump:.76};
    elapsed = paused ? (still[key] ?? 0)*stageExperiments[phases[stage].id].duration : 0;
  }
  const phase = phases[stage];
  const dumping = phase.id === "dump";
  byId("fill").hidden = !filling || dumping;
  const lesson = document.querySelector('[data-stage="'+phase.id+'"]');
  document.querySelectorAll(".lesson").forEach(el => el.hidden = el !== lesson);
  const topics = setupLab(phase.id,lesson);
  const title = selectedDetector ? "IP"+selectedDetector.ip+" · "+selectedDetector.name : phase.title;
  const summary = selectedDetector?.overview ?? phase.description;
  const heading = number(stage)+" · "+title;
  document.title = journeyTitle+" · "+heading+" | LHC Explorer";
  steps.forEach((button,i) => {
    if (stage === i) button.setAttribute("aria-current","step");
    else button.removeAttribute("aria-current");
  });
  jump.selectedIndex = stage;
  byId("previousIon").disabled = stage === 0;
  const last = stage === phases.length-1;
  byId("nextIon").disabled = last;
  showBeamView(detail);
  byId("study").hidden = !detail;
  byId(detail ? "simTab" : "detailTab").removeAttribute("aria-current");
  byId(detail ? "detailTab" : "simTab").setAttribute("aria-current","page");
  byId("simTab").href = stageHash(stage,false);
  byId("detailTab").href = stageHash(stage,true);
  byId("more").href = byId("switchView").href = stageHash(stage,!detail);
  setText("more",detail ? tr("빔 시뮬레이션") : tr("단계 상세 보기"));
  setText("switchView",detail ? lang("← 시뮬레이션과 지도","← Simulation and map") : lang("이 단계 상세 보기 →","Explore this step →"));
  byId("nextStage").href = stageHash(last ? 0 : stage+1,detail);
  setText("nextStage",last ? lang("처음으로 ↗","Back to start ↗") : phases[stage+1].title+" →");
  const machineTitle = {ps:"PS",sps:"SPS",injection:lang("LHC 주입","LHC injection"),ramp:lang("LHC 램프","LHC ramp")};
  setText("diagramTitle",number(stage)+" · "+(selectedDetector ? title : machineView ? machineTitle[phase.id] ?? phase.view : phase.view));
  setText("charge",dumping ? "LBDS" : stage < 3 ? "H⁻" : stage === 3 ? "H⁻ → p⁺" : "p⁺");
  setText("headline",heading);
  setText("brief",summary);
  setText("detailTitle",lesson.querySelector("h2").textContent);
  setText("studyIntro",experiment.hint);
  setText("law",phase.label+" · "+phase.detail);
  setText("worked",lesson.querySelector(".lesson-value").textContent);
  setText("interpretation",bunchDescriptions[phase.id]);
  setText("summary",summary);

  const source = lesson.querySelector('a[href^="https"]');
  byId("citation").href = source.href;
  setText("citation",source.textContent);
  setText("bunch-caption",bunchDescriptions[phase.id]);
  bunchCanvas.setAttribute("aria-label",bunchDescriptions[phase.id]);
  machineCanvas.setAttribute("aria-label",title+" · "+phase.caption);
  byId("notes").replaceChildren(...topics.map(topic => {
    const article = document.createElement("article");
    const h = document.createElement("h3"), p = document.createElement("p");
    h.textContent = topic.name;
    p.textContent = topic.description;
    article.append(h,p);
    return article;
  }));
  byId("notes").hidden = detail;
  if (oldStage !== undefined && oldStage !== stage && byId("ionSteps").getBoundingClientRect().bottom < 0) {
    byId("ionSteps").scrollIntoView({block:"start"});
  }
  displayMode();
  focusMap(stageCamera());
  if (oldStage !== stage) {
    motion.enter(byId("headline"));
    motion.enter(byId("ionView").closest(".canvas-box"));
  }
  updatePreferenceLinks();
}
function schedule() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(render); }
}
function render(now) {
  scheduled = false;
  const dt = paused ? 0 : Math.min(.1,(now-(previous ?? now))/1000);
  previous = now;
  elapsed += dt;
  if (phases[stage].id === "extraction") {
    extractionClock.turn = wrap(extractionClock.turn + dt*Math.sqrt(values.voltage/45)*2/experiment.duration);
  }
  const dumping = phases[stage].id === "dump";
  if (!dumping) {
    beamElapsed += dt;
    filling?.advance(dt);
  }
  if (selectedDetector) frame = frameAt(initialElapsed+beamElapsed);
  const detector = collisionExperiments.cms;
  if (!dumping) filling?.display(detector.ip);
  if (!byId("mapView").hidden) protonMap.draw(now);
  drawExperiment();
  if (!paused) schedule();
}
function playback(value) {
  if (!value) clearSnapshot();
  paused = value;
  previous = undefined;
  motion.pause(paused);
  setText("freeze",paused ? tr("재생") : tr("일시정지"));
  schedule();
}
byId("freeze").onclick = () => filling ? byId("slotPlay").click() : playback(!paused);
byId("fill").addEventListener("click",() => playback(filling.clock.paused));
byId("fill").addEventListener("input",() => playback(filling.clock.paused));
motion.reduced.addEventListener("change",e => { if (e.matches) playback(true); });
const showBeamView=beamViews(schedule,closePanels);
window.addEventListener("hashchange",select);
document.addEventListener("DOMContentLoaded",() => {
  playback(paused);
  select();
  const observer = new ResizeObserver(schedule);
  for (const el of [mapCanvas,byId("ionView"),machineCanvas,bunchCanvas]) observer.observe(el);
});
