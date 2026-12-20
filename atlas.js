"use strict";
const english = preferences.language === "en";
const local = (ko, en) => english ? en : ko;
const target = byId("target");
const cards = [...document.querySelectorAll(".route canvas")];
const modes = [...document.querySelectorAll(".t2k button")];
let positive = true;

function preview(canvas, i, t) {
  const {context:c} = drawing(canvas,240,98);
  const angle = t * .75 + i*.65;
  if (i === 2) {
    for (let j=-2;j<=2;j++) {
      const end = 49+j*17;
      traced(c,[[12,49],[80,49],[224,end]],ink.line);
      particle(c,80+144*(t%1),49+(end-49)*(t%1),3,ink.cyan);
    }
    traced(c,[[79,28],[79,70]],ink.amber,6);
    return;
  }
  for(const sign of [-1,1]){
    const color=sign===1?ink.cyan:ink.amber;
    c.beginPath();
    c.ellipse(120,49,98,35,sign*.12,0,tau);
    c.strokeStyle=ink.line;
    c.lineWidth=1.4;
    c.stroke();
    const x=98*Math.cos(angle*sign), y=35*Math.sin(angle*sign);
    const cx=120+x*Math.cos(.12)-sign*y*Math.sin(.12);
    const cy=49+y*Math.cos(.12)+sign*x*Math.sin(.12);
    if(!i) particle(c,cx,cy,5,color);
    else for(let k=0;k<28;k++) disc(c,cx+Math.sqrt(k)*2*Math.cos(k*2.4),cy+Math.sqrt(k)*2*Math.sin(k*2.4),1.8,color);
  }
}

function selectMode(i) {
  positive=i===0;
  modes.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
  byId("flavour").textContent=positive?local("양전하 파이온을 집속하면 뮤온 중성미자가 주성분입니다.","Focusing positive pions produces a beam dominated by muon neutrinos."):local("혼 전류를 뒤집으면 음전하 파이온이 모여 뮤온 반중성미자가 주성분이 됩니다.","Reversing the horn current focuses negative pions, favouring muon antineutrinos.");
  render(0);
}
if(target){
  modes.forEach((b,i)=>b.onclick=()=>selectMode(i));
  const notes=[
    ["01　30 GeV",local("J-PARC 주링에서 추출한 양성자가 흑연 표적의 원자핵과 충돌해 양·음전하 파이온과 카온 등을 만듭니다. LHC와 달리 표적은 정지해 있습니다.","Protons from the J-PARC Main Ring strike stationary graphite nuclei, producing charged pions, kaons and other particles.")],
    ["02　π → μ + ν",local("세 개의 자기 혼은 펄스 전류로 원주 방향 자기장을 만듭니다. 전하 부호에 따라 파이온이 축 쪽으로 휘거나 퍼집니다. 붕괴로 생긴 중성미자는 자기장으로 집속할 수 없습니다.","Three pulsed horns generate azimuthal magnetic fields. Pions bend inward or outward depending on charge. Neutrinos produced in flight cannot themselves be focused magnetically.")],
    ["03　2.5° · 295 km",local("빔 덤프는 남은 강입자를 흡수합니다. ND280과 수퍼카미오칸데는 축에서 2.5° 벗어나 약 0.6 GeV에 집중된 스펙트럼을 봅니다. 가까운 검출기로 빔과 반응 모형을 제약하고 먼 곳에서 진동을 측정합니다. 그림의 각도와 거리는 확대·압축했습니다.","The dump absorbs residual hadrons. ND280 and Super-Kamiokande sit 2.5° off axis, sampling a spectrum peaked near 0.6 GeV. Near data constrain flux and interactions for the far oscillation measurement. Angle and distances are schematic.")]
  ];
  for(const [heading,body] of notes) byId("notes").insertAdjacentHTML("beforeend",'<article><h3>'+heading+'</h3><p>'+body+'</p></article>');
  selectMode(0);
}
function neutrinos(t) {
  const c=drawing(target,780,260).context;
  const color=positive?ink.cyan:ink.amber;
  const text=(s,x,y)=>label(c,s,x,y,{align:"center",size:target.clientWidth<560?24:17,color:ink.white});
  traced(c,[[20,150],[750,150]],ink.line);
  text("30 GeV p",65,86);
  text("C",112,205);
  traced(c,[[112,122],[112,178]],ink.amber,9);
  for(let x=145;x<=265;x+=60) for(const d of [-1,1])
    traced(c,[[x,150+44*d],[x+8,150+17*d],[x+34,150+36*d]],ink.field,4);
  text("Horn × 3",217,68);
  text(positive?"π⁺":"π⁻",336,124);
  text(positive?"μ⁺":"μ⁻",461,221);
  text(positive?"νμ":"ν̄μ",531,72);
  text("ND280",594,130);
  text("Super-K",716,32);
  traced(c,[[512,117],[512,194]],ink.steel,15);
  text("Dump",552,239);
  const line=routeForBeam([[15,150],[112,150],[157,139],[227,143],[301,150],[390,150],[746,61]]);
  const rejected=routeForBeam([[15,150],[112,150],[157,161],[230,209],[292,250],[746,250]]);
  traced(c,rejected.slice(13,38),ink.line,1.5);
  text(positive?"π⁻":"π⁺",258,198);
  particle(c,...rejected[14+Math.floor((t*.85%1)*23)],3,positive?ink.amber:ink.cyan);
  traced(c,line, color,2);
  traced(c,[[390,150],[486,202]],ink.muted,2);
  for(const x of [593,732]) disc(c,x,150-(x-390)/4,9,ink.field);
  for(let i=0;i<5;i++) {
    const a=(t*.4+i/5)%1;
    const k=Math.floor(a*100);
    particle(c,...line[k],4,k<14?ink.amber:color);
    if(k>51 && k<67) disc(c,390+(k-51)*6,150+(k-51)*3.25,3,ink.muted);
  }
}
function routeForBeam(points){
  return Array.from({length:101},(_,i)=>{
    const x=15+731*i/100;
    const j=points.findIndex(p=>p[0]>=x);
    if(j<=0)return points[0];
    const [a,b]=points[j-1], [d,e]=points[j];
    return [x,mix(b,e,(x-a)/(d-a))];
  });
}
function render(t){
  if(target) neutrinos(t);
  else cards.forEach((canvas,i)=>preview(canvas,i,t));
}
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function animate(ms){
  render(ms/1000);
  if(!reduced.matches) requestAnimationFrame(animate);
}
reduced.addEventListener("change",()=>{if(!reduced.matches)requestAnimationFrame(animate);});
window.addEventListener("resize",()=>render(0));
requestAnimationFrame(animate);
