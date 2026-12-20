"use strict";
const L=jpText;
const jp=jpLessons;
const steps=byId("jpSteps"),detectors=byId("detectors");
let stage,detail,full,positive=true,energy=3,offset=0,sample=0,ringType=0;
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
let paused=motion.matches,time=2.4,last,raf;
const frac=x=>x-Math.floor(x);
const link=(id,details=detail)=>"#"+id+(details?"-details":"");
const selected=()=>jpNear.includes(stage)?"monitor":stage;

function makeNav(container,ids,numbered){
  ids.forEach((id,i)=>{
    const b=document.createElement("button");
    if(numbered)b.innerHTML="<span>0"+(i+1)+"</span>";
    b.append(jp[id].name);
    b.onclick=()=>{ location.hash=link(id); };
    container.append(b);
  });
}
makeNav(steps,jpStages,true);
makeNav(detectors,["monitor",...jpNear],false);
function mark(group,index){
  [...group.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
}
function mode(){
  mark(byId("polarity"),positive?0:1);
  byId("mode").textContent=positive?L("정극성 · 뮤온 중성미자 우세","Forward · νμ enriched"):L("역극성 · 뮤온 반중성미자 우세","Reverse · ν̄μ enriched");
  request();
}
[...byId("polarity").children].forEach((b,i)=>b.onclick=()=>{positive=!i;mode();});
byId("fullMap").onclick=()=>{location.hash="overview";};
function toggle(stop){
  paused=stop;
  last=undefined;
  byId("play").textContent=paused?L("재생","Play"):tr("일시정지");
  request();
}
motion.addEventListener("change",()=>{if(motion.matches)toggle(true);});
byId("play").onclick=()=>toggle(!paused);
function control(){
  const box=byId("jpControl");
  box.replaceChildren();
  if(stage==="decay"||stage==="mumon"){
    const decay=stage==="decay";
    box.innerHTML='<label>'+(decay?"Eπ":"Δx")+'<input type="range"><span></span></label><output></output>';
    const input=box.querySelector("input");
    Object.assign(input,decay?{min:.5,max:8,step:.1,value:energy}:{min:-50,max:50,step:5,value:offset});
    input.oninput=()=>{
      if(decay)energy=Number(input.value);else offset=Number(input.value);
      box.querySelector("span").textContent=decay?energy.toFixed(1)+" GeV":offset+" cm";
      const lambda=meanFlight();
      box.querySelector("output").textContent=decay?"λ ≈ "+lambda.toFixed(1)+" m　P ≈ "+(100*(1-Math.exp(-94/lambda))).toFixed(1)+"%":L("중심에서 ","From centre · ")+(offset/25).toFixed(1)+L(" 칸"," pitches");
      request();
    };
    input.oninput();
  } else if(stage==="submet"||stage==="sk"){
    const sub=stage==="submet";
    const names=sub?[L("가상 χ","Simulated χ"),L("우연 일치","Accidental"),"Afterpulse"]:["μ","e"];
    names.forEach((name,i)=>{
      const b=document.createElement("button");
      b.className="map-toggle";b.textContent=name;
      b.onclick=()=>{if(sub)sample=i;else ringType=i;mark(box,i);request();};
      box.append(b);
    });
    mark(box,sub?sample:ringType);
  }
}
const focusAreas={
  linac:[176,124,1.65],rcs:[224,119,1.8],mr:[293,275,1.28],arc:[352,217,1.65],
  target:[298,219,1.8],decay:[248,214,2],mumon:[188,213,2],monitor:[127,215,1.9],sk:[159,213,1.6]
};
let focus=[270,216,1],startFocus=focus,endFocus=focus,travel=1;
function selectJP(){
  const [id,type]=location.hash.slice(1).split("-");
  full=![...jpStages,...jpNear].includes(id);
  stage=full?"target":id;
  detail=!full&&type==="details";
  const item=jp[stage],i=jpStages.indexOf(selected());
  startFocus=focus;
  endFocus=full?[270,216,1]:focusAreas[selected()];
  travel=paused||motion.matches||detail?1:0;
  document.title="J-PARC · "+item.name;
  mark(steps,full?-1:i);
  detectors.hidden=selected()!=="monitor";
  mark(detectors,["monitor",...jpNear].indexOf(stage));
  byId("jpLayout").classList.toggle("ion-detail",detail);
  byId("jpDetails").hidden=!detail;
  byId("fullMap").setAttribute("aria-pressed",String(full));
  byId("beamTab").href=link(stage,false);
  byId("detailsTab").href=link(stage,true);
  byId(detail?"beamTab":"detailsTab").removeAttribute("aria-current");
  byId(detail?"detailsTab":"beamTab").setAttribute("aria-current","page");
  byId("jpCode").textContent="0"+(i+1)+" / 09　"+item.name;
  for(const [key,prop] of Object.entries({jpViewTitle:"view",jpTitle:"title",jpIntro:"intro",jpMeaning:"meaning",jpValue:"value",jpCaption:"caption"}))byId(key).textContent=item[prop];
  byId("apparatus").setAttribute("aria-label",item.caption);
  byId("siteNote").textContent=L("북쪽이 위입니다. 시설의 상대 배치와 빔 방향을 나타낸 개념도입니다. 위치·크기·시간은 축약했고 각 장치의 반복 동작을 함께 보여줍니다.","North up. Relative layout and beam direction are schematic. Distances, sizes and times are compressed, with local cycles shown together.");
  byId("spillNote").textContent=L("스필 한 번의 번치 중심 간격은 약 581 ns입니다. 첫 중심부터 마지막까지 약 4.07 μs입니다. 화면은 스필 사이의 긴 대기를 생략합니다.","Bunch centres are about 581 ns apart, spanning 4.07 μs from first to last. The long interspill wait is omitted.");
  byId("spill").setAttribute("aria-label",byId("spillNote").textContent);
  byId("more").href=link(stage,!detail);
  byId("more").textContent=(detail?tr("빔 시뮬레이션"):"Details")+" →";
  const next=stage==="monitor"?"ingrid":stage==="ingrid"?"nd280":stage==="nd280"?"submet":jpStages[i+1];
  byId("jpNext").href=next?link(next):preferenceLink("index.html");
  byId("jpNext").textContent=(next?jp[next].name:tr("가속기 선택"))+" →";
  byId("jpSource").href=jpRefs[item.ref][1];
  byId("jpSource").textContent=jpRefs[item.ref][0]+" ↗";
  byId("notes").replaceChildren();
  for(const [title,body] of item.notes){
    const article=document.createElement("article");
    const heading=document.createElement("h3"),p=document.createElement("p");
    heading.textContent=title;p.textContent=body;article.append(heading,p);byId("notes").append(article);
  }
  control();updatePreferenceLinks();request();
}
window.addEventListener("hashchange",selectJP);
window.addEventListener("resize",request);

let {cyan,amber,field,white,muted,ion,line,rail,surface,steel,muon}=ink;
window.addEventListener("inkchange",()=>{
  ({cyan,amber,field,white,muted,ion,line,rail,surface,steel,muon}=ink);
  request();
});
const text=(c,s,x,y,color=white,size=15)=>label(c,s,x,y,{align:"center",color,size});
const seg=(c,x,y,u,v,col=line,w=1.4)=>traced(c,[[x,y],[u,v]],col,w);
function rect(c,x,y,w,h,col,fill=col+"28"){
  c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle=col;c.lineWidth=1;c.strokeRect(x,y,w,h);
}
function ellipse(c,x,y,a,b,col,w=1.5){
  c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
// Sample curved beam paths once by arc length, so markers move uniformly through bends.
function path(d){
  const el=document.createElementNS("http://www.w3.org/2000/svg","path");
  el.setAttribute("d",d);
  const length=el.getTotalLength();
  const points=Array.from({length:601},(_,i)=>{
    const p=el.getPointAtLength(length*i/600);return [p.x,p.y];
  });
  return {points,at:u=>points[Math.round(600*clamp(u,0,1))]};
}
const plan={
  linac:path("M126 24 V118 Q126 139 151 139 H193"),
  rcs:path("M193 139 H235 Q265 139 246 110 L226 81 Q211 60 196 81 L175 113 Q159 139 193 139"),
  transfer:path("M235 139 L302 170"),
  mr:path("M427 300 V243 Q427 115 298 171 L172 242 C86 292 104 358 207 381 L306 406 Q427 433 427 300"),
  arc:path("M427 300 L421 258 Q414 214 360 214 H305"),
  secondary:path("M305 214 H193"),
  near:path("M193 214 H70"),
  far:path("M70 214 H10")
};
const aim=path("M397 183 L389 126 Q381 50 294 50 H65");
const fracSpill=()=>frac(time/8)*11;
function pulse(fn){
  for(let k=0;k<8;k++) fn(fracSpill()-k,k);
}
function paintSite(){
  const c=drawing(byId("site"),540,432).context;
  const key=selected();
  const [cx,cy,z]=focus;
  c.save();
  c.translate(270,216);
  c.scale(z,z);
  c.translate(-cx,-cy);
  const highlight=full?"":key==="target"||key==="decay"||key==="mumon"?"secondary":key==="monitor"?"near":key==="sk"?"far":key;
  const active=key==="monitor";
  c.fillStyle=field+"12";c.fillRect(475,0,65,432);
  c.save();c.translate(507,210);c.rotate(Math.PI/2);text(c,"Pacific Ocean",0,0,muted,14);c.restore();
  seg(c,32,68,32,30,white);arrow(c,32,30,-Math.PI/2,white,7);text(c,"N",32,18);
  traced(c,[[242,104],[333,287]],line,2);
  rect(c,313,281,44,51,line);text(c,"MLF",335,306);
  seg(c,330,408,201,411,line,2);rect(c,119,397,83,27,line);text(c,"Hadron",160,410,muted,14);
  for(const [id,p] of Object.entries(plan)){
    const hot=id===highlight;
    const col=id==="linac"?ion:id==="secondary"||id==="far"||id==="near"?field:cyan;
    if(id==="near"||id==="far")c.setLineDash([5,4]);
    if(!c.getLineDash().length)traced(c,p.points,rail,hot?11:7);
    traced(c,p.points,hot?white:col,hot?2.8:1.6);c.setLineDash([]);
  }
  text(c,"Linac",82,66,ion);text(c,"RCS",219,50);text(c,"MR",249,331,white,25);
  text(c,"3 GeV",306,117,muted);text(c,"FX",451,296,cyan);
  text(c,"30 GeV",377,180,cyan);text(c,"Target",308,245,amber);
  text(c,"MUMON",205,194,muted,13);
  rect(c,289,207,20,14,amber);rect(c,189,202,10,24,steel);
  rect(c,52,191,36,46,active?white:field);
  text(c,"NM",70,177);text(c,"280 m",68,254,field);
  text(c,"Super-K",58,288);text(c,"295 km",58,309,muted);arrow(c,11,214,Math.PI,field,8);
  particle(c,...plan.linac.at(frac(time)),3.6,ion);
  for(let k=0;k<2;k++){
    particle(c,...plan.rcs.at(frac(time*.58+k/2)),3.5,cyan);
    particle(c,...plan.transfer.at(frac(time*.7+k*.1)),3,cyan);
  }
  const n=mrCount();
  for(let i=0;i<n;i++)particle(c,...plan.mr.at(frac(time*.22-i/9)),3.2,cyan);
  pulse(a=>{
    if(a>=0&&a<1)particle(c,...plan.arc.at(a),4,cyan);
    if(a>=1&&a<1.55)particle(c,...plan.secondary.at((a-1)/.55),3.8,amber);
    if(a>=1.55&&a<=2.5)particle(c,...plan.near.at((a-1.55)/.95),3.8,field);
    if(a>2.5&&a<3)particle(c,...plan.far.at((a-2.5)*2),3.5,field);
  });
  c.restore();
}
function mrCount(){
  const phase=fracSpill();
  return phase<8?7-Math.floor(phase):2*Math.floor((phase-8)/.75);
}
function paintSpill(){
  const c=drawing(byId("spill"),460,84).context;
  const phase=fracSpill();
  for(let k=0;k<8;k++){
    const x=30+k*57;
    const hot=phase>=k&&phase<k+1;
    traced(c,Array.from({length:55},(_,j)=>[x+j-27,52-37*Math.exp(-((j-27)**2)/34)]),hot?cyan:line,hot?3:1.6);
    text(c,""+(k+1),x,68,hot?cyan:muted);
  }
  if(phase<8)seg(c,30+57*phase,8,30+57*phase,54,white);
}
const meanFlight=()=>7.804*Math.sqrt((energy/.13957)**2-1);
function apparatus(){
  const c=drawing(byId("apparatus"),460,300).context;
  const T=(s,x,y,col,size)=>text(c,s,x,y,col,size);
  const P=(x,y,col=cyan,r=4)=>particle(c,x,y,r,col);
  const S=(x,y,u,v,col,w)=>seg(c,x,y,u,v,col,w);
  const R=(x,y,w,h,col,fill)=>rect(c,x,y,w,h,col,fill);
  const t=time, f=frac(t/4), pol=positive?amber:ion;
  if(stage==="linac"){
    ["RFQ","DTL","SDTL","ACS"].forEach((a,i)=>T(a,65+108*i,47));
    for(const d of [-1,1]){
      traced(c,Array.from({length:93},(_,i)=>[17+i,146+d*(35-i*.13+Math.cos(i*.35)*4)]),field,6);
      for(let j=0;j<10;j++)R(120+j*17+1.35*j*j,135+d*37,11+2.6*j,21,line);
    }
    for(let j=0;j<48;j++){
      const u=frac(t*.48+Math.floor(j/6)/8),v=Math.max(0,1-u*3);
      disc(c,20+415*u*(.64+.36*u)+(j%6-2.5)*(1+5*v),146+Math.sin(j*24)*(4+23*v),2.9,ion);
    }
    T("H⁻",35,235,ion);T("400 MeV",383,235,white);
    S(70,235,313,235,muted);arrow(c,313,235,0,muted);
  } else if(stage==="rcs"||stage==="mr"){
    const mr=stage==="mr";
    ellipse(c,228,150,129,81,rail,11);ellipse(c,228,150,129,81,cyan);
    S(12,150,99,150,mr?cyan:ion,2);S(357,150,445,150,cyan,2);
    arrow(c,445,150,0,cyan);
    const n=mr?mrCount():2;
    for(let j=0;j<n;j++){
      const a=t*2.5-j*tau/(mr?9:2);
      P(228+129*Math.cos(a),150+81*Math.sin(a));
    }
    if(mr){
      T("RCS",48,120);T("FX",400,120);T(n+" / 8",228,146,white,25);
      pulse(a=>{if(a>=0&&a<1)P(357+88*a,150);});
      if(fracSpill()>=8)for(let i=0;i<2;i++)P(12+87*frac((fracSpill()-8)/.75-i*.16),150);
      T(fracSpill()<8?L("한 바퀴 추출","One-turn extraction"):L("두 번치씩 주입","Pair injection"),230,265);
    }else{
      R(94,126,8,48,steel);T("H⁻",42,121,ion);T("C",96,101);T("p",230,145,cyan,28);
      P(12+83*frac(t),150,ion);
      for(const d of [-1,1])P(98+30*frac(t),150+d*55*frac(t),amber,2.6);
      T("e⁻",126,222,amber);T("MR",401,126);
    }
  } else if(stage==="arc"){
    traced(c,aim.points,rail,16);traced(c,aim.points,cyan,2);
    for(let j=0;j<12;j++){
      const u=.18+j*.036;
      const [x,y]=aim.at(u),[x2,y2]=aim.at(u+.023);
      S(x,y,x2,y2,field,10);
    }
    T("FX",426,174);T("80.7°",288,113,field,24);T("OTR",99,83);
    R(51,38,18,24,amber);T("Target",65,18,amber);
    S(42,218,410,218,line);S(410,218,42,258,cyan,2);T("↓ 3.647°",201,275);
    pulse(a=>{if(a>=0&&a<1){P(...aim.at(a));P(410-368*a,218+40*a);}});
  } else if(stage==="target"){
    S(13,148,444,148,line);R(63,141,74,14,steel,steel);
    for(const [j,x] of [48,184,308].entries()){
      T("H"+(j+1),x+45,35);
      for(const d of [-1,1])traced(c,[[x,148+d*72],[x,148+d*38],[x+12,148+d*19],[x+45,148+d*19],[x+94,148+d*51],[x+94,148+d*72],[x,148+d*72]],field,2);
    }
    T("p",24,123,cyan);T("C",93,115);T(positive?"π⁺":"π⁻",424,114,pol);
    T(positive?"π⁻":"π⁺",244,265,positive?ion:amber);
    for(const d of [-1,1]){
      const a=[[102,148],[166,148+d*31],[208,148+d*39],[304,148+d*32],[438,148+d*25]];
      traced(c,a,pol,1.6);
      const g=frac(t*.75)*4,j=Math.floor(g);
      P(mix(a[j][0],a[j+1][0],g-j),mix(a[j][1],a[j+1][1],g-j),pol);
    }
    S(102,148,234,254,positive?ion:amber,1.5);
    P(102+132*f,148+106*f,positive?ion:amber);
    pulse(a=>{if(a>=.8&&a<1)P(12+450*(a-.8),148);});
  } else if(stage==="decay"){
    T("He  ·  94 m",230,32);
    R(23,58,414,154,line,surface);
    for(let i=0;i<12;i++){
      const x=frac(f+i/12),u=-Math.log(1-(i+.5)/12)*meanFlight()/94;
      const y=111+i*4;
      if(x<u)P(28+403*x,y,pol,3);
      else {
        P(28+403*x,y-(x-u)*42,field,3);
        P(28+403*x,y+(x-u)*50,muon,3);
      }
    }
    T(positive?"π⁺":"π⁻",48,235,pol);T(positive?"νμ":"ν̄μ",403,80,field);T(positive?"μ⁺":"μ⁻",401,235,muon);
    traced(c,Array.from({length:404},(_,j)=>[28+j,284-45*Math.exp(-94*j/403/meanFlight())]),pol,2);
    T("Nπ(x)",225,260,white);
  } else if(stage==="mumon"){
    R(110,60,48,166,steel);T("Dump",134,37);R(212,74,11,136,cyan);
    for(const [i,col] of [amber,muon,field].entries()){
      const y=109+35*i;
      S(17,y,i?247:121,y,col);
      P(17+(i?230:104)*frac(t*.95),y,col);
      T(["π","μ","ν"][i],26,y-15,col);
    }
    T("Si / Gas",346,43);
    for(let j=0;j<49;j++){
      const x=j%7,y=Math.floor(j/7);
      c.globalAlpha=.15+.85*Math.exp(-((x-3-offset/25)**2+(y-3)**2)/4);
      R(261+24*x,68+y*24,20,20,cyan,cyan);
    }
    c.globalAlpha=1;T("7 × 7",347,263);
  } else if(stage==="monitor"){
    R(247,24,192,250,line);T("NM",281,45);
    for(const [i,y] of [78,149,217].entries()){
      const col=[field,ion,cyan][i];
      if(i===1)c.setLineDash([5,4]);
      S(20,217,286,y,col);c.setLineDash([]);
      P(20+266*f,217+f*(y-217),col);
      R(276,y-14,144,29,col);T(["ND280","SUBMET","INGRID"][i],348,y,col);
    }
    T("2.5°",194,100,field);T("χ ?  ~1°",186,151,ion);T("0°",184,236,cyan);
    T("Target",44,250);T("280 m",344,257);
  } else if(stage==="ingrid"){
    for(let i=0;i<7;i++){
      R(16+i*30,131,26,26,cyan);
      R(105,41+i*30,26,26,field);
    }
    for(let i=0;i<8;i++){
      R(257+21*i,58,10,170,steel);S(271+21*i,58,271+21*i,228,cyan,3);
    }
    S(250,152,321,152,field);S(321,152,440,82,amber,2);
    P(321+119*f,152-70*f,amber);T("Fe + scintillator",340,261);
  } else if(stage==="nd280"){
    R(19,35,215,227,amber);
    for(const y of [50,190]){R(32,y,188,55,field);T("HA-TPC",124,y+27,field);}
    R(32,111,188,73,cyan);T("SuperFGD",126,150);
    for(let i=0;i<5;i++){
      R(247+39*i,77,33,144,i%2?cyan:field);
      c.save();c.translate(264+39*i,148);c.rotate(-Math.PI/2);T(i%2?"FGD":"TPC",0,0);c.restore();
    }
    T("TOF",45,18,amber);S(4,164,85,164,field);
    S(85,164,170,29,amber,2);P(85+85*f,164-135*f,amber);
    T("ν →",33,283,field);
  } else if(stage==="submet"){
    for(let layer=0;layer<2;layer++){
      const left=53+layer*222;
      T("Layer "+(layer+1),left+65,16);
      for(let k=0;k<80;k++){
        const hot=k===(sample===1&&layer?68:34);
        R(left+k%10*13,33+Math.floor(k/10)*12,10,9,hot?amber:line,hot?amber:rail);
      }
      const x=24+layer*225;
      R(x,152,160,16,cyan);R(x+160,149,20,22,steel);
      T("PMT",x+171,190,muted,12);
      const peak=sample===2?(layer?302:91):layer?252:192;
      const width=sample===2&&!layer?10:5;
      traced(c,Array.from({length:393},(_,i)=>{
        const xx=42+i;
        return [xx,213+layer*37-(sample===2&&!layer?27:17)*Math.exp(-((xx-peak)**2)/(width*width))-(sample===2&&!layer?14*Math.exp(-((xx-299)**2)/25):0)];
      }),layer?amber:cyan,1.8);
      T("L"+(layer+1),21,214+37*layer,muted,13);
    }
    if(!sample){c.setLineDash([4,4]);S(10,160,441,160,ion);c.setLineDash([]);P(10+431*f,160,ion);}
    S(42+392*f,201,42+392*f,274,white,1);
    T(["χ ? · SPE × 2",L("위치 불일치","Position mismatch"),L("큰 펄스 뒤의 지연 신호","Delayed pulse after a large hit")][sample],230,288,muted,13);
  } else {
    S(18,170,270,170,line);S(18,170,270,103,field,2);
    T("2.5°",107,129,field);T("295 km",168,200);
    for(const x of [148,157])S(x,107,x-9,187,surface,4);
    P(18+252*f,170-67*f,field);
    ellipse(c,352,144,92,98,line);
    for(let k=0;k<100;k++){
      const a=k*2.4,r=57+(ringType?16:3)*Math.cos(k*32.4+t);
      disc(c,352+r*Math.cos(a),144+r*Math.sin(a),2.2,cyan);
    }
    T(ringType?"e":"μ",352,144);T("H₂O",352,264);
  }
}
function request(){if(!raf)raf=requestAnimationFrame(paint);}
function paint(now){
  raf=0;
  const dt=last===undefined?0:Math.min(.1,(now-last)/1000);
  if(!paused)time+=dt;
  travel=paused||motion.matches?1:Math.min(1,travel+dt/.3);
  focus=startFocus.map((v,i)=>mix(v,endFocus[i],1-(1-travel)**3));
  last=now;
  if(!detail)paintSite();
  apparatus();paintSpill();
  if(!paused)request();
}
selectJP();mode();toggle(paused);
