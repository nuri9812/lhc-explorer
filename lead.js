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
let followDetails=false, branch="ip", branchStart=0;
const branchButtons=Array.from(byId("afterIP").children);
const signals=Array.from(byId("triggerInputs").querySelectorAll("input"));
const reason=byId("dumpReason");
const branchLabels={
  ip:lang("핵 충돌","Collision"),
  trigger:lang("트리거·판독","Trigger & readout"),
  dump:lang("빔 덤프","Beam dump")
};
byId("journeyScope").textContent=lang("납 증기에서 시작해 핵자쌍당 5.36 TeV로 충돌하기까지.","From lead vapour to collisions at 5.36 TeV per nucleon pair.");
byId("toIP").textContent=lang("충돌·트리거·빔 덤프 ↓","Collision, triggers and beam dump ↓");
byId("afterIP").setAttribute("aria-label",lang("충돌과 두 갈래의 과정","Collision and two independent processes"));
for(const b of branchButtons){
  b.textContent=branchLabels[b.dataset.view];
  b.onclick=()=>go(8,detail,port,b.dataset.view);
}
byId("exampleName").textContent=lang("CMS · 2023 PbPb 최소 편향 조건","CMS · 2023 PbPb minimum-bias example");
byId("reasonLabel").textContent=lang("덤프 요청","Dump request");
reason.options[0].textContent=lang("정상 운전 종료","End of fill");
reason.options[1].textContent=lang("보호 인터록","Protection interlock");
for(const input of signals)input.onchange=updateValue;
reason.onchange=()=>{
  if(!paused)branchStart=elapsed;
  updateValue();
};
jump.setAttribute("aria-label",lang("단계","Step"));
motion.bindRange(slider);
byId("previousIon").setAttribute("aria-label",lang("이전 단계","Previous step"));
byId("nextIon").setAttribute("aria-label",lang("다음 단계","Next step"));
byId("previousIon").onclick=()=>go(stage-1,detail);
byId("nextIon").onclick=()=>go(stage+1,detail);
jump.onchange=()=>go(jump.selectedIndex,detail);
const steps=ions.map((item,i)=>{
  const b=document.createElement("button");
  b.innerHTML='<u aria-hidden="true"></u><span>0'+(i+1)+'</span>'+item.name;
  jump.add(new Option("0"+(i+1)+" / 09   "+item.name,item.id));
  b.onclick=()=>go(i,detail);
  byId("ionSteps").append(b);
  return b;
});
const buttons=ports.map(([name,ip],i)=>{
  const b=document.createElement("button");
  b.innerHTML=name+" <small>IP"+ip+"</small>";
  b.onclick=()=>go(8,detail,i,branch);
  byId("ports").append(b);
  return b;
});
function link(i,d,p=port,view=branch){
  const route=i===8?view+"-"+ports[p][0].toLowerCase():ions[i].id;
  return "#"+route+(d?"-details":"");
}
function go(i,d,p=port,view="ip") {
  const dest=link(i,d,p,view);
  if(location.hash===dest) select();
  else location.hash=dest;
}
function markSelection(snap){
  motion.mark(byId("ionSteps"),steps[stage].querySelector("u"),true,snap);
  if(!byId("ports").hidden)motion.mark(byId("ports"),buttons[port],false,snap);
}
function focusMap(){
  const toggle=byId("overview");
  toggle.textContent=overview?lang("선택 위치 확대","Zoom to step"):lang("전체 지도","Full map");
  const map=leadMap.focus(stage,branch==="dump"?6:ports[port][1],overview);
  if(branch==="dump"){
    map.title=lang("P6 · 빔 추출","P6 · Extraction");
    map.note=lang("지도는 두 빔을 꺼내는 P6를 가리킵니다. 흡수체의 실제 위치나 추출선의 경로를 표시한 것은 아닙니다.",
      "The marker locates extraction at Point 6, not the routes of the two transfer lines or the positions of their absorbers.");
  }else if(branch==="trigger"){
    map.title=ports[port][0]+" · IP"+ports[port][1];
    map.note=lang("지도는 신호가 생긴 실험 위치를 가리킵니다. 데이터 처리 장비의 위치는 아닙니다.",
      "The map locates the experiment producing the signals, not the computers processing them.");
  }
  byId("location").textContent=map.title;
  byId("ionMap").setAttribute("aria-label",map.title+" · "+(stage===8?branchLabels[branch]:ions[stage].name));
  byId("mapNote").textContent=map.note;
  schedule();
}
function select(){
  const [id,which]=location.hash.slice(1).split("-");
  const index=ions.findIndex(s=>s.id===id);
  const oldStage=stage, oldPort=port, oldBranch=branch;
  branch=id==="trigger"||id==="dump"?id:"ip";
  const after=branch!=="ip";
  overview=id==="all";
  stage=overview||after?8:Math.max(0,index);
  detail=location.hash.endsWith("-details");
  if(stage===8)port=Math.max(0,ports.findIndex(p=>p[0].toLowerCase()===which));
  if(branch!==oldBranch||port!==oldPort)branchStart=elapsed;
  const [name,ip,info]=ports[port];
  const s=branch==="dump"?leadDump:branch==="trigger"?leadReadout[name]:ions[stage];
  byId("afterIP").hidden=stage!==8;
  for(const b of branchButtons)b.setAttribute("aria-pressed",String(b.dataset.view===branch));
  byId("triggerInputs").hidden=branch!=="trigger"||name!=="CMS";
  byId("dumpInputs").hidden=branch!=="dump";
  document.querySelector(".lead-controls").hidden=after;
  if(filling){
    byId("fill").hidden=after;
    document.querySelector(".visualization-note").hidden=after;
    freeze.hidden=!after;
  }
  document.title="LHC Explorer · PbPb · "+s.name;
  steps.forEach((b,i)=>{
    b.setAttribute("aria-pressed",String(stage===i));
    b.classList.toggle("visited",stage>i);
  });
  jump.selectedIndex=stage;
  byId("previousIon").disabled=stage===0;
  byId("nextIon").disabled=stage===8;
  buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(port===i)));
  byId("ports").hidden=stage!==8||branch==="dump";
  document.querySelector(".lead-scene").classList.toggle("expanded",detail);
  byId("details").hidden=!detail;
  byId("more").setAttribute("aria-expanded",String(detail));
  byId("simTab").href=link(stage,false);
  byId("detailTab").href=link(stage,true);
  byId(detail?"simTab":"detailTab").removeAttribute("aria-current");
  byId(detail?"detailTab":"simTab").setAttribute("aria-current","page");
  byId("more").href=link(stage,!detail);
  byId("more").textContent=(detail?tr("빔 시뮬레이션"):tr("단계 상세 보기"))+" →";
  byId("diagramTitle").textContent=stage===8&&!after?"IP"+ip+" · "+name:s.name;
  byId("charge").textContent=s.beam;
  byId("headline").textContent=s.title;
  byId("summary").textContent=s.intro;
  byId("metric").textContent=s.number;
  byId("meaning").textContent=s.key;
  byId("caption").textContent=s.caption+(stage===8&&!after?" "+info:"");
  byId("ionView").setAttribute("aria-label",s.caption);
  byId("legend").textContent=lang("개념도 · 시간, 크기, 입자 수는 축약했습니다. 2023년 주입 예와 2024년 충돌 조건을 함께 보여줍니다.","Schematic timing, sizes and populations. A 2023 injection example alongside 2024 collision conditions.");
  if(after){
    byId("legend").textContent=lang("원리 도해 · 검출기 데이터의 선별과 빔의 운전 종료는 별개입니다. 신호와 시간은 실측값이 아닙니다.",
      "Schematic. Event selection and beam extraction are independent. Signals and timing are illustrative.");
  }else if(filling){
    byId("legend").textContent=lang("LPC 2023 후보 · 50 ns · 시간과 점 크기는 시각화용","2023 LPC candidate · 50 ns · slowed time and enlarged dots");
  }
  const related=byId("related");
  related.hidden=stage!==8||branch==="dump";
  related.href=preferenceLink("principles.html#"+name.toLowerCase());
  related.textContent=name+lang(" 검출기 구조 · pp 사건 예시 ↗"," detector · pp event examples ↗");
  const refs=s.refs||[[s.ref===1?"Waagaard et al. · Fig. 2":"CERN · "+s.name,sources[s.ref]]];
  const evidence=byId("evidence");
  evidence.replaceChildren();
  evidence.hidden=refs.length===1;
  refs.forEach(([label,url],i)=>{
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
  byId("nextStage").href=stage===8?preferenceLink("index.html"):link(stage+1,detail);
  byId("nextStage").textContent=(stage===8?lang("가속기 선택","Choose accelerator"):ions[stage+1].name)+" →";
  const control=controls[s.id];
  byId("adjust").hidden=!control;
  if(control) {
    byId("adjust").querySelector("span").textContent=control[0];
    slider.min=stage===7?7:0;
    slider.step=stage===0?50:stage===2?4:1;
    if(stage!==oldStage)slider.value=control[1];
  }
  updatePreferenceLinks();
  updateValue();
  focusMap();
  markSelection(false);
  if(followDetails){
    (detail?byId("details"):document.querySelector(".lead-scene")).scrollIntoView({block:"nearest"});
    followDetails=false;
  }
  if(oldStage!==undefined&&(stage!==oldStage||port!==oldPort||branch!==oldBranch)){
    motion.enter(byId("ionView"));
    motion.enter(byId("headline"));
  }
}
let diagramState;
function updateValue(){
  if(branch==="trigger"){
    const inputs=signals.map(input=>input.checked);
    const match=inputs.every(Boolean);
    diagramState={inputs,match};
    if(!byId("triggerInputs").hidden){
      const result=byId("exampleResult");
      result.dataset.match=String(match);
      result.textContent=match?lang("이 조건 통과","Matches this condition"):lang("이 조건 불충족","Does not match this condition");
    }
  }else if(branch==="dump"){
    const protection=reason.value==="protect";
    diagramState={protection};
    byId("dumpResult").textContent=protection?
      lang("장치 이상 등으로 빔 허가가 해제되면 보호 시스템이 덤프를 요청합니다.","Loss of the beam permit requests a protective dump."):
      lang("운전팀이 이번 빔 운전을 마치기 위해 덤프를 요청합니다.","Operators request a dump to end this fill.");
  }else{
    refreshSetting();
    slider.setAttribute("aria-valuetext",byId("adjust").querySelector("output").textContent);
  }
  if(paused)schedule();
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
    result.textContent=lang("균일한 두 원의 겹침 면적 ","Overlap of two uniform discs ")+area.toFixed(1)+"%"+lang(" · 흰 점은 겹친 영역의 핵자입니다. 중심도나 실제 참여 핵자 수가 아닙니다."," · White dots lie in the overlap. This is neither centrality nor a participant count.");
  }
  output.textContent=stage===7?diagramState.proton.toFixed(2)+" TeV/c":stage===8?diagramState.b.toFixed(2):v+"%";
}
slider.oninput=updateValue;
byId("overview").onclick=()=>{
  overview=!overview;
  focusMap();
};
byId("more").onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  followDetails=true;
};
byId("nextStage").onclick=()=>{
  if(stage!==8)document.querySelector(".intro").scrollIntoView();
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
      if(stage===8)continue;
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
  if(stage!==8)return;
  for(const [,id] of ports) {
    const a=Math.min(...offsets.map(o=>frac(t/4-o)));
    if(a<.045)orbit(c,...project(lhcSites[id-1].position),3+a*175,3+a*175,ink.white);
  }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
function render(now){
  scheduled=false;
  const dt=previous===undefined?0:Math.min((now-previous)/1000,.1);
  previous=now;
  if(!paused)elapsed+=dt;
  else previous=undefined;
  if(filling&&branch==="ip"){
    filling.advance(dt);
    filling.display(ports[port][1]);
  }
  leadMap.draw(elapsed,now);
  if(branch==="ip")leadDiagrams.draw(ions[stage].id,elapsed,diagramState,ports[port][1]);
  else leadDiagrams.draw(branch,elapsed-branchStart,diagramState,ports[port][1]);
  if(!paused)schedule();
}
window.addEventListener("resize",()=>{markSelection(true);schedule();});
select();
playback();
schedule();
