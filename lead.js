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
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
let scheduled=false;
let paused=reduced.matches, elapsed=0, previous, stage, port=0, detail=false, overview=true;
let view=overviewCamera, goal=view, origin=view, move=1;
const steps=ions.map((item,i)=>{
  const b=document.createElement("button");
  b.innerHTML='<span>0'+(i+1)+'</span>'+item.name;
  b.onclick=()=>go(i,detail);
  byId("ionSteps").append(b);
  return b;
});
const buttons=ports.map(([name,ip],i)=>{
  const b=document.createElement("button");
  b.innerHTML=name+" <small>IP"+ip+"</small>";
  b.onclick=()=>go(8,detail,i);
  byId("ports").append(b);
  return b;
});
function link(i,d,p=port){
  return "#"+ions[i].id+(i===8?"-"+ports[p][0].toLowerCase():"")+(d?"-details":"");
}
function go(i,d,p=port) {
  const dest=link(i,d,p);
  if(location.hash===dest) select();
  else location.hash=dest;
}
function focusMap(){
  origin=view;
  goal=overview?overviewCamera:stage===8?collisionCamera({ip:ports[port][1]}):stage===7?phaseCameras.injection:stage===6?phaseCameras.sps:stage>=4?phaseCameras.ps:meyrinCamera;
  move=0;
  byId("overview").setAttribute("aria-pressed",String(overview));
}
function select(){
  const [id,which]=location.hash.slice(1).split("-");
  const index=ions.findIndex(s=>s.id===id);
  overview=index<0;
  stage=overview?8:index;
  detail=location.hash.endsWith("-details");
  port=Math.max(0,ports.findIndex(p=>p[0].toLowerCase()===which));
  const s=ions[stage];
  const [name,ip,info]=ports[port];
  document.title="LHC Explorer · PbPb · "+s.name;
  steps.forEach((b,i)=>b.setAttribute("aria-pressed",String(!overview&&stage===i)));
  buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(port===i)));
  byId("ports").hidden=overview||stage!==8;
  document.querySelector(".ion-layout").classList.toggle("ion-detail",detail);
  byId("details").hidden=!detail;
  byId("overview").hidden=detail;
  byId("simTab").href=link(stage,false);
  byId("detailTab").href=link(stage,true);
  byId(detail?"simTab":"detailTab").removeAttribute("aria-current");
  byId(detail?"detailTab":"simTab").setAttribute("aria-current","page");
  byId("more").href=link(stage,!detail);
  byId("more").textContent=(detail?tr("빔 시뮬레이션"):tr("단계 상세 보기"))+" →";
  byId("diagramTitle").textContent=stage===8?"IP"+ip+" · "+name:s.name+"　/　"+s.beam;
  byId("charge").textContent="0"+(stage+1)+" / 09　 "+s.beam;
  byId("headline").textContent=s.title;
  byId("summary").textContent=s.intro;
  byId("metric").textContent=s.number;
  byId("meaning").textContent=s.key;
  byId("caption").textContent=s.caption+(stage===8?" "+info:"");
  byId("ionView").setAttribute("aria-label",s.caption);
  byId("mapNote").textContent=lang("북쪽이 위입니다. Meyrin의 Linac3·LEIR·PS는 한 지점으로 묶었습니다. 점은 대표 번치입니다. 주입과 충돌은 실제로 서로 다른 시간에 일어납니다.","North up. Linac3, LEIR and PS share a Meyrin marker. Dots represent bunches. Injection and collisions occur at different times in a real fill.");
  byId("legend").textContent=lang("개념도 · 시간, 크기, 입자 수는 축약했습니다. 2023년 주입 예와 2024년 충돌 조건을 함께 보여줍니다.","Schematic timing, sizes and populations. A 2023 injection example alongside 2024 collision conditions.");
  if(filling) {
    byId("mapNote").textContent=lang("색 띠는 실제 슬롯에 배치한 번치 열입니다. 주입과 램프 도식은 별도 운전 단계입니다.","Bands represent filled slots. The injection and ramp diagrams show separate phases.");
    byId("legend").textContent=lang("LPC 2023 후보 · 50 ns · 시간과 점 크기는 시각화용","2023 LPC candidate · 50 ns · slowed time and enlarged dots");
  }
  const related=byId("related");
  related.hidden=stage!==8;
  related.href=preferenceLink("principles.html#"+name.toLowerCase());
  related.textContent=name+lang(" 검출기 구조 · pp 사건 예시 ↗"," detector · pp event examples ↗");
  byId("source").href=sources[s.ref];
  byId("source").textContent=(s.ref===1?"Waagaard et al. · Fig. 2":"CERN · "+s.name)+" ↗";
  byId("detailTitle").textContent=s.title;
  byId("notes").replaceChildren();
  const topics=[
    ["ECR","p / q","RFQ"],["ΔK","Drift tube","RF"],[lang("전하 분포","Charge states"),"Bρ",lang("산란","Scattering")],
    ["2.5 m",lang("에미턴스","Emittance"),"RF"],["RF bucket","h → 2h",lang("교차율","Crossing rate")],
    [lang("전자 손실","Electron loss"),"Bρ",lang("빔 손실","Beam loss")],
    ["Δf",lang("재포획","Recapture"),"50 ns"],["Z / A","β*","BFPP"],
    ["QGP",lang("CMS 중심도","CMS centrality"),"b / R"]
  ];
  s.notes.forEach((n,i)=>byId("notes").insertAdjacentHTML("beforeend","<article><h3>"+topics[stage][i]+"</h3><p>"+n+"</p></article>"));
  byId("nextStage").href=stage===8?preferenceLink("index.html"):link(stage+1,detail);
  byId("nextStage").textContent=(stage===8?lang("가속기 선택","Choose accelerator"):ions[stage+1].name)+" →";
  const control=controls[s.id];
  byId("adjust").hidden=!control;
  if(control) {
    byId("adjust").querySelector("span").textContent=control[0];
    slider.min=stage===7?7:0;
    slider.step=stage===0?50:stage===2?4:1;
    slider.value=control[1];
  }
  updatePreferenceLinks();
  focusMap();
  updateValue();
}
function updateValue(){
  if(paused)schedule();
  const v=Number(slider.value);
  if(controls[ions[stage].id]) controls[ions[stage].id][1]=v;
  const result=byId("result");
  const output=byId("adjust").querySelector("output");
  result.hidden=stage===3||stage===4||stage===7;
  if(stage===0){
    const q=28+Math.round(v/50);
    output.textContent="+"+q+" e";
    result.textContent=(82-q)+lang("개 전자가 남습니다. "," electrons remain. ")+(q===29?lang("Linac3 입사에 쓰는 상태입니다.","Selected for Linac3."):lang("비교용 전하 상태입니다. 후속 단계는 Pb²⁹⁺ 기준입니다.","For comparison. Later stages assume Pb²⁹⁺."));
    return;
  }
  if(stage===1){
    const phase=(v-50)*1.8;
    output.textContent=phase.toFixed(0)+"°";
    result.textContent=lang("한 틈의 에너지 이득","Single-gap energy gain")+" ΔK / (qV) = "+Math.cos(phase*Math.PI/180).toFixed(2)+lang(" · 출구 사양은 고정입니다."," · Nominal exit energy is shown separately.");
    return;
  }
  if(stage===2||stage===5){
    const initial=stage===2?29:54, final=stage===2?54:82;
    const q=initial+Math.round((final-initial)*v/100);
    output.textContent="+"+q+" e";
    result.textContent=lang("같은 운동량에서의 자기 강성 비 ","At fixed momentum, rigidity ratio ")+"Bρ₂ / Bρ₁ = "+(initial/q).toFixed(3)+(q!==final?lang(" · 비교용 전하 상태"," · comparison state"):"");
    return;
  }
  if(stage===6){
    const delay=v/2;
    output.textContent=delay.toFixed(1)+" ns";
    result.textContent=lang("정렬 후 이웃 간격 ","Final neighbour gaps ")+delay.toFixed(1)+" / "+(100-delay).toFixed(1)+" ns"+(delay<50?lang(" · 불완전 정렬 예시"," · imperfect interleaving"):"");
    return;
  }
  if(stage===8){
    const r=Math.min(1,v*.012);
    const area=200*(Math.acos(r)-r*Math.sqrt(1-r*r))/Math.PI;
    result.textContent=lang("균일한 두 원의 겹침 면적 ","Overlap of two uniform discs ")+area.toFixed(1)+"%"+lang(" · 흰 점은 겹친 영역의 핵자입니다. 중심도나 실제 참여 핵자 수가 아닙니다."," · White dots lie in the overlap. This is neither centrality nor a participant count.");
  }
  byId("adjust").querySelector("output").textContent=stage===7?(6.8*v/100).toFixed(2)+" TeV/c":stage===8?(v*.024).toFixed(2):v+"%";
}
slider.oninput=updateValue;
byId("overview").onclick=()=>{location.hash="all";};
function playback(){
  freeze.textContent=paused?lang("재생","Play"):tr("일시정지");
}
function setLeadPaused(value){
  paused=value;
  previous=undefined;
  playback();
  schedule();
}
freeze.onclick=()=>setLeadPaused(!paused);
reduced.addEventListener("change",()=>{if(reduced.matches) paused=true;playback();schedule();});
window.addEventListener("hashchange",select);

const frac=x=>x-Math.floor(x);
const center=(c,text,x,y,color=ink.white,size=15)=>label(c,text,x,y,{align:"center",color,size});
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
function ringMap(t,dt){
  const surface=drawing(byId("ionMap"),490,456);
  if(!surface)return;
  const {context:c,cssScale,visibleWidth,visibleHeight}=surface;
  move=paused||reduced.matches?1:Math.min(1,move+dt/.32);
  const f=1-(1-move)**3;
  view={zoom:mix(origin.zoom,goal.zoom,f),center:origin.center.map((v,i)=>mix(v,goal.center[i],f))};
  const z=view.zoom;
  c.save();c.translate(245,228);c.scale(z,z);c.translate(-view.center[0],-view.center[1]);
  const size=clamp(11/cssScale,11,17);
  drawMapBase(c,ions[stage].id==="ip"?"collision":stage===7?"injection":"",true,true,size/z,z,ports[port][1]);
  if(filling) filling.map(c);
  else drawRepresentativeIons(c,t);
  c.restore();drawMapKey(c,size,visibleWidth,visibleHeight,z);
}
function drawRepresentativeIons(c,t){
  for(const [i,beam] of injectionSites.entries()){
    for(const off of offsets){
      for(let j=0;j<8;j++) disc(c,...bunchPosition(j+beam.direction*(t/4-off),beam.direction),2.6,beam.color);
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
  for(const [,id] of ports) {
    const a=Math.min(...offsets.map(o=>frac(t/4-o)));
    if(a<.045)orbit(c,...project(lhcSites[id-1].position),3+a*175,3+a*175,ink.white);
  }
}
function diagram(t){
  const c=drawing(byId("ionView"),440,288).context;
  const v=Number(slider.value)/100, f=frac(t/4);
  const {cyan,amber,ion,line,muted,field,white}=ink;
  const text=(s,x,y,color,size)=>center(c,s,x,y,color,size);
  const rail=(x,y,x2,y2,color=line,w=1)=>traced(c,[[x,y],[x2,y2]],color,w);
  const dots=(x,y,color)=>particle(c,x,y,4,color);
  if(stage===0){
    const selected=Math.round(v*2)-1;
    text("Pb + O₂",94,42);text("ECR",210,42);text("q = "+(29+selected)+" e",371,42,cyan);
    orbit(c,140,144,100,72,line,2);
    for(let i=0;i<7;i++)orbit(c,77+i*21,144,12,81,field+"88");
    for(let i=0;i<30;i++){
      const a=i*2.4+t*(i%2?2:.4);
      disc(c,140+Math.cos(a)*(20+i*2),144+Math.sin(a)*(10+i*1.6),i%2?2:4,i%2?amber:ion);
    }
    for(const d of [-1,0,1]){
      const path=curve([[230,144],[305,144],[320,144+d*53],[410,144+d*62]]);
      drawRoute(c,path,d!==selected?line:cyan);
      dots(...path.at(frac(t*.65+d*.2)),d!==selected?muted:cyan);
    }
    rail(385,55,385,130+selected*57,white,3); rail(385,158+selected*57,385,232,white,3);
    text("e⁻",100,250,amber);text("Pbᑫ⁺",173,250,ion);
  } else if(stage===1){
    text("RFQ",78,46);text("Linac3",286,46);
    for(let i=0;i<6;i++){
      const x=155+16*i+4*i*i;
      for(const d of [-1,1])rail(x,144+29*d,x+11+i*7,144+29*d,field,19);
    }
    for(const d of [-1,1])traced(c,Array.from({length:114},(_,i)=>[20+i,144+d*(38-i*.16+4*Math.sin(i*.3))]),line,5);
    for(let i=0;i<48;i++){
      const u=frac(t*.42+Math.floor(i/6)/8);
      const x=16+401*(.5*u+.5*u*u);
      disc(c,x+(i%6-3)*(1+4*Math.max(0,1-u*3)),144+Math.sin(i*12.3)*(3+19*Math.max(0,1-u*3)),2.7,cyan);
    }
    rail(85,222,355,222,line,1);
    rail(85,222,85+270*Math.sin(Math.PI*v),222,cyan,5);
    text("ΔK / qV",220,249);
  } else if(stage===2||stage===5){
    const first=stage===2;
    const lost=Math.round(v*(first?25:28));
    const q=(first?29:54)+lost;
    text(first?"Pb²⁹⁺":"Pb⁵⁴⁺",92,49,ion,20);text("Pb · +"+q+"e",341,49,cyan,20);
    c.setLineDash([4,4]);rail(220,39,220,237,line,7);c.setLineDash([]);
    rail(17,144,415,144);
    for(let i=0;i<4;i++){
      const u=frac(t*.28-i*.16);
      const x=18+404*u;
      dots(x,144,x<220?ion:cyan);
      if(u>.5&&u<.79)for(let j=0;j<Math.ceil(lost/5);j++){
        const r=(u-.5)*380;
        disc(c,220+r*Math.cos(j*1.3),144+r*Math.sin(j*1.3),2.5,amber);
      }
    }
    text("−"+lost+" e⁻",220,260,amber,18);
  } else if(stage===3){
    const n=Math.min(7,1+Math.floor(f*10));
    text("Linac3   →   LEIR   →   PS",220,32);
    orbit(c,220,144,147,76,line,2);
    rail(138,220,302,220,amber,6);
    for(let i=0;i<12;i++) disc(c,302-frac(t*1.3+i/12)*164,220,2,ink.surface);
    for(let i=0;i<n*10;i++){
      const a=t*3+mix(i*2.4,(i%2)*Math.PI+.02*(i%10),clamp((f-.7)*5,0,1));
      const spread=23*Math.sin(i*4)*(1-v*clamp((f*10-Math.floor(i/10))*.65,0,1));
      disc(c,220+(147+spread)*Math.cos(a),144+(76+spread)*Math.sin(a),2.8,cyan);
    }
    text(n+" / 7",220,144,white,22);text("e⁻   ←   2.5 m",220,261,amber);
  } else if(stage===4){
    const a=clamp((f-.2)*2,0,1);
    text("2   →   4",220,46,white,22);
    rail(30,208,410,208);
    for(let i=0;i<2;i++){
      const xs=[133+174*i-43.5*a,133+174*i+43.5*a];
      traced(c,Array.from({length:175},(_,j)=>{
        const x=46+i*174+j;
        return [x,208-xs.reduce((sum,m)=>sum+62*Math.exp(-((x-m)**2)/340),0)];
      }),i?amber:cyan,3);
    }
    text(a===1?"100 ns":lang("번치 분할","RF split"),220,245);
  } else if(stage===6){
    const a=clamp((f-.1)*1.55,0,1);
    text("4 + 4   →   8",220,39);
    for(const d of [-1,1]){
      const y=148+d*(52*(1-a)+5*a*(1-v));
      rail(28,y,412,y);
      for(let j=0;j<4;j++)dots(75+83*j+d*20.75*a*v+21,y,d===1?amber:cyan);
    }
    text(a===1?(50*v).toFixed(1)+" ns":"100 ns",220,250);
  } else if(stage===7){
    text("Bρ = p / q",220,37,white,21);
    if(filling){
      const {length,groups,pitch}=filling.beams[0].injections[0];
      for(const [i,d] of [1,-1].entries()){
        const r=i?58:70, color=i?amber:cyan;
        orbit(c,110,149,r,r,color,1);
        rail(18,149-r*d,110,149-r*d,color);
        for(let j=0;j<groups;j++)for(let k=0;k<length;k++){
          const u=frac(t/10-i*.5-(j*pitch+k*filling.stride)/340)*340;
          if(u<32) disc(c,18+92*u/32,149-r*d,2,color);
          else if(u<192){
            const angle=d*((u-32)*tau/160-Math.PI/2);
            disc(c,110+r*Math.cos(angle),149+r*Math.sin(angle),1.9,color);
          }
        }
      }
      text("7 × 8",110,149);
    } else {
    for(const [j,r] of [70,58].entries()){
      orbit(c,110,149,r,r,j?amber:cyan,2);
      const a=t*(j?-1:1)*1.7;
      for(let i=0;i<4;i++) dots(110+r*Math.cos(a+i*.16),149+r*Math.sin(a+i*.16),j?amber:cyan);
    }
    for(const [i,d] of [1,-1].entries()){
      const r=i?58:70;
      const y=149-r*d;
      const a=t*1.7*d;
      rail(18,y,110,y,i?amber:cyan);
      for(let j=0;j<4;j++){
        const before=frac((d*(-d*Math.PI/2-a-j*.16))/tau)*tau;
        if(before<92/r) dots(110-before*r,y,i?amber:cyan);
      }
    }
    }
    text("TI2 / TI8",110,250);
    text("pₚ × 82 / 208",305,105,muted);
    text((v*6.8*82/208).toFixed(2)+" TeV/c",305,145,cyan,23);
    text(lang("핵자당 운동량","per nucleon"),305,182);
  } else {
    text("IP"+ports[port][1]+"  ·  "+ports[port][0],220,20);
    rail(14,70,426,70);
    if(filling){
      const crossing=filling.crossing(ports[port][1]);
      for(const {bunch,local} of crossing.nearby) dots(220+local*201,70,bunch.beam.color);
      if(crossing.flash) orbit(c,220,70,5+20*(1-crossing.flash),5+20*(1-crossing.flash),white,2);
    } else {
      for(const d of [-1,1])for(const o of offsets){
        const x=220+d*460*(frac(f-o+.5)-.5);
        dots(x,70,d===1?cyan:amber);
      }
      const age=Math.min(...offsets.map(o=>frac(f-o)));
      if(age<.06)orbit(c,220,70,5+age*430,5+age*430,white,2);
    }
    const b=v*2.4, R=57;
    for(const d of [-1,1]){
      const x=220+d*R*b/2;
      orbit(c,x,195,R,R,d===1?amber:cyan);
      for(let i=0;i<208;i++){
        const a=i*2.4,r=R*Math.sqrt((i+.5)/208);
        const dx=r*Math.cos(a),dy=r*Math.sin(a);
        const overlap=Math.hypot(dx+d*R*b,dy)<R;
        disc(c,x+dx,195+dy,overlap?2:1.6,overlap?white:d===1?amber:cyan);
      }
    }
    text(b>=2?"UPC":lang("핵의 겹침","Overlap"),220,273);
  }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
function render(now){
  scheduled=false;
  const dt=previous===undefined?0:Math.min((now-previous)/1000,.1);
  previous=now;
  if(!paused)elapsed+=dt;
  else previous=undefined;
  if(filling){
    filling.advance(dt);
    filling.display(ports[port][1]);
  }
  if(!detail)ringMap(elapsed,dt);
  diagram(elapsed);
  if(!paused)schedule();
}
window.addEventListener("resize",schedule);
select();
playback();
schedule();
