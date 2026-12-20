"use strict";

// Diagrams use the same simulation clock as the map, not independent timers.
// Only the geometry in these drawings is schematic. Readouts and drawings
// use the same setting, including when playback is stopped.
const leadDiagrams=(()=>{
  const {cyan,amber,ion,line,muted,field,white,surface,rail}=ink;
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

  function text(c,s,x,y,color=white,size=16,align="center"){
    label(c,s,x,y,{color,size,align});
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

  function lhc(c,t,{v,proton,perNucleon}){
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
  function pipeline(c,t,y,labels,accepted=true){
    const dx=352/(labels.length-1);
    const x=44+352*frac(t/5);
    for(let i=0;i<labels.length;i++){
      const px=44+i*dx;
      const color=x>=px?cyan:muted;
      if(!accepted&&i===labels.length-1){
        text(c,"×",px-dx/2,y,amber,23);
        text(c,labels[i],px,y+28,muted,16);
        orbit(c,px,y,5,5,line,2);
        continue;
      }
      if(i){
        stroke(c,px-dx+8,y,px-11,y,line,2);
        arrow(c,px-10,y,0,muted,6);
      }
      orbit(c,px,y,5,5,color,2);
      text(c,labels[i],px,y+28,white,16);
    }
    if(accepted||x<396-dx)particle(c,x,y,4,cyan);
  }

  function cmsReadout(c,t,{inputs,match}){
    text(c,lang("L1 승인 후 · 단일 경로","After L1 accept · one path"),220,20);
    pipeline(c,t,62,["L1",lang("판독","Read"),lang("조립","Build"),"HLT",lang("저장","Store")],match);
    // Fragments from one crossing merge at the event builder.
    for(const d of [-1,1]){
      const f=frac(t/5);
      const y=62+16*d;
      traced(c,[[132,62],[149,y],[197,y],[220,62]],line);
      if(f>.25&&f<.5){
        const x=44+352*f;
        disc(c,x,62+16*d*Math.min(1,(x-132)/17,(220-x)/23),3,cyan);
      }
    }
    stroke(c,16,119,424,119);
    text(c,lang("최소 편향 조건","Minimum bias")+" · PbPb 2023",220,141,white);
    ["HF−","HF+","ZDC ≥ 1 n"].forEach((name,i)=>{
      const y=179+38*i, color=inputs[i]?cyan:muted;
      text(c,name,112,y,color,17,"right");
      const path=[[130,y],[223,y],[260,217]];
      traced(c,path,color,inputs[i]?2:1);
      if(inputs[i])particle(c,130+93*frac(t/2),y,3,color);
      else text(c,"×",146,y,amber,24);
    });
    const color=match?cyan:amber;
    stroke(c,260,217,333,217,color,2);
    disc(c,260,217,25,surface);
    orbit(c,260,217,25,25,color,1.8);
    text(c,"AND",260,217,white,17);
    text(c,match?lang("통과","Pass"):lang("불충족","No match"),376,217,color,16);
  }

  function trigger(c,t,state,ip){
    if(ip===5)return cmsReadout(c,t,state);
    if(ip===1){
      text(c,lang("L1 · 후보 방향","L1 · Candidate direction"),220,21);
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
      const f=frac(t/5)*4, i=Math.floor(f);
      particle(c,mix(box[i][0],box[i+1][0],f-i),mix(box[i][1],box[i+1][1],f-i),4,cyan);
      pipeline(c,t,230,["L1",lang("판독","Readout"),"HLT",lang("저장","Store")]);
    }else if(ip===8){
      text(c,lang("신호로부터 궤적 재구성","From hits to tracks"),220,21);
      for(let i=0;i<7;i++)stroke(c,58+i*54,52,58+i*54,184);
      for(const d of [-1,1]){
        const hits=Array.from({length:7},(_,i)=>[58+i*54,108+d*(5+i*4+i*i*.85)]);
        const color=d===1?amber:cyan;
        traced(c,hits,color,1.6);
        const f=frac(t/3)*6, i=Math.floor(f);
        for(const [x,y] of hits)disc(c,x,y,4,color);
        particle(c,58+54*f,mix(hits[i][1],hits[i+1][1],f-i),4,white);
      }
      text(c,"GPU",44,202,cyan);
      text(c,"CPU",279,202,cyan);
      pipeline(c,t,230,["HLT1",lang("버퍼","Buffer"),"HLT2",lang("저장","Store")]);
    }else{
      text(c,lang("TPC · 연속 판독","TPC · Continuous readout"),220,21);
      // Two abstract readout channels. Time frames cut the stream,
      // not the individual pulse groups or nuclear interactions.
      const x=37+366*frac(t/6);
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
      pipeline(c,t,230,["TPC","GPU",lang("압축","Compress"),lang("디스크","Disk")]);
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

  const views={trigger,dump,source,linac,foil,leir,ps,strip:foil,sps,lhc,ip:collision};
  function draw(id,t,state,ip){
    const plate=drawing(byId("ionView"),440,288);
    if(!plate)return;
    // Start reduced-motion previews on the result, not an empty or unsplit ring.
    // Once playback has started, pausing always holds the exact current frame.
    if(t===0&&motion.reduced.matches){
      if(id==="leir")t=4.5;
      if(id==="dump")t=6.6;
      if(id==="trigger")t=4.2;
      if(id==="ps"||id==="sps")t=3.2;
    }
    views[id](plate.context,t,state,ip);
  }
  return {setting,draw};
})();
