"use strict";

// Diagrams use the same simulation clock as the map, not independent timers.
// Only the geometry in these drawings is schematic. Readouts and drawings
// use the same setting, including when playback is stopped.
const leadDiagrams=(()=>{
  let cyan,amber,ion,line,muted,field,white,surface,rail;
  const branches=[-1,0,1].map(d=>curve([[182,133],[260,133],[264,133+d*62],[364,133+d*62]]));
  const tubes=[151,175,207,247,295,351,415];
  const foilX=220;

  function setting(id,value){
    const v=value/100;
    switch(id){
      case "source": return {q:28+Math.round(v*2)};
      case "linac": {
        const phase=(v-.5)*180;
        return {phase,gain:Math.cos(phase*Math.PI/180)};
      }
      case "foil":
      case "strip": {
        const first=id==="foil", initial=first?29:54, final=first?54:82;
        const lost=Math.round((final-initial)*v);
        return {first,initial,final,lost,q:initial+lost};
      }
      case "leir": return {cooling:v};
      case "sps": return {delay:50*v};
      case "lhc": return {v,proton:6.8*v,perNucleon:6.8*v*82/208};
      case "ip": {
        const b=2.4*v, r=Math.min(1,b/2);
        return {b,area:200*(Math.acos(r)-r*Math.sqrt(1-r*r))/Math.PI};
      }
      default: return {};
    }
  }

  // Keep the labels legible when the entire schematic fits a phone width.
  let labelFloor=0;
  function text(c,s,x,y,color=white,size=16,align="center"){
    label(c,s,x,y,{color,size:Math.max(labelFloor,size),align});
  }
  function stroke(c,x1,y1,x2,y2,color=line,w=1.4){
    traced(c,[[x1,y1],[x2,y2]],color,w);
  }
  function measure(c,x1,x2,y,color){
    stroke(c,x1,y,x2,y,color);
    for(const x of [x1,x2])stroke(c,x,y-5,x,y+5,color);
  }
  function axis(c,x1,x2,y){
    stroke(c,x1,y,x2,y,line);
    arrow(c,x2,y,0,line,7);
  }
  function wave(c,x0,x1,y,height,phase,cycles,color){
    const points=Array.from({length:85},(_,i)=>[
      mix(x0,x1,i/84),y-height*Math.sin(tau*(cycles*i/84-phase))
    ]);
    traced(c,points,color,2);
  }

  function source(c,t,{q}){
    text(c,"Pb + O₂",102,23,ion,18);
    text(c,lang("전하 선별","Charge selection"),318,23);
    // Ionisation chamber: rotating electrons driven by the microwave field.
    orbit(c,104,133,81,63,line,2);
    for(let i=0;i<6;i++)orbit(c,49+i*22,133,11,69,field+"88");
    wave(c,30,178,52,6,t*1.7,5,field);
    for(let i=0;i<10;i++){
      const a=i*2.4+t*.43;
      const x=104+Math.cos(a)*(31+3*i),y=133+Math.sin(a)*(20+3*i);
      disc(c,x,y,4,ion);
      const e=i*7+t*6;
      disc(c,x+10*Math.cos(e),y+6*Math.sin(e),2.4,amber);
    }
    const u=frac(t*.8);
    particle(c,104,133,7,ion);
    particle(c,104-u*49,133-u*41,2.8,amber);
    text(c,lang("ECR · 이온화","ECR ionisation"),105,221);
    const selected=q-28;
    branches.forEach((path,i)=>{
      const color=i===selected?cyan:line;
      const y=71+62*i;
      drawRoute(c,path,color,i===selected?2:1.2);
      if(i===selected){
        stroke(c,364,y,420,y,cyan,2);
        arrow(c,420,y,0,cyan,8);
      }
      const z=frac(.57*t+.18*i)*1.27;
      if(z<1)particle(c,...path.at(z),4,color);
      else if(i===selected)particle(c,364+196*(z-1),y,4,cyan);
      text(c,"+"+(28+i)+"e",321,y-19,i===selected?cyan:muted);
    });
    const slit=71+selected*62;
    stroke(c,364,44,364,slit-11,white,3);
    stroke(c,364,slit+11,364,222,white,3);
    text(c,q===29?"→ Linac3":lang("비교용","Comparison"),319,232,cyan);
    text(c,lang("남은 전자","Electrons left")+"   82 − "+q+" = "+(82-q),220,265,amber,17);
  }

  function linac(c,t,{phase,gain}){
    text(c,lang("RFQ · 집속","RFQ focus"),79,27);
    text(c,lang("가속 틈","RF gaps"),281,27);
    for(const d of [-1,1]){
      traced(c,Array.from({length:117},(_,i)=>[19+i,108+d*(39-i*.20+3*Math.sin(i*.3))]),line,5);
      for(let i=1;i<tubes.length;i++){
        const x=tubes[i-1],end=tubes[i]-10;
        stroke(c,x,108+26*d,end,108+26*d,field,14);
      }
    }
    // A train of bunches accelerates as it leaves the RFQ. The slider
    // probes a single gap, not a recalculation of the whole machine.
    for(let i=0;i<8;i++){
      const u=frac(t*.32+i/8),x=18+395*(.5*u+.5*u*u);
      const spread=clamp(1-(x-18)/120,0,1);
      for(let j=0;j<6;j++){
        disc(c,x+(j-2.5)*(1.4+3*spread),108+Math.sin(j*5.2)*(4+19*spread),2.7,cyan);
      }
    }
    for(let i=1;i<tubes.length-1;i++){
      const x=tubes[i]-5;
      const a=.5+.5*Math.cos(tau*t*2.56+phase*Math.PI/180);
      c.fillStyle=amber;
      c.globalAlpha=.17+.7*a;
      c.fillRect(x-4,76,8,64);
      c.globalAlpha=1;
    }
    measure(c,170,202,156,muted);
    measure(c,346,410,156,muted);
    text(c,lang("속도 증가 → 틈 간격 증가","Faster ions → wider spacing"),220,178,muted);
    // One-gap gain versus synchronous phase, from -90° to +90°.
    axis(c,22,230,247);
    traced(c,Array.from({length:91},(_,i)=>[31+2*i,247-42*Math.sin(i*Math.PI/90)]),field,2);
    const x=121+phase;
    stroke(c,x,247,x,247-gain*42,amber,2);
    particle(c,x,247-gain*42,4,amber);
    for(const angle of [-90,0,90])text(c,angle+"°",121+angle,268,muted,15);
    text(c,"φ = "+phase.toFixed(0)+"°",328,220,amber,18);
    text(c,"ΔK / qV = "+gain.toFixed(2),328,253,cyan,18);
  }

  function foil(c,t,{first,initial,final,lost,q}){
    text(c,"Pb · +"+initial+"e",88,27,ion,19);
    text(c,first?lang("첫 박막","Foil 1"):lang("두 번째 박막","Foil 2"),220,27);
    text(c,"Pb · +"+q+"e",353,27,cyan,19);
    c.setLineDash([5,5]);
    stroke(c,foilX,51,foilX,171,muted,5);
    c.setLineDash([]);
    axis(c,16,424,114);
    // The second stripper preserves the four-bunch pattern from the PS.
    const count=first?1:4;
    for(let i=0;i<count;i++){
      const u=frac(t*.31-i*.15);
      const x=18+404*u;
      const color=x<foilX?ion:cyan;
      if(first)particle(c,x,114,6,color);
      else for(let j=-2;j<=2;j++)disc(c,x+4*j,114+4*Math.sin(j*2),3,color);
      if(u<.5||u>.74||!lost)continue;
      const a=(u-.5)/.24;
      for(let j=0;j<Math.ceil(lost/5);j++){
        const angle=(j%2?1:-1)*(.52+.35*Math.floor(j/2));
        const dx=68*Math.cos(angle),dy=60*Math.sin(angle);
        stroke(c,foilX,114,foilX+a*dx,114+a*dy,amber+"55");
        disc(c,foilX+a*dx,114+a*dy,2.7,amber);
      }
    }
    text(c,first?"Linac3":"PS",66,77,muted);
    text(c,q!==final?lang("비교용","Comparison"):first?"LEIR":"SPS",368,77,muted);
    text(c,lang("전자 방출","Released")+"  "+lost+" e⁻",220,192,amber);
    // The electron inventories, unlike the emission trails, are exact.
    for(const [x,n] of [[92,82-initial],[348,82-q]]){
      for(let i=0;i<82-initial;i++){
        disc(c,x+(i%14-6.5)*9,215+Math.floor(i/14)*9,2.8,i<n?amber:rail);
      }
      text(c,n+" e⁻",x,266,n?white:cyan,18);
    }
    stroke(c,176,230,264,230,muted);
    arrow(c,264,230,0,muted,8);
    text(c,lang("남은 전자","Electrons left"),220,266,muted);
  }

  function leir(c,t,{cooling}){
    const cycle=frac(t/5);
    const pulses=Math.min(7,1+Math.floor(cycle*10));
    const capture=clamp((cycle-.68)/.17,0,1);
    text(c,lang("Linac3 펄스","Linac3 pulses")+"  "+pulses+"/7",116,23);
    text(c,lang("RF → 2번치","RF → 2 bunches"),335,23,capture?cyan:muted);
    orbit(c,220,114,151,54,line,2);
    stroke(c,22,60,220,60,line);
    arrow(c,96,60,0,cyan,9);
    if(cycle<.6)particle(c,22+198*frac(cycle*10),60,4,cyan);
    // In the cooler, ions and electrons travel in the same direction.
    stroke(c,136,168,304,168,amber+"66",13);
    for(let i=0;i<15;i++)disc(c,304-frac(t*1.5+i/15)*168,169,2.2,amber);
    arrow(c,135,168,Math.PI,amber,8);
    for(let i=0;i<pulses*10;i++){
      const age=cycle*10-Math.floor(i/10);
      const angle=t*3+mix((i%10)*tau/10+i*.062,(i%2)*Math.PI+.02*(i%10),capture);
      const spread=15*Math.sin(i*4)*(1-cooling*clamp(age*.65,0,1));
      disc(c,220+(151+spread)*Math.cos(angle),114+(54+spread)*Math.sin(angle),2.7,cyan);
    }
    text(c,lang("전자 냉각","e⁻ cooling")+" · 2.5 m",220,114,amber,17);
    // Compare transverse widths at the chosen strength, not beam speed.
    for(const [x,width] of [[96,1],[344,1-.87*cooling]]){
      for(let i=0;i<32;i++){
        const a=i*2.4+t*.5,r=Math.sqrt(i/32);
        disc(c,x+42*r*Math.cos(a),222+19*r*width*Math.sin(a),2.5,cyan);
      }
    }
    axis(c,162,278,222);
    text(c,lang("냉각 전","Before"),96,264,muted);
    text(c,lang("냉각 후","After"),344,264,cyan);
  }

  function ps(c,t){
    const step=clamp((frac(t/4)-.12)/.55,0,1);
    const separation=45*step*step*(3-2*step);
    text(c,lang("분할 전 · 2번치","Before · 2 bunches"),220,23);
    axis(c,23,417,93);
    axis(c,23,417,215);
    for(const [mid,color] of [[130,cyan],[310,amber]]){
      // Each daughter carries half the parent area even while overlapping.
      for(const [base,split] of [[93,0],[215,separation]]){
        const peaks=Array.from({length:181},(_,j)=>{
          const x=mid-90+j;
          const density=d=>Math.exp(-((x-mid-d)**2)/375);
          return [x,base-24*(density(split)+density(-split))];
        });
        c.fillStyle=color+"25";
        c.beginPath();
        for(const [x,y] of peaks)c.lineTo(x,y);
        c.closePath();
        c.fill();
        traced(c,peaks,color,2.5);
      }
      for(const d of [-1,1]){
        const x=mid+d*separation;
        stroke(c,mid,108,x,149,color+"9a");
        arrow(c,x,149,Math.atan2(41,d*separation),color,7);
      }
    }
    text(c,"h → 2h",220,129,muted);
    if(step===1){
      measure(c,85,175,233,cyan);
      text(c,"100 ns",130,258,cyan);
    }else text(c,lang("RF 분할","RF split"),130,251,muted);
    text(c,lang("도착 시간 →","Arrival time →"),326,243,muted);
    text(c,lang("2 → 4번치","2 → 4 bunches"),326,268);
  }

  function sps(c,t,{delay}){
    const a=clamp((frac(t/4)-.12)/.58,0,1);
    const shift=delay*.94;
    text(c,lang("이동 중","Shift")+"  "+(delay*a).toFixed(1)+" ns",291,33);
    // The two input rows slip past each other. Keep the selected final
    // spacing visible below, even at zero delay or when paused.
    for(const [row,y,color] of [[0,74,cyan],[1,122,amber]]){
      text(c,row?"B":"A",24,y,color,18);
      stroke(c,43,y,414,y,line);
      for(let j=0;j<4;j++){
        const x=49+94*j;
        const now=x+row*shift*a;
        const target=x+row*shift;
        const yEnd=202+(row?1:-1)*Math.max(0,7-shift/2);
        c.setLineDash([3,5]);
        stroke(c,now,y,target,yEnd,color+"77");
        c.setLineDash([]);
        particle(c,now,y,5,color);
        particle(c,target,yEnd,5,color);
      }
    }
    measure(c,49,143,54,muted);
    text(c,"100 ns",96,33,muted,15);
    text(c,lang("재포획 후","After capture")+" · "+delay.toFixed(1)+" ns",220,163,white);
    const gap=49+shift;
    measure(c,49,gap,225,amber);
    measure(c,gap,143,225,cyan);
    text(c,delay.toFixed(1)+" ns",75,254,amber);
    text(c,(100-delay).toFixed(1)+" ns",179,254,cyan);
    text(c,lang("4 + 4 = 8번치","4 + 4 = 8"),348,254);
  }

  function stationView(c,t,station){
    const rf=station.id===4;
    const f=frac(t/3), y=143;
    text(c,rf?lang("가속 공동","RF cavity"):lang("콜리메이터","Collimator"),220,26);
    stroke(c,22,y,414,y,line);
    arrow(c,414,y,0,cyan,8);
    if(rf){
      // The bunch crosses the gap near the positive field maximum.
      for(const side of [-1,1]){
        const h=side*52;
        traced(c,[[38,y+h],[153,y+h],[175,y+1.55*h],[265,y+1.55*h],[287,y+h],[402,y+h]],muted,3);
      }
      const e=Math.cos(tau*(f-.5)),dx=47*e;
      for(const row of [-1,1]){
        const a=y+row*44;
        stroke(c,220-dx,a,220+dx,a,amber,2);
        if(Math.abs(dx)>4)arrow(c,220+dx,a,e<0?Math.PI:0,amber,7);
      }
      for(let i=-2;i<=2;i++)particle(c,35+370*f+7*i,y,3,cyan);
      const energy=clamp((f-.36)/.28,0,1);
      text(c,lang("에너지","Energy"),99,250,white,16,"right");
      stroke(c,122,250,379,250,line,7);
      stroke(c,122,250,232+147*energy,250,cyan,7);
    }else{
      // One representative halo particle is intercepted by a jaw.
      for(const d of [-1,1]){
        stroke(c,188,y+d*47,253,y+d*47,muted,27);
        const v=Math.min(1,f*2.5);
        stroke(c,28,y+d*52,175,y+d*43,amber,1);
        if(v<1)particle(c,28+147*v,y+d*(52-9*v),3,amber);
        else if(f<.68)orbit(c,175,y+d*43,6+36*(f-.4),6+36*(f-.4),amber,2);
      }
      for(let i=0;i<22;i++)disc(c,26+375*frac(f+i/22),y+7*Math.sin(7*i),3.5,cyan);
      text(c,lang("빔 가장자리","Beam halo"),88,66,amber);
      text(c,lang("통과한 빔","Beam core"),343,181,cyan);
      text(c,lang("중심부는 틈을 통과합니다","The core passes through the gap"),220,250);
    }
    inspect.box(c,15,15,410,253,station.title,station.note);
  }

  function lhc(c,t,{v,proton,perNucleon,station}){
    if(station)return stationView(c,t,station);
    text(c,lang("주입","Injection"),108,26);
    text(c,lang("램프 · 궤도 유지","Ramp · fixed orbit"),324,26);
    for(const [i,d] of [1,-1].entries()){
      const r=i?59:76,color=i?amber:cyan;
      const y=141-r*d;
      const arc=(angle,size)=>disc(c,112+r*Math.cos(angle),141+r*Math.sin(angle),size,color);
      orbit(c,112,141,r,r,color,1.5);
      stroke(c,15,y,112,y,color);
      arrow(c,74,y,0,color,7);
      arrow(c,112+r,141,d*Math.PI/2,color,7);
      text(c,i?"TI8":"TI2",36,y-16*d,color);
      if(filling){
        const {length,groups,pitch}=filling.beams[i].injections[0];
        for(let j=0;j<groups;j++)for(let k=0;k<length;k++){
          const u=frac(t/10-i*.5-(j*pitch+k*filling.stride)/340)*340;
          if(u<32)disc(c,15+97*u/32,y,2,color);
          else if(u<192)arc(d*((u-32)*tau/160-Math.PI/2),2);
        }
      }else{
        for(let j=0;j<4;j++){
          const u=frac(t*.29-i*.5-j*.021);
          if(u<.17)disc(c,15+97*u/.17,y,4,color);
          else arc(d*((u-.17)*tau/.83-Math.PI/2),3.7);
        }
      }
    }
    text(c,filling?"7 × 8":"Pb⁸²⁺",112,141,white,19);
    text(c,"Bρ = p / q",112,258,muted,18);
    // Each bar is relative to its own top value. The field follows p
    // for fixed charge and bending radius, not the ion speed.
    text(c,"pₚ = "+proton.toFixed(2)+" TeV/c",322,70,cyan,17);
    for(const [name,y,color] of [["p",107,cyan],["B",139,field]]){
      text(c,name,230,y,color,18);
      stroke(c,251,y,410,y,rail,7);
      stroke(c,251,y,251+159*v,y,color,7);
    }
    text(c,"× 82 / 208",324,182,muted);
    text(c,perNucleon.toFixed(2)+" TeV/c",324,220,cyan,21);
    text(c,lang("납의 핵자당 운동량","per Pb nucleon"),324,252);
  }

  function collision(c,t,{b,area},ip){
    text(c,lang("번치 교차","Bunch crossing")+" · IP"+ip,220,22);
    stroke(c,18,61,422,61);
    arrow(c,157,46,0,cyan,9);
    arrow(c,283,46,Math.PI,amber,9);
    if(filling){
      const crossing=filling.crossing(ip);
      for(const {bunch,local} of crossing.nearby)particle(c,220+local*201,61,4,bunch.beam.color);
      if(crossing.flash)orbit(c,220,61,5+20*(1-crossing.flash),5+20*(1-crossing.flash),white,2);
    }else{
      const f=frac(t/4);
      for(const d of [-1,1])for(const o of offsets){
        const x=220+d*460*(frac(f-o+.5)-.5);
        particle(c,x,61,4,d===1?cyan:amber);
      }
      const age=Math.min(...offsets.map(o=>frac(f-o)));
      if(age<.06)orbit(c,220,61,5+age*430,5+age*430,white,2);
    }
    // Transverse projection of *one* pair, not a collision probability.
    const R=56, y=188, distance=R*b;
    for(const d of [-1,1]){
      const x=220+d*distance/2,color=d===1?amber:cyan;
      orbit(c,x,y,R,R,color,1.8);
      for(let i=0;i<208;i++){
        const a=i*2.4,r=R*Math.sqrt((i+.5)/208);
        const dx=r*Math.cos(a),dy=r*Math.sin(a);
        const overlap=Math.hypot(dx+d*distance,dy)<R;
        disc(c,x+dx,y+dy,overlap?2:1.7,overlap?white:color);
      }
      c.setLineDash([3,4]);
      stroke(c,x,119,x,y,muted);
      c.setLineDash([]);
      disc(c,x,y,5,surface);
      disc(c,x,y,3,white);
    }
    text(c,"b / R = "+b.toFixed(2),220,99);
    measure(c,220-distance/2,220+distance/2,118,white);
    text(c,lang("겹친 면적 ","Overlap ")+area.toFixed(1)+"%",220,267);
  }

  // For CMS the gate models one published HLT condition after L1
  // acceptance. Failing it stops only this path, not other triggers.
  const read=lang("판독","Readout"), store=lang("저장","Store");
  const flows={
    CMS:{period:8,labels:["L1",read,lang("사건 조립","Builder"),"HLT",store],
      notes:[leadReadout.CMS.notes[0],
      lang("검출기는 L1 판단을 기다리는 동안 교차별 데이터를 잠시 보관합니다. 승인이 오면 해당 교차의 데이터를 읽어서 사건 조립 장치로 보냅니다.","Front-end buffers retain crossing data while L1 decides. After an accept, readout sends the matching fragments to the event builder."),
      leadReadout.CMS.notes[1],leadReadout.CMS.notes[2],
      lang("이 조건을 만족하면 예시 경로에서 기록할 사건으로 선택합니다. 실패해도 다른 경로로 저장될 수 있고, 저장된 사건도 분석에서 추가 선별을 거칩니다.","A match selects the event on this example path. Even if it fails, another path may accept it, and later analyses apply further cuts.")]},
    ATLAS:{period:5,labels:["L1",read,"HLT",store],notes:[
      leadReadout.ATLAS.notes[0],
      lang("L1 승인에 맞춰 같은 교차의 데이터를 읽습니다. 관심 영역은 HLT가 먼저 살펴볼 위치입니다.","On L1 accept, read out the matching crossing. The region of interest guides the HLT search."),
      leadReadout.ATLAS.notes[1],leadReadout.ATLAS.notes[2]]},
    LHCb:{period:5,labels:["HLT1",lang("버퍼","Buffer"),"HLT2",store],notes:[
      leadReadout.LHCb.notes[0],leadReadout.LHCb.notes[1],
      lang("보정된 검출기 정보를 사용해 HLT2가 궤적을 다시 맞춥니다.","HLT2 reconstructs tracks with updated detector calibrations."),
      leadReadout.LHCb.notes[2]]},
    ALICE:{period:6,labels:["TPC","GPU",lang("압축","Compress"),lang("디스크","Disk")],notes:[
      leadReadout.ALICE.notes[0],
      lang("GPU가 시간 프레임 안에서 같은 입자에서 온 신호를 찾아 궤적으로 묶습니다.","A GPU finds related signals in a time frame and groups them into tracks."),
      leadReadout.ALICE.notes[1],leadReadout.ALICE.notes[2]]},
    kalman:{period:12,labels:[lang("시드","Seed"),lang("예측","Predict"),lang("히트 선택","Match"),lang("갱신","Update"),lang("재적합","Refit")],
      notes:[
      lang("세 층의 히트가 같은 하전 입자에서 왔다고 가정합니다. 자기장 안에서 세 점의 휘어짐과 방향으로 초기 운동량을 추정해 시드를 만듭니다.","Start by assuming three hits belong to one charged particle. Their direction and curvature in the magnetic field give a seed momentum estimate."),
      lang("자기장에서 예상되는 경로를 따라 다음 층의 위치를 예측합니다. 물질에서 여러 번 산란하면 예측이 더 불확실해집니다. 파란 막대는 예측의 표준편차를 위아래로 표시합니다.","Propagate the track through the magnetic field to the next layer. Multiple scattering in material adds uncertainty. The blue bar shows one predicted standard deviation on either side."),
      lang("측정값에서 예측값을 빼면 잔차 r입니다. 여기서는 r²/(P+R)이 9보다 작은 히트를 남깁니다. 여러 개가 통과하면 각각을 붙인 후보를 비교할 수 있습니다.","The residual r is the measured minus the predicted position. This example keeps hits with r²/(P+R) below 9. Multiple compatible hits can generate competing track candidates."),
      lang("예측 분산 P와 측정 분산 R을 비교해 K=P/(P+R)를 구합니다. 예측 위치에 K와 잔차의 곱을 더합니다. 측정이 더 정밀할수록 새 위치는 히트에 가까워집니다.","Compare prediction variance P with measurement variance R to obtain K=P/(P+R). Add K times the residual to the prediction. A more precise measurement pulls the new estimate closer to the hit."),
      lang("다음 층에서도 예측과 갱신을 반복합니다. 히트 수와 적합도 등으로 겹치는 후보를 정리하고, 채택한 히트를 다시 맞춥니다. 바깥층 정보로 안쪽 추정도 개선할 수 있습니다.","Repeat prediction and update through successive layers. Resolve duplicate candidates using hit counts and fit quality, then refit the selected hits. Outer information can refine inner estimates in a backward pass.")
    ]}
  };

  function flowPhase(flow,t,step,paused){
    if(step<0)return frac(t/flow.period)*flow.labels.length;
    // Hold the result when a step is opened while paused.
    return step+(paused&&t===0 ? .90 : frac(t/3));
  }

  function pipeline(c,{phase},flow){
    const step=Math.floor(phase);
    flow.labels.forEach((name,i)=>{
      const x=55+i*110;
      if(i<3){
        stroke(c,x+9,228,x+99,228,line,2);
        arrow(c,x+99,228,0,muted,6);
      }
      orbit(c,x,228,6,6,i<=step?cyan:line,2);
      if(i===step)disc(c,x,228,3,cyan);
      inspect.box(c,x-51,209,102,71,name,flow.notes[i],()=>chooseStep(i));
    });
    if(step<3)particle(c,55+110*phase,228,4,cyan);
    else orbit(c,385,228,7+6*frac(phase),7+6*frac(phase),cyan,1);
  }

  // One crossing (BX) is followed through each operation. Packet counts
  // and travel times are illustrative, not detector occupancies or latency.
  function readoutDetail(c,flow,step,f,match,top){
    const u=Math.min(1,f*1.22), color=match?cyan:amber;
    const row=(x,y,w,h,ink)=>{
      c.strokeStyle=ink;
      c.lineWidth=1.6;
      c.strokeRect(x-w/2,y-h/2,w,h);
    };
    c.save();
    c.translate(0,top);
    if(step===flow.labels.length-1){
      const frame=flow===flows.ALICE;
      text(c,frame?lang("압축 프레임","Compressed frame"):lang("사건","Event"),frame?102:80,27);
      text(c,frame?lang("디스크","Disk"):lang("저장소","Storage"),352,27);
      const end=match?352:216;
      stroke(c,80,85,end,85,color,2);
      if(!match)text(c,"×",232,85,amber,29);
      for(let i=0;i<3;i++)row(352,61+i*24,92,19,match&&u===1&&i===1?cyan:muted);
      for(let i=-1;i<=1;i++)disc(c,mix(80,end,u)+i*12,85,4,color);
      text(c,match?lang("기록","Write"):lang("이 경로에서는 기록하지 않음","No write on this path"),220,138,color);
    }else if(flow===flows.CMS&&step===0){
      for(const [i,label] of [lang("열량계","Calorimeter"),lang("뮤온","Muon")].entries()){
        const y=46+i*64;
        text(c,label,123,y,white,16,"right");
        stroke(c,139,y,224,78,muted,1.5);
        const v=Math.min(1,u*1.8);
        particle(c,mix(139,224,v),mix(y,78,v),4,i?amber:cyan);
      }
      orbit(c,248,78,28,28,cyan,2);
      text(c,"L1",248,78);
      stroke(c,276,78,339,78,cyan,2);
      if(u>.56)particle(c,mix(276,339,(u-.56)/.44),78,4,cyan);
      text(c,lang("승인","Accept"),381,78,u>.56?cyan:muted);
      text(c,lang("빠른 신호로 먼저 판단","Decide from fast signals"),220,138,cyan);
    }else if(flow===flows.CMS&&step===2){
      text(c,lang("같은 교차","Same crossing"),125,17);
      text(c,lang("사건 1개","One event"),356,17);
      row(356,87,89,99,cyan);
      for(let i=0;i<3;i++){
        const y=50+i*37, color=[cyan,amber,white][i];
        text(c,["Tracker","ECAL","HCAL"][i],108,y,color,16,"right");
        stroke(c,133,y,309,y,line);
        const x=mix(136,356,clamp(u*1.4-.2*i,0,1));
        stroke(c,x-15,y,x+15,y,color,10);
      }
    }else if(flow===flows.ALICE){
      text(c,lang("신호 묶음","Clusters"),94,25);
      text(c,lang("압축 데이터","Compressed data"),343,25);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        disc(c,mix(39+27*j,321+11*j,u),mix(53+22*i,69+11*i,u),3,i%2?amber:cyan);
      }
      arrow(c,226,85,0,muted,9);
    }else if(flow===flows.LHCb){
      text(c,lang("선별한 사건","Selected events"),98,24);
      text(c,lang("임시 버퍼","Temporary buffer"),326,24);
      for(let i=0;i<4;i++){
        const y=55+i*24;
        row(326,y,103,19,line);
        stroke(c,82,y,270,y,line);
        const x=mix(83,326,clamp(u*1.9-i*.30,0,1));
        stroke(c,x-22,y,x+22,y,cyan,9);
      }
    }else{
      text(c,lang("교차별 버퍼","Crossing buffer"),119,22);
      text(c,lang("판독","Readout"),360,22);
      for(let i=0;i<3;i++){
        const y=52+i*39;
        row(114,y,123,32,i===1?cyan:line);
        text(c,["BX − 1","BX","BX + 1"][i],114,y,i===1?cyan:muted);
      }
      stroke(c,177,91,358,91,cyan,2);
      for(const i of [-1,0,1])disc(c,mix(198,358,u)+i*11,91,4,cyan);
      row(358,91,78,48,muted);
    }
    c.restore();
  }

  function cmsReadout(c,{inputs,match,phase,focused}){
    const data=leadReadout.CMS;
    const {labels,notes}=flows.CMS;
    const step=Math.floor(phase);
    for(let i=0;i<5;i++){
      const x=44+i*88;
      const active=phase>=i&&(i<4||match);
      if(i<4)stroke(c,x,56,x+88,56,i===3&&!match?line:cyan,1.5);
      if(i===1){
        for(const d of [-1,1]){
          traced(c,[[x-40,56],[x,56+d*18],[x+40,56]],cyan,1.3);
          if(phase>.55&&phase<1.45){
            const dx=(phase-1)*88;
            disc(c,x+dx,56+d*18*(1-Math.abs(dx)/40),3,amber);
          }
        }
      }
      disc(c,x,56,8,surface);
      orbit(c,x,56,8,8,active?cyan:line,1.6);
      if(active)disc(c,x,56,4,cyan);
      inspect.box(c,x-40,30,80,79,labels[i],notes[i],()=>chooseStep(i));
    }
    const x=44+88*Math.min(phase,match?4:3.48);
    if(!match)text(c,"×",350,55,amber,24);
    if(phase<4&&(match||phase<3.4))particle(c,x,56,4,white);
    const descriptions=[lang("하드웨어 판단","Hardware decision"),lang("같은 교차의 데이터 읽기","Read matching fragments"),lang("한 사건으로 묶기","Build one event"),lang("소프트웨어 조건 검사","Software selection"),match?lang("기록 대상","Selected"):lang("이 경로에서 제외","Rejected on this path")];
    text(c,descriptions[Math.floor(phase)],220,15,white);
    stroke(c,16,121,424,121);
    if(focused&&step!==3){
      readoutDetail(c,flows.CMS,step,frac(phase),match,126);
      inspect.box(c,16,126,408,156,labels[step],notes[step]);
      return;
    }
    text(c,lang("HLT · 최소 편향 조건","HLT · Minimum bias")+" / 2023",220,139,white);
    const help=[
      lang("음의 빔 축 방향에 있는 전방 열량계가 에너지 침적을 측정합니다. 이 예시는 반대편 HF 신호와의 동시성을 요구합니다.","The forward calorimeter on the negative side samples energy deposits. This example requires a coincidence with the opposite HF."),
      lang("양의 빔 축 방향 전방 열량계의 신호입니다. 양쪽 HF가 같은 교차에서 반응해야 이 예시의 동시 조건을 만족합니다.","This is the forward calorimeter on the positive side. Both HF detectors must respond in the same crossing for this example coincidence."),
      lang("영도 열량계는 빔 방향으로 직진하는 중성자를 검출합니다. 이 예시에서는 어느 한쪽에서 중성자가 하나 이상 검출돼야 합니다.","Zero-degree calorimeters detect neutrons continuing along the beam direction. At least one neutron is required on either side here.")];
    ["HF−","HF+","ZDC ≥ 1 n"].forEach((name,i)=>{
      const y=179+38*i, color=inputs[i]?cyan:muted;
      text(c,name,112,y,color,17,"right");
      traced(c,[[130,y],[199,y],[252,217]],color,inputs[i]?2:1);
      const f=frac(phase);
      if(inputs[i])particle(c,130+122*f,mix(y,217,Math.max(0,(122*f-69)/53)),3,color);
      else text(c,"×",146,y,amber,24);
      inspect.box(c,10,y-17,208,34,name,help[i]);
    });
    const color=match?cyan:amber;
    stroke(c,260,217,329,217,color,2);
    if(match)particle(c,285+44*frac(phase),217,3,color);
    disc(c,260,217,25,surface);
    orbit(c,260,217,25,25,color,1.8);
    text(c,"AND",260,217,white,17);
    text(c,match?lang("통과","Pass"):lang("불충족","No match"),376,217,color,16);
    inspect.circle(c,260,217,35,"AND · PbPb 2023",data.key);
    inspect.box(c,306,180,130,72,lang("경로 판정","Path decision"),notes[4]);
  }

  function trigger(c,t,state,ip){
    if(ip===5)return cmsReadout(c,state);
    const flow=flows[ports[port][0]];
    pipeline(c,state,flow);
    const step=Math.floor(state.phase), f=frac(state.phase);
    if(state.focused&&(step===3||step===(ip===2?2:1))){
      readoutDetail(c,flow,step,f,true,24);
      return;
    }
    if(ip===1){
      text(c,state.focused&&step===2?lang("HLT · 관심 영역 검사","HLT · Inspect region"):lang("L1 · 후보 방향","L1 · Candidate direction"),220,21);
      for(let i=0;i<=10;i++)stroke(c,34+22*i,49,34+22*i,181);
      for(let i=0;i<=6;i++)stroke(c,34,49+22*i,254,49+22*i);
      for(const [x,y] of [[2,4],[4,2],[7,4],[1,1],[9,3],[6,1],[7,1],[6,2]]){
        disc(c,45+22*x,60+22*y,x>=6&&y<=2?6:3,x>=6&&y<=2?amber:muted);
      }
      const box=[[166,71],[210,71],[210,115],[166,115],[166,71]];
      traced(c,box,cyan,2);
      traced(c,[[210,71],[328,64],[385,64]],line);
      traced(c,[[210,115],[328,159],[385,159]],line);
      text(c,"RoI",357,112,cyan,21);
      if(state.focused&&step===2){
        const x=166+44*f;
        stroke(c,x,71,x,115,amber,3);
        particle(c,x,71+44*f,3,white);
      }else{
        const u=(state.focused?f:frac(t/5))*4, i=Math.floor(u);
        particle(c,mix(box[i][0],box[i+1][0],u-i),mix(box[i][1],box[i+1][1],u-i),4,cyan);
      }
    }else if(ip===8){
      const refit=state.focused&&step===2;
      text(c,refit?lang("보정 후 궤적 재구성","Refit after calibration"):lang("신호로부터 궤적 재구성","From hits to tracks"),220,21);
      for(let i=0;i<7;i++)stroke(c,58+i*54,52,58+i*54,184);
      for(const d of [-1,1]){
        const hits=Array.from({length:7},(_,i)=>[58+i*54,108+d*(5+i*4+i*i*.85)]);
        const color=d===1?amber:cyan;
        if(refit){
          c.setLineDash([3,4]);
          traced(c,hits.map(([x,y],i)=>[x,y+d*(6+i)]),muted,1.5);
          c.setLineDash([]);
        }
        traced(c,hits,color,1.6);
        const f=frac(t/3)*6, i=Math.floor(f);
        for(const [x,y] of hits)disc(c,x,y,4,color);
        particle(c,58+54*f,mix(hits[i][1],hits[i+1][1],f-i),4,white);
      }
      text(c,"GPU",44,202,cyan);
      text(c,"CPU",279,202,cyan);
    }else{
      if(state.focused&&step===1){
        text(c,lang("GPU · 신호를 궤적으로","GPU · Signals to tracks"),220,21);
        for(const dir of [-1,1]){
          const points=Array.from({length:9},(_,i)=>[52+i*42,116+dir*(6+i*i*.9)]);
          const n=1+Math.floor(9*f), color=dir<0?amber:cyan;
          traced(c,points.slice(0,n),color,2);
          points.forEach(([x,y],i)=>disc(c,x,y,4,i<n?color:muted));
        }
        return;
      }
      text(c,lang("TPC · 연속 판독","TPC · Continuous readout"),220,21);
      // Two abstract readout channels. Time frames cut the stream,
      // not the individual pulse groups or nuclear interactions.
      const x=37+366*(state.focused?f:frac(t/6));
      for(const [row,color] of [[0,cyan],[1,amber]]){
        const y=82+41*row;
        stroke(c,37,y,403,y,line);
        for(let i=0;i<60;i++){
          const px=43+i*6;
          const group=(i+row*14)%23;
          if(group<5||group===12||group>18)continue;
          disc(c,px,y,3,px<=x?color:muted);
        }
      }
      for(let j=0;j<=3;j++){
        const left=37+j*122;
        stroke(c,left,50,left,178,muted);
        if(j<3)text(c,"T"+(j+1),left+61,165,muted);
      }
      stroke(c,x,48,x,147,white,2);
      axis(c,37,410,188);
      text(c,"t",420,188,muted);
    }
  }

  function dump(c,t,{protection}){
    // The train is drawn against arrival time. A single synchronous dump
    // is replayed slowly, with both transverse planes flattened below.
    const cycle=frac(t/7);
    text(c,protection?lang("빔 허가 해제","Permit removed"):lang("정상 운전 종료","End of fill"),21,21,white,16,"left");
    text(c,lang("추출 키커 자기장","Kicker field"),415,21,amber,16,"right");
    for(const x of [150,284])stroke(c,x,45,x,121,line);
    measure(c,150,284,54,cyan);
    text(c,"3 µs",217,40,cyan,17);
    axis(c,18,406,113);
    text(c,"t",418,113);
    for(const start of [26,300])for(let i=0;i<8;i++){
      disc(c,start+14*i,102,4,cyan);
    }
    const fieldProfile=[[20,92],[150,92],[273,70],[412,70]];
    traced(c,fieldProfile,amber,2);
    const cursor=20+392*Math.min(1,cycle/.47);
    stroke(c,cursor,61,cursor,117,white);
    text(c,lang("빈 구간","Abort gap"),217,133,cyan,16);
    stroke(c,16,154,424,154);
    const path=[[18,237],[85,237],[163,207],[240,177],[298,177]];
    stroke(c,18,237,287,237,rail,3);
    text(c,lang("순환 궤도","Ring"),218,257,muted,16);
    traced(c,path,cyan,2);
    arrow(c,298,177,0,cyan,8);
    for(const [i,name] of ["MKD","MSD","MKB"].entries()){
      const [x,y]=path[i+1];
      stroke(c,x-8,y,x+8,y,cyan,9);
      text(c,name,x,y+(i===2?24:-23),white,16);
    }
    const progress=clamp((cycle-.32)/.4,0,1);
    for(let j=0;j<5;j++){
      const u=(progress*1.3-j*.07)*4;
      if(u<0||u>=4)continue;
      const i=Math.floor(u);
      particle(c,mix(path[i][0],path[i+1][0],u-i),mix(path[i][1],path[i+1][1],u-i),4,white);
    }
    orbit(c,363,210,48,48,muted,2);
    // Illustrate spread only, not the magnet waveform or energy density.
    const sweep=clamp((cycle-.62)/.3,0,1);
    for(let i=0;i<62;i++){
      const f=i/62, a=2.35*tau*f, r=10+30*f;
      const x=363+r*Math.cos(a), y=210+r*Math.sin(a);
      disc(c,x,y,2,f<sweep?amber:line);
      if(sweep>0&&Math.floor(sweep*62)===i)particle(c,x,y,4,white);
    }
    text(c,lang("TDE 정면","TDE face"),363,275,white,16);
  }

  // Transverse barrel sketch. Each sample keeps its azimuth across all
  // overlays. Bending is exaggerated, not a measurement of pT or field.
  const pfRings=[14,25,36,47,58];
  const pfLayout={A:[-1.10,-.0046],B:[.04,0],C:[1.22,.0042],D:[2.38,0],E:[3.62,-.0014]};
  function reco(c,t,{sample,layer,kalman,phase:fitPhase}){
    if(kalman)return kalmanView(c,fitPhase);
    const cx=138,cy=144;
    layers(c,cx,cy);
    const phase=delay=>paused&&t===0?1:Math.min(1,Math.max(0,(t-delay)/.36));
    const sector=(r,start,end,color,w)=>{
      c.beginPath();
      c.arc(cx,cy,r,start,end);
      c.strokeStyle=color;
      c.lineWidth=w;
      c.stroke();
    };
    c.save();
    c.lineCap="butt";
    c.globalAlpha=.65;
    for(const r of pfRings)orbit(c,cx,cy,r,r,line,1);
    c.globalAlpha=.34;
    for(const [r,n,width] of [[72,72,12],[87,48,13],[111,12,5],[120,12,5]]){
      for(let j=0;j<n;j++)sector(r,tau*j/n+.009,tau*(j+1)/n-.009,line,width);
    }
    orbit(c,cx,cy,100,100,ink.steel,6);
    c.globalAlpha=1;
    for(const p of leadPF.samples){
      const [azimuth,bend]=pfLayout[p.tag];
      const direction=r=>azimuth+Math.asin(bend*r)-Math.asin(bend*87);
      const point=r=>[cx+r*Math.cos(direction(r)),cy+r*Math.sin(direction(r))];
      const selected=p===sample;
      const path=new Path2D();
      for(const side of [-1,1])for(let i=0;i<=30;i++){
        const r=side<0?10+4.4*i:142-4.4*i;
        const a=direction(r)+side*Math.min(.26,9/r);
        path.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));
      }
      path.closePath();
      inspect.region(c,path,p.tag+" · "+p.name,p.signals+" "+p.link+" "+p.estimate);
      c.save();
      c.globalAlpha=selected ? .55+.45*phase(0) : .72;
      if(p.track){
        // Draw a fit only in the tracker; dashed extrapolations are links,
        // never a continuation of the measured helix into the return yoke.
        if(layer>=1){
          const end=58*(selected?phase(0):1);
          traced(c,Array.from({length:24},(_,i)=>point(i*end/23)),white,2);
        }
        for(const r of pfRings)disc(c,...point(r),3,selected?cyan:white);
        if(selected&&layer>=1)particle(c,...point(58*frac(t/3)),3.5,amber);
        if(layer>=2){
          const target=p.muon?111:p.hcal?87:72;
          const end=58+(target-58)*(selected?phase(.22):1);
          c.setLineDash([3,3]);
          traced(c,Array.from({length:16},(_,i)=>point(58+(end-58)*i/15)),white,2);
          c.setLineDash([]);
        }
      }
      function cells(r,color,span){
        const pitch=r===72?tau/72:tau/48;
        const a=(Math.floor(direction(r)/pitch)+.5)*pitch;
        for(let k=-span;k<=span;k++){
          const cell=a+k*pitch;
          sector(r,cell-pitch*.43,cell+pitch*.43,color,k?7:11);
        }
        if(layer>=1){
          const width=pitch*(span+.56)*(selected?phase(.10):1);
          for(const edge of [r-7,r+7])sector(edge,a-width,a+width,color,1.6);
        }
        if(layer>=2&&selected){
          const strength=phase(.24);
          orbit(c,cx+r*Math.cos(a),cy+r*Math.sin(a),10*strength,10*strength,white,1.4);
        }
      }
      if(p.ecal)cells(72,cyan,p.hcal?0:1);
      if(p.hcal)cells(87,amber,1);
      if(p.muon){
        // Small ionisation deposits, not a calorimeter shower.
        for(const r of [72,87])disc(c,...point(r),1.9,ink.muon);
        for(const r of [111,120]){
          for(const s of [-2,0,2])disc(c,...point(r+s),1.6,ink.muon);
          if(layer>=1)traced(c,[point(r-3),point(r+3)],ink.muon,4);
        }
      }
      c.restore();
      const [x,y]=point(133);
      text(c,p.tag,x,y,selected?white:muted,selected?19:16);
      if(selected){
        stroke(c,x-6,y+10,x+6,y+10,cyan,2);
        // Scan the actual measurements, including neutral candidates
        // that do not have a track in the silicon detector.
        const radii=p.track?[...pfRings]:[];
        if(p.ecal||p.muon)radii.push(72);
        if(p.hcal||p.muon)radii.push(87);
        if(p.muon)radii.push(111,120);
        const scan=frac(t/3)*radii.length;
        const r=radii[Math.floor(scan)];
        if(r&&(!p.track||layer===0||layer===3))orbit(c,...point(r),5+6*frac(scan),5+6*frac(scan),white,1.6);
      }
    }
    c.restore();
    disc(c,cx,cy,4,white);
    stroke(c,282,26,282,262,line);
    const {tag,symbol,track,ecal,hcal,muon}=sample;
    const heading=[lang("히트","Hits"),lang("궤적·묶음","Fits"),lang("연결","Links"),symbol][layer];
    text(c,tag+" / "+heading,297,38,white,layer===3?21:17,"left");
    const hit=lang("히트","Hit"),cluster=lang("클러스터","Cluster");
    const rows=[
      [lang("트래커","Tracker"),track&&(layer?lang("궤적","Track"):hit),white],
      ["ECAL",ecal?(layer?cluster:lang("셀","Cell")):muon&&lang("소량","Small"),cyan],
      ["HCAL",hcal?(layer?cluster:lang("셀","Cell")):muon&&lang("소량","Small"),amber],
      [lang("뮤온실","Muon"),muon&&(layer?lang("짧은 궤적","Segments"):hit),ink.muon]
    ];
    rows.forEach(([name,status,color],i)=>{
      const y=76+52*i;
      stroke(c,297,y-17,432,y-17,line);
      text(c,name,297,y,muted,15,"left");
      text(c,status||"—",429,y+19,status?color:muted,16,"right");
    });
  }

  function register(c,id,state,ip){
    const box=(x,y,w,h,title,body)=>inspect.box(c,x,y,w,h,title,body);
    const s=ions.find(v=>v.id===id);
    if(id==="ip"){
      const d=state.b*28;
      box(12,6,416,80,lang("번치 교차","Bunch crossing"),lang("서로 반대 방향으로 도는 번치가 같은 시각에 충돌점에 도착합니다. 모든 이온이 충돌하는 것은 아니며, 반응하지 않은 이온은 계속 순환합니다.","Opposite bunches reach the interaction point together. Not every ion collides; most continue around the ring."));
      box(98,87,244,39,lang("충돌 매개변수 b","Impact parameter b"),s.notes[2]);
      for(const sign of [-1,1]){
        inspect.circle(c,220+sign*d,188,56,(sign===1?"B2":"B1")+" · ²⁰⁸Pb",lang("각 납 핵은 양성자 82개와 중성자 126개로 구성됩니다. 여기서는 균일한 원으로 근사했으며 점은 실제 측정한 핵자 위치가 아닙니다.","Each lead nucleus contains 82 protons and 126 neutrons. The disc is uniform here; the dots are not measured nucleon positions."));
      }
      if(d<56){
        const a=Math.acos(d/56), lens=new Path2D();
        lens.arc(220-d,188,56,-a,a);
        lens.arc(220+d,188,56,Math.PI-a,Math.PI+a);
        lens.closePath();
        inspect.region(c,lens,lang("핵의 겹침과 QGP","Overlap and QGP"),s.notes[0]);
      }
      box(98,251,244,32,lang("면적과 중심도","Area and centrality"),s.notes[ip===5?1:2]);
    }else if(s){
      const parts={
        source:[[10,10,177,222,"ECR",0],[189,12,240,226,"p / q",1],[59,242,322,41,"Pb²⁹⁺",2]],
        linac:[[12,8,116,144,"RFQ",2],[130,8,300,155,lang("드리프트 튜브","Drift tubes"),1],[12,164,416,119,"ΔK / qV",0]],
        foil:[[8,10,153,167,"Pb²⁹⁺",0],[162,10,116,201,lang("첫 박막","First foil"),2],[280,10,152,167,"Pb⁵⁴⁺",1]],
        strip:[[8,10,153,167,"Pb⁵⁴⁺",0],[162,10,116,201,lang("완전 박리","Stripping"),1],[280,10,152,167,"Pb⁸²⁺",2]],
        leir:[[10,8,213,79,"Linac3",0],[224,8,206,79,"RF",2],[52,89,335,53,lang("전자 냉각","Electron cooling"),0],[15,144,413,134,lang("에미턴스","Emittance"),1]],
        ps:[[22,6,396,92,lang("RF 버킷","RF bucket"),0],[22,100,396,99,"h → 2h",1],[22,200,396,80,"100 ns",2]],
        sps:[[12,8,417,91,"A / B",0],[12,100,417,68,lang("상대 지연","Relative delay"),1],[12,178,417,101,"50 ns",2]],
        lhc:[[9,9,200,268,lang("주입과 자석","Injection and magnets"),0],[211,8,216,151,"Bρ",0],[211,162,216,117,"82 / 208",0]]
      };
      for(const [x,y,w,h,name,index] of parts[id])box(x,y,w,h,name,s.notes[index]);
      if(id==="foil"||id==="strip")box(12,216,415,62,lang("남은 전자","Remaining electrons"),s.intro);
      if(id==="lhc"){
        box(9,10,196,152,"TI2 / TI8",lang("두 이송선이 SPS에서 나온 납 핵을 LHC로 보냅니다. 두 빔은 서로 반대 방향으로 순환할 수 있도록 서로 다른 지점에 주입됩니다.","Two lines transfer lead nuclei from the SPS to the LHC. They inject the beams at different points so they circulate in opposite directions."));
        box(211,8,216,151,"Bρ",lang("고정된 궤도 반경 ρ에서 운동량 p를 높이려면 자기장 B도 높여야 합니다. 에너지는 RF 공동의 전기장이 공급하고 자석은 진행 방향을 바꿉니다.","At fixed bending radius ρ, higher momentum p requires a larger field B. RF cavities add energy while magnets change direction."));
      }
    }else if(id==="dump"){
      box(12,7,416,142,lang("빔 허가","Beam permit"),leadDump.notes[0]);
      box(145,31,144,116,"3 µs",leadDump.key);
      for(const [i,name] of ["MKD","MSD","MKB"].entries())box(46+i*79,156,78,117,name,leadDump.notes[i===2?2:1]);
      inspect.circle(c,363,210,54,"TDE",leadDump.notes[2]);
    }else if(id==="trigger"&&ip!==5){
      const name=ports[port][0], data=leadReadout[name];
      if(state.focused){
        const i=Math.floor(state.phase);
        box(13,9,414,193,flows[name].labels[i],flows[name].notes[i]);
      }else{
        data.notes.slice(0,2).forEach((note,i)=>box(...[[15,9,260,187],[276,9,152,187]][i],data.topics[i],note));
      }
    }
  }

  function layers(c,cx,cy){
    const items=[
      [0,64,lang("실리콘 트래커","Silicon tracker"),lang("하전 입자가 실리콘 층을 지나며 전하를 남깁니다. 여러 층의 측정 위치인 히트를 연결해 자기장 속 곡률과 횡운동량을 추정합니다. 칼만 필터 보기에서 히트 선택 과정을 따라가세요.","Charged particles release charge in the silicon layers. Fits to their measured positions give curvature and transverse momentum. Open Kalman filter to follow hit selection.")],
      [64,79,"ECAL",lang("전자와 광자가 전자기 샤워를 만듭니다. 여러 결정에 나뉘어 남은 에너지를 묶고 안쪽 궤적과 비교해 입자를 구별합니다.","Electrons and photons generate electromagnetic showers. Energy deposits across crystals are clustered and compared with inner tracks to help separate the two.")],
      [79,95,"HCAL",lang("강입자는 흡수체의 원자핵과 반응해 샤워를 만듭니다. 에너지 침적과 연결되는 궤적이 있는지 확인해 중성 강입자 후보를 구별합니다.","Hadrons interact with nuclei in the absorber to form showers. Association with a charged track helps distinguish neutral hadron candidates.")],
      [95,105,lang("솔레노이드 · 3.8 T","Solenoid · 3.8 T"),lang("초전도 코일이 강한 축 방향 자기장을 만듭니다. 같은 전하량이라면 횡운동량이 작을수록 궤적이 더 많이 휩니다.","The superconducting coil creates a strong axial magnetic field. At fixed charge magnitude, tracks with less transverse momentum curve more strongly.")],
      [105,126,lang("뮤온 검출기","Muon chambers"),lang("뮤온은 열량계에 비교적 적은 에너지만 남기고 바깥까지 도달합니다. 뮤온 검출기의 짧은 궤적과 안쪽 트래커의 궤적을 비교합니다.","Muons can reach the outer chambers while depositing little calorimeter energy. Short outer segments are compared with inner tracks.")]
    ];
    items.forEach(([a,b,name,body],i)=>{
      const ring=new Path2D();
      ring.arc(cx,cy,b,0,tau);
      if(a){ring.moveTo(cx+a,cy);ring.arc(cx,cy,a,0,tau);}
      inspect.region(c,ring,name,body);
      if(i!==3)inspect.box(c,289,61+52*(i===4?3:i),148,48,name,body);
    });
  }

  // Local scalar projection for teaching the update, not a CMS track fit.
  // P and R are variances in the same arbitrary transverse coordinate.
  function kalmanView(c,phase){
    const step=Math.floor(phase), f=phase-step;
    const {notes}=flows.kalman;
    const P=9,R=4,K=P/(P+R), residual=6, rejected=-14, corrected=K*residual;
    const chi2=r=>(r*r/(P+R)).toFixed(2);
    const predicted=114, y=predicted-4*residual, fit=predicted-4*corrected;
    const names=[
      lang("시드 · 초기 방향","Seed · initial direction"),
      lang("전파 · 예측 분산 P","Propagation · variance P"),
      lang("잔차와 히트 선택","Residual and hit selection"),
      lang("칼만 이득 K","Kalman gain K"),
      lang("궤적 재적합","Track refit")
    ];
    names.forEach((name,i)=>{
      inspect.box(c,2+88*i,3,84,45,name,notes[i],()=>chooseStep(i));
    });
    const xs=[36,100,164,235,315,399], hits=[188,155,131,y,91,102];
    const seed=xs.slice(0,3).map((x,i)=>[x,hits[i]]);
    const all=[...seed,[235,fit],[315,92],[399,101]];
    xs.forEach((x,i)=>{
      stroke(c,x,62,x,207,line);
      for(const v of [67+(i*47)%119,204-(i*27)%95]){
        if(Math.abs(v-hits[i])>21&&i!==3)orbit(c,x,v,2.7,2.7,line,1);
      }
      disc(c,x,hits[i],4,i<3?cyan:amber);
    });
    const other=predicted-4*rejected;
    orbit(c,235,other,4,4,amber,2);
    traced(c,seed,cyan,2.3);
    if(step===0)particle(c,36+128*f,mix(188,131,f)-19*f*(1-f),4,white);
    c.setLineDash([4,4]);
    traced(c,[[164,131],[235,predicted]],cyan,1.6);
    c.setLineDash([]);
    if(step===1)particle(c,164+71*f,mix(131,predicted,f),4,cyan);
    const weight=step<3?0:step===3?Math.min(1,f*1.5):1;
    const sigma=4*Math.sqrt(P*(1-K*weight));
    const center=mix(predicted,fit,weight);
    stroke(c,235,center-sigma,235,center+sigma,cyan,3);
    for(const sign of [-1,1])stroke(c,229,center+sign*sigma,241,center+sign*sigma,cyan,2);
    orbit(c,235,predicted,4,4,cyan,1.7);
    if(step>=2){
      const near=step===2?Math.min(1,2*f):1;
      const far=step===2?clamp(2*f-1,0,1):1;
      stroke(c,251,predicted,251,mix(predicted,y,near),amber,2);
      stroke(c,251,predicted,251,mix(predicted,other,far),muted,1.5);
      if(step===2)particle(c,251,f<.5?mix(predicted,y,near):mix(predicted,other,far),3,white);
      text(c,"r = +6",262,110,amber,15,"left");
      text(c,"−14",253,other,muted,15,"left");
      if(far>.7)for(const d of [-1,1])stroke(c,229,other+d*6,241,other-d*6,muted,2);
    }
    if(step>=3){
      traced(c,[[164,131],[235,center]],cyan,2.4);
      disc(c,235,center,4,white);
    }
    if(step===4){
      traced(c,all,cyan,2.4);
      const u=5*(1-f),i=Math.min(4,Math.floor(u));
      particle(c,mix(xs[i],xs[i+1],u-i),mix(all[i][1],all[i+1][1],u-i),4,white);
    }
    const lines=[
      [lang("세 히트로 시작","Seed from three hits"),lang("점 → 방향과 곡률","Hits → direction and curvature")],
      [lang("다음 층의 위치 예측","Predict the next crossing"),"P = 9   ·   R = 4"],
      ["χ² = r² / (P + R)",chi2(residual)+" < 9   /   "+chi2(rejected)+" > 9"],
      ["K = P / (P + R) = "+K.toFixed(2),"Δx = K × 6 = +"+corrected.toFixed(2)],
      [lang("바깥층에서 안쪽으로","From outer to inner layers"),lang("전체 히트로 궤적 보정","Refit with all selected hits")]
    ];
    text(c,lines[step][0],220,231,white,18);
    text(c,lines[step][1],220,263,cyan,17);
    inspect.box(c,16,57,167,152,names[0],notes[0]);
    inspect.box(c,184,57,38,152,names[1],notes[1]);
    inspect.box(c,223,57,55,152,names[2],notes[2]);
    inspect.box(c,224,88,22,42,names[3],notes[3]);
    inspect.box(c,282,57,137,152,names[4],notes[4]);
    inspect.box(c,28,215,384,64,names[step],notes[step]);
  }

  const views={trigger,reco,dump,source,linac,foil,leir,ps,strip:foil,sps,lhc,ip:collision};
  function draw(id,t,state,ip){
    const plate=drawing(byId("ionView"),440,288);
    if(!plate)return;
    labelFloor=Math.min(18.5,13/plate.cssScale);
    // Start reduced-motion previews on the result, not an empty or unsplit ring.
    // Once playback has started, pausing always holds the exact current frame.
    if(t===0&&paused){
      if(id==="leir")t=4.5;
      if(id==="dump")t=6.6;
      if(id==="ps"||id==="sps")t=3.2;
    }
    ({cyan,amber,ion,line,muted,field,white,surface,rail}=ink);
    inspect.begin(plate.context);
    views[id](plate.context,t,state,ip);
    if(!state.station)register(plate.context,id,state,ip);
    inspect.finish(plate.context);
  }
  return {setting,draw,flows,flowPhase};
})();
