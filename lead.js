"use strict";

const ports = [
  ["CMS",5,lang("HF로 사건 활동도를 분류하고 트래커와 열량계에서 제트의 에너지 손실을 살펴봅니다.","HF sorts events by activity. Tracking and calorimetry probe jet energy loss.")],
  ["ATLAS",1,lang("넓은 열량계에서 반대 방향 제트의 운동량 불균형을 측정해 매질 효과를 봅니다.","Wide calorimeter coverage reveals momentum imbalance between opposing jets.")],
  ["LHCb",8,lang("한쪽 전방의 트래커와 입자 식별 장치로 무거운 쿼크를 포함한 입자의 생성을 연구합니다.","Forward tracking and particle identification probe heavy-flavour production.")],
  ["ALICE",2,lang("고밀도 사건에서 낮은 운동량 입자의 궤적과 종류를 구분하고 집단 흐름을 측정합니다.","Particle identification and low-momentum tracking in dense events reveal collective flow.")]
];
const controls = {
  source:[lang("선별 전하","Selected q"),50],
  linac:[lang("RF 위상","RF phase"),50],
  foil:[lang("출구 전하","Exit q"),100],
  strip:[lang("출구 전하","Exit q"),100],
  sps:[lang("상대 지연","Relative delay"),100],
  leir:[lang("전자 냉각","Cooling"),80],
  lhc:[lang("등가 pₚ","Equiv. pₚ"),100],
  ip:["b / R",28]
};
const slider=byId("adjust").querySelector("input");
const freeze=byId("freeze");
const reduced=motion.reduced;
let scheduled=false;
let paused=reduced.matches, elapsed=0, previous, stage, port=0, detail=false, overview=false;
const jump=byId("jump");
// Reading order, not a causal sequence: the dump concerns the circulating beams.
const journey=[
  ...ions,
  {id:"trigger",name:lang("트리거·판독","Trigger & readout")},
  {id:"reco",name:lang("입자 재구성","Reconstruction")},
  {id:"dump",name:lang("빔 덤프","Beam dump")}
];
const stepNumber=i=>String(i+1).padStart(2,"0");
const signals=Array.from(byId("triggerInputs").querySelectorAll("input"));
const reason=byId("dumpReason");
let followDetails=false, sceneStart=0;
byId("ports").setAttribute("aria-label",lang("실험 선택","Experiment"));
byId("ionSteps").setAttribute("aria-label",lang("납 이온의 여정","Lead-ion journey"));
byId("exampleName").textContent=lang("CMS · 2023 PbPb 최소 편향 조건","CMS · 2023 PbPb minimum-bias example");
byId("reasonLabel").textContent=lang("덤프 요청","Dump request");
reason.options[0].textContent=lang("정상 운전 종료","End of fill");
reason.options[1].textContent=lang("보호 인터록","Protection interlock");
const pfSpecies=byId("pfSpecies");
let kalman=false;
let pfLayer=leadPF.layers.length-1;
byId("pfLabel").textContent=lang("비교할 예시","Example");
for(const p of leadPF.samples)pfSpecies.add(new Option(p.tag+" · "+p.name,p.tag));
byId("pfLayers").setAttribute("aria-label",lang("재구성 단계","Reconstruction layer"));
const flowSteps=byId("flowSteps"), playAll=byId("playAll");
flowSteps.setAttribute("aria-label",lang("반복해서 볼 단계","Choose a step to replay"));
playAll.textContent=lang("전체 흐름","All steps");
playAll.onclick=()=>chooseStep(-1);
let flow, focusedStep=-1, currentStep=-1;
function showDiagram(){
  const scene=document.querySelector(".lead-scene");
  const plate=scene.offsetHeight<=innerHeight?scene:byId("ionView").closest(".drawing");
  const box=plate.getBoundingClientRect();
  if(box.top<0||box.bottom>innerHeight)plate.scrollIntoView({block:box.height>innerHeight?"start":"nearest"});
}
function restartScene(){
  sceneStart=elapsed;
  focusedStep=currentStep=-1;
  const {id}=journey[stage];
  const key=id==="trigger"?ports[port][0]:id==="reco"&&kalman?"kalman":"";
  flow=leadDiagrams.flows[key];
  flowSteps.hidden=playAll.hidden=!flow;
  if(!flow||flowSteps.dataset.flow===key)return;
  flowSteps.dataset.flow=key;
  // Keep the shared motion marker attached when the experiment changes.
  for(const button of flowSteps.querySelectorAll("button"))button.remove();
  flow.labels.forEach((label,i)=>{
    const b=document.createElement("button");
    b.textContent=label;
    b.setAttribute("aria-controls","ionView");
    b.onclick=()=>chooseStep(i);
    flowSteps.append(b);
  });
}
function chooseStep(index){
  inspect.close();
  focusedStep=index;
  currentStep=-1;
  sceneStart=elapsed;
  updateValue();
  showDiagram();
  schedule();
}
function syncFlow(t){
  // Step replays have their own origin; never rewind the bunch clock.
  const phase=leadDiagrams.flowPhase(flow,t,focusedStep,paused);
  diagramState.phase=phase;
  diagramState.focused=focusedStep>=0;
  const index=Math.floor(phase);
  if(index===currentStep)return;
  const snap=!flowSteps.querySelector("[aria-current]");
  currentStep=index;
  playAll.setAttribute("aria-pressed",String(focusedStep<0));
  flowSteps.querySelectorAll("button").forEach((b,i)=>{
    b.setAttribute("aria-pressed",String(i===focusedStep));
    if(i===index)b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  markFlow(snap);
}
function markFlow(snap){
  if(!flow)return;
  const active=flowSteps.querySelector("[aria-current]");
  if(active)motion.mark(flowSteps,active,false,snap);
}
const pfButtons=leadPF.layers.map(([title],i)=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=(i+1)+" "+title;
  b.onclick=()=>{kalman=false;pfLayer=i;selectPF();};
  byId("pfLayers").append(b);
  return b;
});
const filterButton=document.createElement("button");
filterButton.textContent=lang("칼만 필터","Kalman filter");
filterButton.onclick=()=>{kalman=true;selectPF();};
const nextFit=document.createElement("button");
nextFit.textContent=lang("다음 계산","Next step")+" →";
nextFit.hidden=true;
byId("recoInputs").append(nextFit);
nextFit.onclick=()=>chooseStep((currentStep+1)%flow.labels.length);
byId("pfLayers").children[1].after(filterButton);
function selectPF(){
  inspect.close();
  restartScene();
  updateValue();
  showDiagram();
}
pfSpecies.onchange=()=>{kalman=false;selectPF();};
for(const input of signals)input.onchange=updateValue;
reason.onchange=()=>{
  sceneStart=elapsed;
  updateValue();
};
jump.setAttribute("aria-label",lang("단계","Step"));
motion.bindRange(slider);
byId("previousIon").setAttribute("aria-label",lang("이전 단계","Previous step"));
byId("nextIon").setAttribute("aria-label",lang("다음 단계","Next step"));
function jumpTo(i){
  go(i,detail);
  steps[i].focus({preventScroll:true});
}
byId("previousIon").onclick=()=>jumpTo(stage-1);
byId("nextIon").onclick=()=>jumpTo(stage+1);
jump.onchange=()=>jumpTo(jump.selectedIndex);
// Use the same order in the rail, menu, prev/next and map captions.
const shortNames=journey.map((s,i)=>({
  0:lang("이온원","Source"),2:lang("첫 박막","Foil"),5:lang("완전 박리","Strip"),
  7:"LHC",8:lang("IP 충돌","Collision"),9:lang("트리거","Trigger"),
  10:lang("재구성","Reco"),11:lang("빔 덤프","Dump")
})[i]||s.name);
const steps=journey.map((item,i)=>{
  const b=document.createElement("button");
  b.type="button";
  b.innerHTML="<span>"+stepNumber(i)+"</span>"+shortNames[i];
  b.title=stepNumber(i)+" · "+item.name;
  b.setAttribute("aria-label",b.title);
  b.setAttribute("aria-controls","ionView ionMap");
  b.onclick=()=>go(i,detail);
  byId("ionSteps").append(b);
  return b;
});
journey.forEach((item,i)=>jump.add(new Option(stepNumber(i)+"   "+item.name,item.id)));
const buttons=ports.map(([name,ip],i)=>{
  const b=document.createElement("button");
  b.innerHTML=name+" <small>IP"+ip+"</small>";
  b.onclick=()=>go(experimentStep(i),detail,i);
  byId("ports").append(b);
  return b;
});
// A repeated site selection zooms rather than advancing the lesson.
function experimentStep(p){
  return stage===9||stage===10&&p===0?stage:8;
}
function link(i,d,p=port){
  const {id}=journey[i];
  if(id==="reco")p=0; // The PF example is specific to CMS at IP5.
  const route=i<8?id:id+"-"+ports[p][0].toLowerCase();
  return "#"+route+(d?"-details":"");
}
let revealScene=false, mapPoint=null;
function go(i,d,p=port,point=null) {
  mapPoint=point;
  revealScene=true;
  const dest=link(i,d,p);
  if(location.hash===dest) select();
  else location.hash=dest;
}
function markSelection(snap){
  markFlow(snap);
  if(!byId("ports").hidden)motion.mark(byId("ports"),buttons[port],false,snap);
}
function focusMap(){
  const toggle=byId("overview");
  toggle.textContent=overview?lang("선택 확대","Focus"):lang("전체 지도","Full map");
  const {id}=journey[stage];
  const map=leadMap.focus(stage,id==="dump"?6:ports[port][1],overview,mapPoint);
  if(id==="ip"&&!overview)map.title=ports[port][0]+" · IP"+ports[port][1];
  if(id==="dump"){
    map.title=lang("P6 · 빔 추출","P6 · Extraction");
    map.note=lang("지도는 두 빔을 꺼내는 P6를 가리킵니다. 흡수체의 실제 위치나 추출선의 경로를 표시한 것은 아닙니다.",
      "The marker locates extraction at Point 6, not the routes of the two transfer lines or the positions of their absorbers.");
  }else if(id==="trigger"||id==="reco"){
    map.title=ports[port][0]+" · IP"+ports[port][1];
    map.note=lang("지도는 신호가 생긴 실험 위치를 가리킵니다. 데이터 처리 장비의 위치는 아닙니다.",
      "The map locates the experiment producing the signals, not the computers processing them.");
  }
  byId("location").textContent=overview?lang("CERN · 전체 지도","CERN · full map"):map.title;
  byId("ionMap").setAttribute("aria-label",map.title+" · "+journey[stage].name);
  byId("mapNote").textContent=map.note;
  schedule();
}
function select(){
  inspect.close();
  const [route,which]=location.hash.slice(1).split("-");
  const oldStage=stage, oldPort=port;
  stage=Math.max(0,journey.findIndex(s=>s.id===route));
  const {id}=journey[stage];
  const after=stage>=ions.length;
  detail=location.hash.endsWith("-details");
  if(id==="reco")port=0;
  else if(stage>=8)port=Math.max(0,ports.findIndex(p=>p[0].toLowerCase()===which));
  if(revealScene||stage!==oldStage||port!==oldPort||route==="all"||!route){
    // The landing view is the full map. Explicit steps always focus,
    // even if the hash or the interaction point hasn't changed.
    overview=!revealScene&&(!route||route==="all"||oldStage===undefined&&id==="ip"&&!detail);
    if(!revealScene)mapPoint=null;
    leadMap.resetZoom();
    restartScene();
  }
  const [name,ip,info]=ports[port];
  const s=id==="trigger"?leadReadout[name]:id==="reco"?leadPF:id==="dump"?leadDump:ions[stage];
  byId("triggerInputs").hidden=id!=="trigger"||name!=="CMS";
  byId("dumpInputs").hidden=id!=="dump";
  byId("pfLayers").hidden=byId("recoInputs").hidden=id!=="reco";
  document.querySelector(".lead-controls").hidden=after;
  if(filling){
    byId("fill").hidden=after;
    document.querySelector(".visualization-note").hidden=after;
    freeze.hidden=false; // Keep playback available beside the diagram as well as in the slot controls.
  }
  document.title="LHC Explorer · PbPb · "+stepNumber(stage)+" "+journey[stage].name;
  steps.forEach((b,i)=>{
    b.setAttribute("aria-pressed",String(stage===i));
    if(i===stage)b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  jump.selectedIndex=stage;
  byId("previousIon").disabled=stage===0;
  const last=stage===journey.length-1;
  byId("nextIon").disabled=last;
  buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(port===i)));
  byId("ports").hidden=stage<8||id==="dump";
  byId("details").hidden=!detail;
  byId("more").setAttribute("aria-expanded",String(detail));
  byId("simTab").href=link(stage,false);
  byId("detailTab").href=link(stage,true);
  byId(detail?"simTab":"detailTab").removeAttribute("aria-current");
  byId(detail?"detailTab":"simTab").setAttribute("aria-current","page");
  byId("more").href=link(stage,!detail);
  byId("more").textContent=(detail?tr("빔 시뮬레이션"):tr("단계 상세 보기"))+" →";
  byId("diagramTitle").textContent=id==="ip"?name+" · "+ions[8].name:id==="reco"?lang("CMS · 입자 재구성","CMS · Reconstruction"):id==="trigger"?name+" · "+lang("트리거·판독","Readout"):s.name;
  byId("diagramTitle").textContent=stepNumber(stage)+" · "+(mapPoint?.id?mapPoint.name+" · "+mapPoint.title:byId("diagramTitle").textContent);
  byId("charge").textContent=mapPoint?.id?"Pb⁸²⁺":id==="reco"?lang("3.8 T · 예시","3.8 T · Demo"):s.beam;
  byId("headline").textContent=s.title;
  byId("summary").textContent=s.intro;
  if(id!=="reco"){
    byId("metric").textContent=s.number;
    byId("meaning").textContent=s.key;
  }
  byId("caption").textContent=s.caption+(id==="ip"?" "+info:"");
  byId("ionView").setAttribute("aria-label",s.caption);
  byId("legend").textContent=lang("개념도 · 시간, 크기, 입자 수는 축약했습니다. 2023년 주입 예와 2024년 충돌 조건을 함께 보여줍니다.","Schematic timing, sizes and populations. A 2023 injection example alongside 2024 collision conditions.");
  if(id==="reco"){
    byId("legend").textContent=lang("실제 CMS 측정 데이터가 아닙니다. 검출기 크기와 궤적의 곡률은 실제 비율이 아니며, 입자가 많은 PbPb 사건을 다섯 가지 예로 단순화했습니다.",
      "Not CMS data. Detector sizes and curvature are not to scale. Only five examples are shown in place of a dense PbPb event.");
  }else if(after){
    byId("legend").textContent=lang("원리 도해 · 검출기 데이터의 선별과 빔의 운전 종료는 별개입니다. 신호와 시간은 실측값이 아닙니다.",
      "Schematic. Event selection and beam extraction are independent. Signals and timing are illustrative.");
  }else if(filling){
    byId("legend").textContent=lang("LPC 2023 후보 · 50 ns · 시간과 점 크기는 시각화용","2023 LPC candidate · 50 ns · slowed time and enlarged dots");
  }
  const related=byId("related");
  related.hidden=stage<8||id==="dump";
  related.href=preferenceLink("principles.html#"+name.toLowerCase());
  related.textContent=name+lang(" 검출기 구조 · pp 사건 예시 ↗"," detector · pp event examples ↗");
  const refs=s.refs||[[s.ref===1?"Waagaard et al. · Fig. 2":"CERN · "+s.name,sources[s.ref]]];
  const extraRefs=id==="reco"?[["CMS · Track reconstruction","https://arxiv.org/abs/1405.6569"]]:
    id==="trigger"&&port===0?[["CMS · HLT","https://arxiv.org/abs/2410.17038"]]:[];
  const evidence=byId("evidence");
  evidence.replaceChildren();
  evidence.hidden=refs.length+extraRefs.length===1;
  refs.concat(extraRefs).forEach(([label,url],i)=>{
    const a=i?document.createElement("a"):byId("citation");
    a.href=url;
    a.textContent=label+" ↗";
    if(i)evidence.append(a);
  });
  byId("detailTitle").textContent=s.title;
  byId("notes").replaceChildren();
  const topics=[
    ["ECR","p / q","RFQ"],["ΔK","Drift tube","RF"],[lang("전하 분포","Charge states"),"Bρ",lang("산란","Scattering")],
    ["2.5 m",lang("에미턴스","Emittance"),"RF"],["RF bucket","h → 2h",lang("교차율","Crossing rate")],
    [lang("전자 손실","Electron loss"),"Bρ",lang("빔 손실","Beam loss")],
    ["Δf",lang("재포획","Recapture"),"50 ns"],["Z / A","β*","BFPP"],
    ["QGP",lang("CMS 중심도","CMS centrality"),"b / R"]
  ];
  s.notes.forEach((n,i)=>byId("notes").insertAdjacentHTML("beforeend","<article><h3>"+(s.topics||topics[stage])[i]+"</h3><p>"+n+"</p></article>"));
  byId("nextStage").href=last?preferenceLink("index.html"):link(stage+1,detail);
  const next=journey[stage+1];
  const nextLabel=last?lang("가속기 선택","Choose accelerator"):stepNumber(stage+1)+" "+(next.id==="reco"?"CMS · ":"")+next.name;
  byId("nextStage").textContent=nextLabel+" →";
  const control=mapPoint?.id?null:controls[s.id];
  byId("adjust").hidden=!control;
  if(control) {
    byId("adjust").querySelector("span").textContent=control[0];
    slider.min=stage===7?7:0;
    slider.step=stage===0?50:stage===2?4:1;
    slider.value=control[1];
  }
  updatePreferenceLinks();
  updateValue();
  focusMap();
  markSelection(false);
  if(revealScene)showDiagram();
  revealScene=false;
  if(followDetails){
    (detail?byId("details"):byId("ionSteps")).scrollIntoView();
    followDetails=false;
  }
  if(oldStage!==undefined&&(stage!==oldStage||port!==oldPort)){
    motion.enter(byId("ionView").parentElement);
    motion.enter(byId("headline"));
  }
}
let diagramState;
function updateValue(){
  const {id}=journey[stage];
  if(id==="reco"){
    const sample=leadPF.samples[pfSpecies.selectedIndex];
    const [title,description]=leadPF.layers[pfLayer];
    diagramState={sample,layer:pfLayer,kalman};
    filterButton.setAttribute("aria-pressed",String(kalman));
    pfSpecies.parentElement.hidden=kalman;
    nextFit.hidden=!kalman;
    pfButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(!kalman&&i===pfLayer)));
    byId("metric").textContent=pfLayer===3?sample.symbol+" · "+sample.name:title;
    byId("meaning").textContent=pfLayer===3?sample.estimate:description;
    const observation=pfLayer<2?sample.signals:sample.link;
    byId("pfResult").textContent=sample.tag+" · "+observation;
    byId("ionView").setAttribute("aria-label",title+" · "+sample.name+". "+observation+" "+leadPF.caption);
  }else if(id==="trigger"){
    const inputs=signals.map(input=>input.checked);
    const match=inputs.every(Boolean);
    diagramState={inputs,match};
    if(!byId("triggerInputs").hidden){
      const result=byId("exampleResult");
      result.dataset.match=String(match);
      result.textContent=match?lang("이 조건 통과","Matches this condition"):lang("이 조건 불충족","Does not match this condition");
    }
  }else if(id==="dump"){
    const protection=reason.value==="protect";
    diagramState={protection};
    byId("dumpResult").textContent=protection?
      lang("장치 이상 등으로 빔 허가가 해제되면 보호 시스템이 덤프를 요청합니다.","Loss of the beam permit requests a protective dump."):
      lang("운전팀이 이번 빔 운전을 마치기 위해 덤프를 요청합니다.","Operators request a dump to end this fill.");
  }else if(mapPoint?.id){
    diagramState={station:mapPoint};
    byId("result").hidden=true;
  }else{
    refreshSetting();
    slider.setAttribute("aria-valuetext",byId("adjust").querySelector("output").textContent);
  }
  updateBrief();
  if(mapPoint?.id){
    byId("headline").textContent=mapPoint.name+" · "+mapPoint.title;
    byId("brief").textContent=mapPoint.note;
    byId("liveValue").textContent="LHC · "+mapPoint.name;
    byId("ionView").setAttribute("aria-label",mapPoint.title+". "+mapPoint.note);
  }
  if(flow)syncFlow(elapsed-sceneStart);
  if(flow&&focusedStep>=0){
    const note=flow.notes[focusedStep];
    byId("brief").textContent=note;
    byId("ionView").setAttribute("aria-label",flow.labels[focusedStep]+" · "+note);
  }
  if(paused)schedule();
}
function updateBrief(){
  const {id}=journey[stage];
  const summary=[
    lang("전자와 충돌한 납 원자에서 전자를 떼고, 29가 이온을 고릅니다.","Remove electrons and select lead ions with charge +29e."),
    lang("고주파 전기장의 방향과 이온의 도착 시각을 맞춥니다.","Time each gap crossing to the accelerating RF field."),
    lang("전자를 25개 더 떼어 LEIR에 보낼 54가 이온을 고릅니다.","Strip 25 more electrons and select Pb⁵⁴⁺ for LEIR."),
    lang("일곱 펄스를 냉각한 뒤 두 번치로 모읍니다.","Cool seven pulses and capture them in two bunches."),
    lang("고주파 전압을 바꿔 두 번치를 네 개로 나눕니다.","Vary the RF voltages to split two bunches into four."),
    lang("남은 전자 28개를 모두 떼어 납 핵만 남깁니다.","Strip the last 28 electrons to leave bare lead nuclei."),
    lang("두 번치 열의 도착 시각을 어긋나게 해 간격을 좁힙니다.","Interleave two trains to reduce the spacing."),
    lang("자기장을 높여 운동량이 커져도 궤도를 유지합니다.","Increase the bending field to hold the orbit as momentum rises."),
    lang("충돌 매개변수 b가 작을수록 두 납 핵이 더 많이 겹칩니다.","A smaller impact parameter b gives more nuclear overlap."),
    [lang("L1 승인 뒤 한 HLT 경로에서 HF와 ZDC 신호를 비교합니다.","Test HF and ZDC signals on one HLT path after L1 accept."),
      lang("L1이 지정한 영역을 HLT가 더 자세히 검사합니다.","The HLT examines regions selected by L1."),
      lang("HLT1으로 선별하고 보정 뒤 HLT2에서 다시 재구성합니다.","HLT1 selects events for calibrated reconstruction in HLT2."),
      lang("연속 신호를 시간 단위로 묶어 처리합니다.","Group continuous signals in time frames.")][port],
    "",lang("빔은 P6에서 추출됩니다. 사건 처리와는 별개입니다.","Extraction at P6 is independent of event processing.")
  ];
  const reco=id==="reco";
  byId("pfResult").hidden=!reco||kalman;
  if(stage>=9)byId("result").hidden=true;
  byId("brief").textContent=summary[stage];
  byId("liveValue").textContent=stage<9?ions[stage].number:stage===9?leadReadout[ports[port][0]].number:stage===11?"P6 · TDE":"";
  if(id==="trigger")byId("ionView").setAttribute("aria-label",leadReadout[ports[port][0]].caption);
  if(!reco)return;
  const {sample:p}=diagramState;
  const title=kalman?lang("칼만 필터로 궤적 찾기","Kalman track finding"):p.tag+" · "+p.name+"  /  "+leadPF.layers[pfLayer][0];
  const note=kalman?lang("예측 오차와 측정 오차를 비교해 다음 히트의 가중치를 정합니다.","Prediction and measurement uncertainties set the hit weight."):
    [p.signals,leadPF.layers[1][1],p.link,p.estimate][pfLayer];
  byId("headline").textContent=title;
  byId("brief").textContent=note;
  byId("liveValue").textContent=kalman?lang("1차원 예시 · 실측 아님","1D example · simulated"):p.tag+" / "+p.symbol;
  byId("summary").textContent=kalman?lang("세 히트에서 시작한 후보를 다음 층으로 전파합니다. 여기서는 위치 한 성분만 갱신합니다. 실제 CMS는 자기장과 물질 효과를 반영하고 여러 후보를 비교한 뒤 전체 궤적을 다시 맞춥니다.","Propagate a seed to the next layer. Only one position component is updated here. CMS accounts for the field and material, compares candidates and refits the track."):leadPF.intro;
  if(kalman){
    byId("ionView").setAttribute("aria-label",title+". "+note);
    byId("metric").textContent="K = P / (P + R)";
    byId("meaning").textContent=lang("P는 예측 위치의 분산, R은 측정 분산입니다. 수치와 선택 기준은 설명용입니다.","P is prediction variance and R is measurement variance. Values and cuts are illustrative.");
  }
}
function refreshSetting(){
  const v=Number(slider.value);
  diagramState=leadDiagrams.setting(ions[stage].id,v);
  if(controls[ions[stage].id]) controls[ions[stage].id][1]=v;
  const result=byId("result");
  const output=byId("adjust").querySelector("output");
  result.hidden=stage===3||stage===4||stage===7;
  if(stage===0){
    const {q}=diagramState;
    output.textContent="+"+q+" e";
    result.textContent=(82-q)+lang("개 전자가 남습니다. "," electrons remain. ")+(q===29?lang("Linac3 입사에 쓰는 상태입니다.","Selected for Linac3."):lang("비교용 전하 상태입니다. 후속 단계는 Pb²⁹⁺ 기준입니다.","For comparison. Later stages assume Pb²⁹⁺."));
    return;
  }
  if(stage===1){
    const {phase,gain}=diagramState;
    output.textContent=phase.toFixed(0)+"°";
    result.textContent=lang("한 틈의 에너지 이득","Single-gap energy gain")+" ΔK / (qV) = "+gain.toFixed(2)+lang(" · 출구 사양은 고정입니다."," · Nominal exit energy is shown separately.");
    return;
  }
  if(stage===2||stage===5){
    const {initial,final,q}=diagramState;
    output.textContent="+"+q+" e";
    result.textContent=lang("같은 운동량에서의 자기 강성 비 ","At fixed momentum, rigidity ratio ")+"Bρ₂ / Bρ₁ = "+(initial/q).toFixed(3)+(q!==final?lang(" · 비교용 전하 상태"," · comparison state"):"");
    return;
  }
  if(stage===6){
    const {delay}=diagramState;
    output.textContent=delay.toFixed(1)+" ns";
    result.textContent=lang("정렬 후 이웃 간격 ","Final neighbour gaps ")+delay.toFixed(1)+" / "+(100-delay).toFixed(1)+" ns"+(delay<50?lang(" · 불완전 정렬 예시"," · imperfect interleaving"):"");
    return;
  }
  if(stage===8){
    const {area}=diagramState;
    result.textContent=lang("균일한 두 원의 겹침 면적 ","Overlap of two uniform discs ")+area.toFixed(1)+"%"+lang(" · 대비색 점은 겹친 영역의 핵자입니다. 중심도나 실제 참여 핵자 수가 아닙니다."," · Contrasting dots lie in the overlap. This is neither centrality nor a participant count.");
  }
  output.textContent=stage===7?diagramState.proton.toFixed(2)+" TeV/c":stage===8?diagramState.b.toFixed(2):v+"%";
}
slider.oninput=updateValue;
byId("overview").onclick=()=>{
  leadMap.resetZoom();
  inspect.close();
  overview=!overview;
  focusMap();
};
for(const target of ["more","detailTab"]){
  byId(target).onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(target==="detailTab"&&detail)byId("details").scrollIntoView();
    else followDetails=true;
  };
}
byId("nextStage").onclick=()=>{
  if(stage<journey.length-1)byId("ionSteps").scrollIntoView();
};
function playback(){
  motion.pause(paused);
  freeze.textContent=paused?lang("재생","Play"):tr("일시정지");
}
function setLeadPaused(value){
  paused=value;
  previous=undefined;
  playback();
  schedule();
}
freeze.onclick=()=>filling?byId("slotPlay").click():setLeadPaused(!paused);
reduced.addEventListener("change",()=>{if(reduced.matches) paused=true;playback();schedule();});
window.addEventListener("hashchange",select);

const frac=x=>x-Math.floor(x);
function orbit(c,x,y,a,b,color,width=1) {
  c.beginPath(); c.ellipse(x,y,a,b,0,0,tau); c.strokeStyle=color; c.lineWidth=width; c.stroke();
}
// Use one clock per octant. Both beams reach the same IP at the same instant.
function bunchPosition(u,dir){
  const sector=frac(u/8)*8;
  const i=Math.floor(sector);
  const a=siteProgress(i+1), b=i===7?1:siteProgress(i+2);
  const f=sector-i;
  return atLoop(lhcRoute,mix(a,b,f),dir*3*([0,1,4,7].includes(i)&&f<.1?f*10:[0,1,4,7].includes((i+1)%8)&&f>.9?(1-f)*10:1));
}
const offsets=[0,.11,.22,.33];
function drawRepresentativeIons(c,t){
  for(const [i,beam] of injectionSites.entries()){
    for(const off of offsets){
      for(let j=0;j<8;j++) disc(c,...bunchPosition(j+beam.direction*(t/4-off),beam.direction),2.6,beam.color);
      if(stage>=8)continue;
      // Convert the physical injection point to the same octant clock as the circulating train.
      const k=beam.id-1;
      const span=i?1-siteProgress(8):siteProgress(2)-siteProgress(1);
      const entry=(beam.progress-siteProgress(beam.id))/span;
      const timeToEntry=8*frac((4*(i+off+beam.direction*entry)-t)/8);
      if(timeToEntry<2.4){
        const path=transferRoutes[i];
        const endSpeed=span*lhcRoute.length/(4*path.length);
        const approach=Math.min(.4,.75/endSpeed);
        const speed=(1-endSpeed*approach/2)/(2.4-approach/2);
        const progress=timeToEntry<approach
          ? 1-timeToEntry*(endSpeed+(speed-endSpeed)*timeToEntry/(2*approach))
          : (2.4-timeToEntry)*speed;
        const [x,y]=path.at(progress);
        const end=path.at(1);
        const slot=bunchPosition(k+entry,beam.direction);
        disc(c,x+(slot[0]-end[0])*progress,y+(slot[1]-end[1])*progress,2.4,beam.color);
      } else if(timeToEntry<5.4){
        disc(c,...atLoop(spsRoute,beam.spsExit-(timeToEntry-2.4)/3),2.2,beam.color);
      }
    }
  }
  if(stage<8)return;
  for(const [,id] of ports) {
    const a=Math.min(...offsets.map(o=>frac(t/4-o)));
    if(a<.045)orbit(c,...project(lhcSites[id-1].position),3+a*175,3+a*175,ink.white);
  }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
function render(now){
  if(!ink.cyan)refreshInk();
  scheduled=false;
  const dt=previous===undefined?0:Math.min((now-previous)/1000,.1);
  previous=now;
  if(!paused)elapsed+=dt;
  else previous=undefined;
  if(filling&&stage<ions.length){
    filling.advance(dt);
    filling.display(ports[port][1]);
  }
  const t=elapsed-sceneStart;
  leadMap.draw(stage<ions.length?t:elapsed,now);
  if(flow)syncFlow(t);
  leadDiagrams.draw(journey[stage].id,t,diagramState,ports[port][1]);
  if(!paused)schedule();
}
window.addEventListener("resize",()=>{markSelection(true);schedule();});
// Keep hit geometry in drawing units. Each frame supplies its own transform,
// including camera motion, high-DPI scale and letterboxing.
const inspect=(()=>{
  const card=byId("callout"), parts=byId("parts"), sources=byId("sources");
  const menu=byId("mainMenu"), explore=byId("explore"), info=byId("info");
  const canvases=[byId("ionView"),byId("ionMap")];
  const frames=new Map();
  let target, pinned=false, current;
  function begin(c){
    current={canvas:c.canvas,list:[]};
    frames.set(c.canvas,current);
  }
  function region(c,path,title,body,action){
    current.list.push({path,title,body,action,index:current.list.length,transform:c.getTransform(),canvas:c.canvas});
  }
  function box(c,x,y,w,h,...data){
    const path=new Path2D();
    path.rect(x,y,w,h);
    region(c,path,...data);
  }
  function circle(c,x,y,r,...data){
    const path=new Path2D();
    path.arc(x,y,r,0,tau);
    region(c,path,...data);
  }
  function finish(c){
    if(!target)return;
    const item=target.canvas===c.canvas&&current.list[target.index];
    c.save();
    c.resetTransform();
    const mask=new Path2D();
    mask.rect(0,0,c.canvas.width,c.canvas.height);
    const shape=new Path2D();
    if(item){
      shape.addPath(item.path,item.transform);
      mask.addPath(shape);
    }
    c.fillStyle=ink.surface;
    c.globalAlpha=.60;
    c.fill(mask,"evenodd");
    c.globalAlpha=1;
    c.lineWidth=1.8*c.canvas.width/c.canvas.clientWidth;
    c.strokeStyle=ink.cyan;
    c.stroke(shape);
    c.restore();
  }
  function find(e){
    const el=e.currentTarget, r=el.getBoundingClientRect(), c=el.getContext("2d");
    const x=(e.clientX-r.left)*el.width/r.width, y=(e.clientY-r.top)*el.height/r.height;
    c.save();
    const hit=frames.get(el)?.list.findLast(part=>{
      c.setTransform(part.transform);
      return c.isPointInPath(part.path,x,y,"evenodd");
    });
    c.restore();
    return hit;
  }
  function place(el,x,y){
    const w=el.offsetWidth,h=el.offsetHeight;
    const right=x+22+w<innerWidth-12;
    const left=x-w-22>12;
    const px=right?x+22:left?x-w-22:x-w/2;
    const py=right||left?y-40:y+h+26<innerHeight?y+16:y-h-16;
    el.style.left=clamp(px,12,innerWidth-w-12)+"px";
    el.style.top=clamp(py,12,innerHeight-h-12)+"px";
    motion.enter(el);
  }
  function dismiss(){
    target=null;
    pinned=false;
    card.hidden=true;
    schedule();
  }
  function close(){
    dismiss();
    parts.hidden=sources.hidden=true;
    menu.classList.remove("open");
    for(const el of [explore,info,byId("menu")])el.setAttribute("aria-expanded","false");
  }
  function show(item,x,y,lock){
    if(!item){dismiss();return;}
    if(target?.canvas===item.canvas&&target?.index===item.index&&pinned===lock)return;
    target=item;
    pinned=lock;
    card.hidden=false;
    card.toggleAttribute("data-pin",lock);
    card.querySelector("strong").textContent=item.title;
    card.querySelector("p").textContent=item.body;
    card.querySelector("small").textContent=lock?lang("고정됨 · 바깥을 누르거나 Esc로 닫기","Pinned · Click outside or Esc to close"):
      item.action?item.canvas===canvases[0]?lang("눌러서 이 단계 반복","Click to replay this step"):lang("누르면 위치 확대 · 원리 보기","Zoom in and show the animation"):lang("클릭해 고정 · Esc로 닫기","Click to pin · Esc to dismiss");
    place(card,x,y);
    schedule();
  }
  for(const el of canvases){
    el.onpointermove=e=>{
      if(e.pointerType==="touch"||pinned||!parts.hidden||!sources.hidden||menu.classList.contains("open"))return;
      const hit=find(e);
      el.style.cursor=hit?"pointer":"default";
      if(hit)show(hit,e.clientX,e.clientY,false);
      else if(target)dismiss();
    };
    el.onpointerleave=()=>{if(!pinned&&target)dismiss();};
    el.onclick=e=>{
      const hit=find(e);
      close();
      if(hit?.action)hit.action(e);
      else if(hit)show(hit,e.clientX,e.clientY,true);
    };
  }
  const closeText=lang("닫기","Close");
  for(const b of [byId("closeInfo"),card.querySelector("button")]){
    b.setAttribute("aria-label",closeText);
    b.onclick=close;
  }
  byId("allRefs").textContent=lang("참고문헌","References")+" · PbPb ↗";
  explore.textContent=lang("요소별 해설","Explore components")+" ↗";
  explore.onclick=()=>{
    const open=parts.hidden;
    close();
    if(!open)return;
    parts.replaceChildren();
    const seen=new Set();
    for(const item of frames.get(canvases[0])?.list||[]){
      if(seen.has(item.title))continue;
      seen.add(item.title);
      const b=document.createElement("button");
      b.textContent=item.title;
      b.onclick=()=>{
        const box=canvases[0].getBoundingClientRect();
        close();
        explore.focus({preventScroll:true});
        show(item,box.right-10,box.top+box.height/2,true);
      };
      parts.append(b);
    }
    parts.hidden=false;
    explore.setAttribute("aria-expanded","true");
    parts.firstChild?.focus({preventScroll:true});
  };
  canvases[0].onkeydown=e=>{if(e.key==="Enter")explore.click();};
  info.title=lang("도해의 가정과 참고문헌","Diagram assumptions and references");
  info.setAttribute("aria-label",info.title);
  info.onclick=()=>{
    const open=sources.hidden;
    close();
    if(!open)return;
    const r=info.getBoundingClientRect();
    sources.hidden=false;
    sources.scrollTop=0;
    info.setAttribute("aria-expanded","true");
    place(sources,r.left,r.top);
    byId("closeInfo").focus({preventScroll:true});
  };
  byId("menu").onclick=()=>{
    const open=!menu.classList.contains("open");
    close();
    menu.classList.toggle("open",open);
    byId("menu").setAttribute("aria-expanded",String(open));
  };
  document.addEventListener("click",e=>{
    if(!e.target.closest("#info,#sources,#callout,#explore,#parts,#menu,#ionView,#ionMap"))close();
  },true);
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape")return;
    if(!sources.hidden)info.focus({preventScroll:true});
    if(!parts.hidden)explore.focus({preventScroll:true});
    close();
  });
  window.addEventListener("resize",close);
  window.addEventListener("scroll",()=>{if(target&&!pinned)dismiss();});
  return {begin,box,circle,region,finish,close};
})();

for(const [id,d] of [["zoomIn",1],["zoomOut",-1]]){
  const b=byId(id);
  b.setAttribute("aria-label",d>0?lang("지도 확대","Zoom in"):lang("지도 축소","Zoom out"));
  b.onclick=()=>{leadMap.zoomBy(d);schedule();};
}
for(const event of ["palettechange","load"])window.addEventListener(event,()=>{markSelection(true);schedule();});
document.fonts.ready.then(schedule);
select();
playback();
schedule();
