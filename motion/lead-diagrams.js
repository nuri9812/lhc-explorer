"use strict";

// The proton journey shares the PS, SPS, LHC and collision views below.
// Diagrams use the same simulation clock as the map, not independent timers.
// Only the geometry in these drawings is schematic. Readouts and drawings
// use the same setting, including when playback is stopped.
const leadDiagrams=(()=>{
  let cyan,amber,ion,line,muted,field,white,surface,rail;
  const chargeName=q=>"Pb"+Array.from(String(q),n=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[n]).join("")+"⁺";
  function setting(id,value){
    const v=value/100;
    switch(id){
      case "source": return {q:28+Math.round(v*2)};
      case "linac": {
        const phase=(v-.5)*180;
        const gain=Math.cos(phase*Math.PI/180);
        return {phase,gain,flight:transit(gain)};
      }
      case "foil":
      case "strip": {
        const first=id==="foil", initial=first?29:54, final=first?54:82;
        const lost=Math.round((final-initial)*v);
        return {first,initial,final,lost,q:initial+lost};
      }
      case "leir": return {cooling:v};
      case "sps": return {delay:50*v};
      case "lhc": {
        const proton=mix(injection,6.8,v);
        return {v,proton,perNucleon:proton*82/208};
      }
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

  // Cross sections are in drawing units. The clock deliberately stretches the
  // process being taught (capture, extraction, etc.), not the speed of light.
  const unit=x=>clamp(x,0,1);
  function ease(x){
    const u=unit(x);
    return u*u*(3-2*u);
  }
  const ramp=(t,start,end)=>ease((t-start)/(end-start));
  const cycle=(t,period)=>frac(t/period)*period;
  const turnsPerSecond=1/8;
  const slots=[0,.16,.32,.48]; // fractions of one sector, four example bunches
  const sectorTime=1/(8*turnsPerSecond);
  function rect(c,x,y,w,h,color,fill="22"){
    c.fillStyle=color+fill;
    c.fillRect(x,y,w,h);
    c.strokeStyle=color;
    c.lineWidth=1;
    c.strokeRect(x,y,w,h);
  }
  function pipe(c,x1,x2,y,r){
    stroke(c,x1,y,x2,y,rail,2*r);
    for(const side of [-1,1])stroke(c,x1,y+r*side,x2,y+r*side,line,1);
  }
  function coil(c,x,y,w,h,color){
    for(const side of [-1,1]){
      const top=y+side*10-(side<0?h:0);
      rect(c,x,top,w,h,color,"42");
      for(let i=4;i<w-1;i+=5)stroke(c,x+i,top+1,x+i,top+h-1,color+"a0",1.2);
    }
  }
  function guide(c,x,y,x2,y2,color=muted){
    stroke(c,x,y,x2,y2,color,1.5);
    arrow(c,x2,y2,Math.atan2(y2-y,x2-x),color,6);
  }
  // Each chart reserves a margin for its numbered notes, including on mobile.
  function note(c,x,y,w,h,anchor,title,body){
    const p=new Path2D();
    p.rect(x,y,w,h);
    inspect.region(c,p,title,body,null,null,anchor);
  }
  function source(c,t,{q}){
    text(c,"Pb + O₂  /  ECR",101,22);
    text(c,lang("분석 자석","Analyser"),276,22);
    const y=117;
    // Microwave feed, magnetic confinement coils, chamber and extraction slit.
    rect(c,23,60,141,114,line);
    rect(c,32,70,123,94,field,"0f");
    for(const s of [-1,1]){
      for(const x of [31,48,124,141])rect(c,x,s<0?47:162,12,25,field,"52");
      for(const x of [170,189]){
        const dy=s<0?-45:10;
        rect(c,x,y+dy,5,35,x===170?ion:muted);
      }
    }
    stroke(c,12,95,60,95,line,17);
    wave(c,9,75,95,5,t*1.2,4,field);
    for(let k=0;k<4;k++)orbit(c,95,117,53,11+k*9,field+"50");
    for(let i=0;i<11;i++){
      const a=t*.8+i*4, x=97+Math.cos(a)*(18+i*3), py=y+Math.sin(a)*(13+i*2);
      disc(c,x,py,3.5,ion);
      const phase=frac(t*.85+i*.21), angle=5*i+phase*10;
      particle(c,x+(7+phase*8)*Math.cos(angle),py+7*Math.sin(angle),1.8,amber);
    }
    guide(c,171,95,200,95,cyan);
    rect(c,211,47,104,139,field,"15");
    for(let row=0;row<5;row++)for(let j=0;j<4;j++){
      const x=224+j*25,py=61+row*27;
      orbit(c,x,py,4,4,field+"85");
      disc(c,x,py,1,field);
    }
    for(const side of [-1,1])rect(c,340,y+(side<0?-70:11),8,59,muted,"56");
    // A change of analyser field brings a different q onto the exit axis.
    for(const charge of [28,29,30]){
      const pass=q===charge, color=pass?cyan:muted;
      const dy=(q-charge)*27;
      const at=u=>[118+u*(pass?290:220),y+dy*Math.pow(unit((118+u*(pass?290:220)-206)/132),2)];
      const points=Array.from({length:40},(_,k)=>at(k/39));
      traced(c,points,color+"9a",pass?2:1);
      for(let i=0;i<3;i++){
        const u=frac(t*.48+i/3+.107*charge);
        particle(c,...at(u),pass?3.5:2.3,color);
        if(!pass&&u>.94)orbit(c,340,y+dy,4,4,amber);
      }
    }
    text(c,"+"+q,386,93,cyan,18);
    guide(c,365,135,415,135,cyan);
    text(c,lang("마이크로파","Microwaves"),94,205,field);
    text(c,"Bρ = p / q",288,205,muted);
    stroke(c,15,225,425,225,line);
    text(c,"82 p⁺ + "+(82-q)+" e⁻  →  "+chargeName(q),207,253,cyan,18);
  }

  // RFQ: continuous emission converges to a sequence of bunches. In the
  // drift section only a gap gives a kick. At nominal phase each following
  // gap takes one equal beat to reach despite the increasing cell length.
  const cells=[146,170,201,239,284,336,395];
  function transit(gain){
    const time=[0], velocity=[24];
    for(let i=1;i<cells.length;i++){
      const speed=24+7*(i-1)*gain;
      velocity[i]=speed;
      time[i]=time[i-1]+(cells[i]-cells[i-1])/speed;
    }
    return {time,velocity};
  }
  function linac(c,t,{phase,gain,flight}){
    const y=102, beat=t*1.75;
    text(c,lang("RFQ · 집속","RFQ focus"),76,20);
    text(c,lang("가속 틈","RF gaps"),272,20);
    for(const side of [-1,1]){
      const edge=Array.from({length:100},(_,i)=>{
        const u=i/99;
        return [16+117*u,y+side*(41-27*u+3*Math.sin(u*34))];
      });
      traced(c,edge,line,6);
      traced(c,edge,muted,1);
    }
    for(let i=1;i<cells.length;i++){
      const a=cells[i-1]+3,b=cells[i]-3;
      for(const s of [-1,1]){
        const top=y+s*23-6;
        rect(c,a,top,b-a,12,field,"85");
        stroke(c,a+3,top+3,b-3,top+3,field,1.5);
        stroke(c,(a+b)/2,top+6+s*6,(a+b)/2,top+6+s*14,field,2);
      }
      if(i===2||i===6)measure(c,a-3,b+3,146,muted);
      if(i===cells.length-1)continue;
      const gap=cells[i], rf=Math.cos(tau*(beat-flight.time[i])+phase*Math.PI/180);
      c.save();
      c.globalAlpha=.15+.75*Math.abs(rf);
      stroke(c,gap,y-28,gap,y+28,amber,6);
      c.restore();
      if(Math.abs(rf)>.12)guide(c,gap-rf*9,54,gap+rf*9,54,amber);
    }
    for(let n=-6;n<=Math.ceil(flight.time.at(-1));n++){
      const age=n+frac(beat);
      if(age<0){
        for(let i=0;i<8;i++){
          const u=(age+5)/5;
          const x=16+130*u+(i-3.5)*mix(3.4,1.2,ease(u));
          if(x>13&&x<147)disc(c,x,y+Math.sin(2*i+n*4)*mix(27,3.4,ease(u)),2.3,cyan);
        }
      }else{
        const k=flight.time.findIndex(v=>v>age);
        if(k!==-1)packet(c,cells[k-1]+flight.velocity[k]*(age-flight.time[k-1]),y,cyan,1.05);
      }
    }
    text(c,lang("속도 증가 → 틈 간격 증가","Faster ions → longer cells"),213,167,muted,15);
    axis(c,18,226,253);
    const points=Array.from({length:81},(_,i)=>[35+i*2.1,253-54*Math.sin(Math.PI*i/80)]);
    traced(c,points,field,2);
    const x=119+phase*84/90;
    stroke(c,x,253,x,253-gain*54,amber,2);
    particle(c,x,253-gain*54,4,amber);
    for(const [a,b] of [[35,"−90°"],[119,"0°"],[203,"90°"]])text(c,b,a,272,muted,14);
    text(c,"φ = "+Math.round(phase)+"°",324,215,amber,19);
    text(c,"ΔK/qV = "+gain.toFixed(2),324,246,cyan,18);
  }

  function foil(c,t,{initial,q,lost,first}){
    const y=119;
    text(c,chargeName(initial),83,22,ion,18);
    text(c,first?lang("박막 1","Foil 1"):lang("박막 2","Foil 2"),220,22);
    text(c,chargeName(q),349,22,cyan,18);
    pipe(c,16,424,y,12);
    const sheet=[[227,42],[236,42],[213,194],[204,194]];
    traced(c,sheet,field,1.6,true);
    c.fillStyle=field+"55"; c.fill();
    for(let i=0;i<18;i++)stroke(c,227-i*1.3,44+i*8.3,235-i*1.3,48+i*8.3,field,1);
    // Magnified electron inventory. These rings are counters, not orbitals.
    for(const [x,charge,color] of [[86,initial,ion],[354,q,cyan]]){
      const count=82-charge;
      orbit(c,x,72,36,26,line);
      for(let k=0;k<count;k++){
        const radius=k<21?17:25, a=t*.5+tau*(k<21?k/21:(k-21)/32);
        disc(c,x+radius*1.35*Math.cos(a),72+radius*Math.sin(a),1.85,amber);
      }
      particle(c,x,72,7,color);
      stroke(c,x,98,x,106,muted);
      text(c,count+" e⁻",x,155,amber);
    }
    for(let j=0;j<4;j++){
      const u=frac(t*.32+j*.25), x=16+408*u;
      packet(c,x,y,x<220?ion:cyan);
      if(u<.5||u>.74||!lost)continue;
      const e=(u-.5)/.24;
      c.save(); c.globalAlpha=1-e*e;
      for(let k=0;k<lost;k++){
        const d=k%2?-1:1, a=k*2.4;
        const dx=48+Math.cos(a)*54,dy=d*(30+37*(1+Math.sin(a))*.5);
        stroke(c,220+dx*e*.78,y+dy*e*.78,220+dx*e,y+dy*e,amber+"88");
        disc(c,220+dx*e,y+dy*e,1.75,amber);
      }
      c.restore();
    }
    text(c,lang("제거 ","Lost ")+lost+" e⁻",220,212,amber,17);
    text(c,lang("자기 강성","Rigidity")+"   Bρ₂ / Bρ₁ = "+(initial/q).toFixed(3),214,257,white);
    stroke(c,42,235,398,235,line,3);
    stroke(c,42,235,42+356*initial/q,235,cyan,3);
  }

  // A race track with two straight sections of equal length. The cooler
  // follows exactly the same arc-length clock as the co-propagating ions.
  const straight=218, radius=50, perimeter=2*(straight+Math.PI*radius);
  function track(turn,dy=0){
    const a=frac(turn)*perimeter, r=radius+dy;
    if(a<straight)return [111+a,110-r];
    if(a<perimeter/2){
      const angle=(a-straight)/radius-Math.PI/2;
      return [329+r*Math.cos(angle),110+r*Math.sin(angle)];
    }
    if(a<perimeter/2+straight)return [329-(a-perimeter/2),110+r];
    const angle=(a-perimeter/2-straight)/radius+Math.PI/2;
    return [111+r*Math.cos(angle),110+r*Math.sin(angle)];
  }
  function leirState(t,cooling){
    const now=cycle(t,9);
    const capture=ramp(now,5.05,6.55);
    const energy=ramp(now,6.55,8.6);
    // Integral of smoothstep: continuous position and velocity through the ramp.
    const u=unit((now-6.55)/2.05);
    const extra=2.05*(u**3-.5*u**4)+Math.max(0,now-8.6);
    const turn=now*.31+extra*.29;
    const width=1-.89*cooling*ramp(now,.4,5);
    return {now,turn,width,capture,energy,pulses:Math.min(7,Math.floor(now/.7))};
  }
  // Use the same injection offset and nearest RF bucket on both canvases.
  function leirPosition(turn,capture,j,age,i){
    const start=-(j+1)*.7*.31+Math.min(age*.46,1)*(i/16-.5)*.8;
    const bucket=Math.round(start*2)*.5;
    return turn+mix(start,bucket+.009*Math.sin(i*5+j),capture);
  }
  function leir(c,t,{cooling}){
    const {now,turn,capture,energy,pulses,width}=leirState(t,cooling);
    text(c,"Linac3  "+pulses+"/7",85,20);
    text(c,now<5.05?lang("축적","Accumulation"):now<6.55?lang("RF 포획","RF capture"):lang("가속","Ramp"),308,20,white);
    const loop=Array.from({length:161},(_,i)=>track(i/160));
    traced(c,loop,rail,18);
    for(const d of [-10,10])traced(c,loop.map((_,i)=>track(i/160,d)),line,1.3);
    for(const side of [-1,1]){
      for(const i of [-1,0,1]){
        c.save();c.translate(side<0?111:329,110);
        c.rotate(i*.61);
        rect(c,side*50-8,-11,16,22,field,"44");
        c.restore();
      }
    }
    stroke(c,12,60,111,60,line,2);
    guide(c,73,47,108,47);
    // Count a pulse on arrival, not on launch.
    if(pulses<7)packet(c,mix(12,111,now/.7-pulses),60,cyan);
    coil(c,241,60,60,9,capture?amber:field);
    text(c,"RF",270,91,capture?amber:muted,14);
    for(const x of [128,171,214,257])coil(c,x,160,38,7,field);
    traced(c,[[327,187],[300,160],[135,160],[108,187]],amber+"90",1.5);
    // Electron beam enters and leaves via the angled solenoids.
    for(let i=0;i<17;i++){
      const a=frac(turn*perimeter/210+i/17);
      const x=322-210*a;
      const y=160+Math.max(0,Math.abs(x-217)-82);
      disc(c,x,y+4*Math.sin(i*7),2,amber);
    }
    guide(c,243,187,197,187,amber);
    text(c,"e⁻",167,188,amber,14);
    for(let j=0;j<pulses;j++){
      const age=now-.7*(j+1);
      const spread=13*(1-.89*cooling*ramp(age,0,2));
      for(let i=0;i<16;i++){
        const u=leirPosition(turn,capture,j,age,i);
        disc(c,...track(u,spread*Math.sin(i*9+j*17)),2.35,cyan);
      }
    }
    text(c,now<6.55?lang("전자 냉각","Cooling"):(4.2+67.8*energy).toFixed(1)+" MeV/u",203,115,cyan);
    // Transverse distribution before/after cooling.
    for(const [x,w] of [[84,1],[359,width]]){
      stroke(c,x-52,241,x+52,241,line);
      stroke(c,x,211,x,271,line);
      orbit(c,x,241,44*w,26*w,muted);
      for(let i=1;i<48;i++){
        const a=i*2.4+t*.36, r=w*Math.sqrt(i/48);
        disc(c,x+41*r*Math.cos(a),241+24*r*Math.sin(a),1.7,cyan);
      }
    }
    guide(c,157,228,278,228,cyan);
    text(c,lang("빔 폭","Spread")+" ×"+width.toFixed(2),218,253,muted,15);
  }

  function psState(t){
    const now=cycle(t,7);
    return {now,split:ramp(now,1.45,4.3),energy:ramp(now,.3,5.9)};
  }
  // Interpolate between RF harmonics. Keep a fixed sample of particles as
  // each parent bucket divides, so a split does not create particles.
  function psBuckets(t,limit){
    const {now,split,energy}=psState(t);
    const counts=limit?[1,3,6,12]:[2,4];
    const last=limit?counts.indexOf(limit):1;
    const u=limit?unit((now-.65)/4.95)*last:split;
    const step=Math.min(Math.floor(u)+1,last);
    const a=counts[Math.max(0,step-1)], b=counts[step];
    const f=limit?ease(u-step+1):split;
    const center=(i,n)=>32+376*(i+.5)/n;
    const centers=Array.from({length:b},(_,i)=>
      mix(center(Math.floor(i*a/b),a),center(i,b),f));
    return {now,energy,a,b,f,centers};
  }
  function ps(c,t,{split:limit}={}){
    const {now,energy,a,b,f,centers}=psBuckets(t,limit);
    const pitch=mix(376/a,376/b,f);
    const width=mix(46/a,46/b,f);
    text(c,lang("RF 전압","RF voltage"),82,19);
    text(c,limit?(2+23*energy).toFixed(1)+" GeV":(.072+5.828*energy).toFixed(2)+" GeV/u",286,19,cyan);
    const baseline=limit?237:246;
    const wells=[],profile=[],voltage=[];
    for(let x=32;x<=408;x++){
      const angle=tau*(x-32)/376;
      const potential=-mix(Math.cos(a*angle),Math.cos(b*angle),f);
      wells.push([x,123+32*potential]);
      voltage.push([x,59+22*mix(Math.sin(a*angle),Math.sin(b*angle),f)]);
      let sum=0;
      for(const center of centers){
        const z=(x-center)/width;
        sum+=Math.exp(-.5*z*z)*46/(b*width);
      }
      profile.push([x,baseline-32*sum]);
    }
    axis(c,22,55,59);
    stroke(c,32,59,408,59,line);
    traced(c,voltage,field,1.8);
    traced(c,wells,muted,2);
    const samples=limit?144:128;
    for(let k=0;k<samples;k++){
      const i=Math.floor(k*b/samples);
      const angle=k*2.4+now*2.3, r=Math.sqrt(((k*53)%samples+1)/samples);
      const x=centers[i]+.22*pitch*r*Math.cos(angle);
      const base=wells[clamp(Math.round(x)-32,0,376)][1];
      disc(c,x,base-3-13*(1+r*Math.sin(angle)),b>6?1.5:2,i%2?cyan:ion);
    }
    const sequence=limit?[1,3,6,12].filter(n=>n<=limit).join(" → "):"2 → 4";
    text(c,lang("번치 분할","Split")+"   "+sequence,216,185,white,16);
    axis(c,25,420,baseline);
    traced(c,profile,cyan,2);
    c.fillStyle=cyan+"24";c.fill();
    if(limit){
      psTimeTicks(c,32,408,baseline,Math.max(14,labelFloor));
      text(c,lang("도착 시간 (ns)","Arrival time (ns)"),220,277,muted,14);
      if(b===12 && f>.96){
        measure(c,centers[0],centers[1],201,amber);
        text(c,"25 ns",64,183,amber,14);
      }
    }else{
      if(f>.96 && b===4){
        measure(c,centers[0],centers[1],260,amber);
        text(c,"100 ns",(centers[0]+centers[1])/2,275,amber,14);
      }
      text(c,lang("도착 시간","Arrival time"),333,267,muted,14);
    }
  }

  function spsState(t,delay){
    const now=cycle(t,8);
    const slip=ramp(now,1.1,4.05), merge=ramp(now,4.1,5.35);
    return {now,slip,merge,shift:delay*slip,energy:ramp(now,5.35,7.6)};
  }
  // Protons occupy consecutive batches. No lead-ion phase slip is applied.
  // Compare predicted arrivals in the receiving machine's time frame.
  // Offsets are illustrative. Both bunches get the same timing correction.
  function protonSpsState(t,snapshot){
    const now=[cycle(t,16),1,5,8,12,13.8][snapshot];
    const spsError=2*(1-ramp(now,1.5,4.4));
    const lhcError=-(1-ramp(now,8.4,11.5));
    const energy=25+425*ramp(now,5.2,7.4);
    const step=now<4.4?0:now<7.4?1:now<11.5?2:now<12.5?3:4;
    return {now,spsError,lhcError,energy,step};
  }
  function protonSps(c,{spsError,lhcError,step}){
    const left=75, right=365, scale=(right-left)/25;
    // The two LHC rows compare separate extraction cycles at the same RF phase.
    function row(y,name,count,error,visible,color){
      const pitch=(right-left)/count;
      const titleY=count===1?12:y-25;
      text(c,name,27,titleY,color,16,"left");
      text(c,count===1?lang("도착 시간 (ns)","Arrival time (ns)"):count+" × "+25/count+" ns",385,titleY,muted,16,"right");
      if(count===1){
        for(let ns=0;ns<=25;ns+=5){
          const x=left+ns*scale;
          text(c,String(ns),x,y-21,muted,14);
          if(ns>0 && ns<25)stroke(c,x,y-5,x,y+5,muted);
        }
      }
      axis(c,26,414,y);
      for(let i=0;i<=count;i++){
        const target=i===0||i===count;
        orbit(c,left+i*pitch,y,10,10,target?color:muted,target?2:1);
      }
      if(!visible)return;
      for(const x of [left,right]){
        const pos=x+error*scale;
        if(error)stroke(c,x,y,pos,y,color,2);
        particle(c,pos,y,5,color);
      }
    }
    row(54,"PS   · 40 MHz",1,0,true,white);
    row(108,"SPS  · 200 MHz",5,spsError,true,white);
    row(161,"TI2 → P2 · LHC B1",10,lhcError,step>=2,cyan);
    row(214,"TI8 → P8 · LHC B2",10,lhcError,step>=2,amber);
    text(c,"LHC · 400 MHz",32,237,muted,14,"left");
    text(c,lang("도착 시간 →","Arrival time →"),405,237,muted,14,"right");
    const error=step<2?spsError:lhcError;
    const delta=Math.round(error*100)/100;
    const status=step===4?lang("추출","Extraction"):step===1?lang("SPS 포획","SPS capture"):step===3?lang("위상 고정","Phase locked"):step===0?"PS → SPS":"SPS → LHC";
    text(c,status+"   Δt = "+(delta>0?"+":"")+delta.toFixed(2)+" ns",220,265,white,17);
  }
  function sps(c,t,{delay,snapshot}){
    if(snapshot!==undefined)return protonSps(c,protonSpsState(t,snapshot));
    const {now,shift,merge,energy}=spsState(t,delay);
    const ready=delay===50, pitch=88, offset=shift*pitch/100;
    const moving=merge>0&&merge<1;
    const action=ready?lang("RF 재포획","RF recapture"):lang("간격 비교","Compare gaps");
    text(c,moving?action:lang("두 번치 열","Two trains"),92,20);
    text(c,"Δt = "+shift.toFixed(1)+" ns",294,20,amber);
    for(const [i,color] of [cyan,amber].entries()){
      const y=63+i*42;
      stroke(c,46,y,406,y,line);
      text(c,i?"B":"A",24,y,color);
      for(let j=0;j<4;j++){
        const x=64+j*pitch+i*offset;
        const gx=64+j*pitch+i*pitch/2;
        orbit(c,gx,199,10,15,line);
        c.setLineDash([3,4]);
        stroke(c,x,y,x,199,color+"69",1);
        c.setLineDash([]);
        // The top row retains the input positions, not a second set of ions.
        if(merge>0)orbit(c,x,y,9,5,color+"80");
        const split=(i?1:-1)*unit(1-offset/20)*6;
        packet(c,x,mix(y,199+split,merge),color);
      }
    }
    measure(c,64,152,43,muted);
    text(c,"100 ns",216,44,muted,14);
    const title=merge===0?lang("상대 위상 이동","Phase slip"):
      !ready?lang("미정렬 · 포획 전","Misaligned · no capture"):
      lang("가속","Ramp")+"  "+(5.9+170.6*energy).toFixed(1)+" GeV/u";
    if(!moving)text(c,title,216,151,white);
    axis(c,25,415,199);
    measure(c,64,64+offset,226,amber);
    measure(c,64+offset,152,226,cyan);
    text(c,shift.toFixed(1)+" / "+(100-shift).toFixed(1)+" ns",111,254,muted,15);
    text(c,merge===1&&ready?lang("8번치 · 50 ns","8 @ 50 ns"):lang("4 + 4 입력","4 + 4 in"),312,254,merge===1&&ready?cyan:muted,15);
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


  // The slider supplies a ramp target. Field and momentum rise together;
  // the advance per turn does not scale with the (large) energy gain.
  const injection=0.450;
  function lhcState(t,target){
    const now=cycle(t,12);
    const u=ramp(now,4,10);
    const p=mix(injection,target,u);
    return {now,p,fieldFraction:p/6.8,perNucleon:p*82/208};
  }
  function injectionAge(now,i,j){
    return now-(1.22+i*1.55+j*.16);
  }
  function drawLhcMap(c,t,target){
    const {now,fieldFraction}=lhcState(t,target);
    for(const [i,beam] of injectionSites.entries()){
      for(let j=0;j<4;j++){
        const age=injectionAge(now,i,j);
        if(age< -1.1){
          particle(c,...atLoop(spsRoute,beam.spsExit+(age+1.1)/2.1),2.4,beam.color);
        }else if(age<0){
          particle(c,...transferRoutes[i].at(1+age/1.1),2.5,beam.color);
        }else{
          const u=beam.progress+beam.direction*age*turnsPerSecond;
          particle(c,...atLoop(lhcRoute,u,beam.direction*3),2.7,beam.color);
        }
      }
    }
    if(now>4){
      c.save();
      c.globalAlpha*=fieldFraction*.55;
      drawRoute(c,lhcRoute,ink.field,2.5);
      c.restore();
    }
  }
  function lhc(c,t,{proton,station,pp}){
    if(station)return stationView(c,t,station);
    const {now,p,fieldFraction,perNucleon}=lhcState(t,proton);
    const x=115,y=137;
    text(c,now<4?lang("순차 주입","Injection"):now<10&&proton>injection?lang("가속","Ramp"):lang("궤도 유지","Coasting"),107,20);
    text(c,"Bρ = p / q",318,20);
    for(const [i,d] of [1,-1].entries()){
      const r=i?66:80, color=i?amber:cyan;
      const entry=y-d*r;
      pipe(c,15,x,entry,4);
      orbit(c,x,y,r,r,line,1.6);
      text(c,i?"TI8":"TI2",38,entry-16*d,color,14);
      arrow(c,88,entry,0,color,6);
      for(let j=0;j<8;j++){
        const a=(j+.5)*tau/8;
        c.save();c.translate(x,y);c.rotate(a);
        c.globalAlpha=.28+.72*fieldFraction;
        rect(c,r-4,-14,8,28,field,"88");
        c.restore();
      }
      for(let j=0;j<4;j++){
        const age=injectionAge(now,i,j);
        if(age< -1.1)continue;
        if(age<0)particle(c,mix(15,x,1+age/1.1),entry,3.3,color);
        else{
          const a=d*(tau*age*turnsPerSecond-Math.PI/2);
          particle(c,x+r*Math.cos(a),y+r*Math.sin(a),3.4,color);
        }
      }
      arrow(c,x+r,y,d*Math.PI/2,color,6);
    }
    for(const s of [-1,1])rect(c,x+73*s-13,y-8,26,16,amber,"48");
    text(c,"RF",x,y-16,amber);
    text(c,"ρ = const",x,y+12,muted,14);
    // The gap in a dipole grows brighter, not wider.
    pipe(c,228,412,92,13);
    coil(c,242,92,151,20,field);
    for(let j=0;j<7;j++){
      const bx=254+21*j;
      c.save();c.globalAlpha=.24+.76*fieldFraction;
      orbit(c,bx,92,7,7,field);
      disc(c,bx,92,1+2*fieldFraction,field);
      c.restore();
    }
    text(c,"B / Bₘₐₓ  "+Math.round(fieldFraction*100)+"%",319,143,field,15);
    for(const [i,color] of [field,cyan].entries()){
      const base=173+36*i;
      text(c,i?"pₚ":"B",235,base,color);
      stroke(c,256,base,399,base,line,4);
      stroke(c,256,base,256+143*fieldFraction,base,color,5);
    }
    text(c,"pₚ = "+p.toFixed(3)+" TeV/c",116,249,white,15);
    if(pp){
      text(c,"E ≈ "+p.toFixed(3)+" TeV",319,249,cyan,16);
      text(c,lang("양성자 한 개당","Per proton"),319,273,muted,14);
      return;
    }
    text(c,"p/A = "+perNucleon.toFixed(3),322,249,cyan,16);
    text(c,"× 82/208",276,273,muted,14);
    text(c,"TeV/c",376,273,cyan,14);
  }

  // Four sparse example trains around the ring. Each sector has the same
  // clock, but odd IP offsets see the other half of the pattern.
  function crossing(t,ip){
    if(filling)return filling.crossing(ip);
    const period=2*sectorTime;
    const u=frac((t/sectorTime-(ip-1))/2)*2;
    const nearby=[];
    let flash=0;
    for(const offset of slots){
      const dt=(frac((u-offset+1)/2)*2-1)*sectorTime;
      if(Math.abs(dt)<period*.34){
        for(const beam of injectionSites)nearby.push({bunch:{beam},local:beam.direction*dt/(period*.34)});
      }
      if(dt>=0)flash=Math.max(flash,1-dt/.22);
    }
    return {nearby,flash};
  }

  // Keep the shared cross sections intact; the PbPb palette can change in place.
  const sections=new Map(Object.values(collisionExperiments).map(e=>{
    const layers=e.layers.map(layer=>{
      const role=Object.keys(ink).find(key=>ink[key]===layer.color);
      return {...layer,get color(){return ink[role]??layer.color;}};
    });
    return [e.ip,{...e,layers}];
  }));
  function collision(c,t,{b,area,protonCrossing},ip){
    const experiment=sections.get(ip);
    const {nearby,flash}=protonCrossing || crossing(t,ip);
    const x0=22, w=396, axisY=90;
    const mid=x0+w*experiment.origin/640;
    text(c,"IP"+ip+"  /  "+experiment.name,214,17,white,17);
    c.save();
    c.translate(x0,axisY);
    c.scale(w/640,.52);
    c.translate(0,-125);
    drawLongitudinalLayers(c,experiment);
    c.restore();
    const yAt=(x,d)=>axisY+d*clamp((x-mid)*.088,-14,14);
    for(const beam of injectionSites){
      const d=beam.direction;
      for(const s of [-1,1]){
        const path=Array.from({length:60},(_,i)=>{
          const x=x0+i*w/59;
          return [x,yAt(x,d)+s*3];
        });
        traced(c,path,beam.color+"80",.95);
      }
      const x=d>0?37:403;
      arrow(c,x,yAt(x,d),d>0?0:Math.PI,beam.color,7);
    }
    for(const {bunch,local} of nearby){
      const x=mid+local*w*(protonCrossing ? .5 : 1);
      if(x<x0||x>x0+w)continue;
      packet(c,x,yAt(x,bunch.beam.direction),bunch.beam.color,.8);
    }
    if(flash>0){
      c.save();c.globalAlpha=flash;
      orbit(c,mid,axisY,6+19*(1-flash),6+19*(1-flash),white,1.5);
      particle(c,mid,axisY,4,white);
      c.restore();
    }
    text(c,"B1 →",48,144,cyan,14);
    text(c,"← B2",383,144,amber,14);
    text(c,flash?lang("번치 교차","Crossing"):nearby.length?lang("번치 통과","In transit"):lang("빈 구간","Gap"),222,158,flash?white:muted,14);
    stroke(c,19,176,421,176,line);
    if(protonCrossing){
      // Project the same bunches along the beam axis instead of drawing nuclei.
      text(c,lang("번치의 종방향 분포","Longitudinal density"),220,195,muted,14);
      stroke(c,x0,265,x0+w,265,line);
      stroke(c,mid,207,mid,273,muted);
      for(const beam of injectionSites){
        const centers=nearby.filter(({bunch})=>bunch.beam===beam).map(({local})=>mid+local*w/2);
        const points=[];
        for(let x=x0;x<=x0+w;x+=2){
          let height=0;
          for(const center of centers)height+=Math.exp(-.5*((x-center)/9)**2);
          points.push([x,265-44*height]);
        }
        traced(c,points,beam.color,1.8);
        c.lineTo(x0+w,265);c.lineTo(x0,265);
        c.fillStyle=beam.color+"33";c.fill();
      }
      if(flash)particle(c,mid,222,5*flash,white);
      return;
    }
    // Independent transverse geometry: an overlap is not a triggered event.
    const r=37, dx=b*r/2, center=119, y=233;
    for(const [sign,color] of [[-1,cyan],[1,amber]]){
      const x=center+sign*dx;
      orbit(c,x,y,r,r,color,1.5);
      c.fillStyle=color+"18"; c.fill();
      for(let i=0;i<208;i++){
        const a=i*2.4, dist=(r-1.3)*Math.sqrt(i/208);
        const px=x+dist*Math.cos(a), py=y+dist*Math.sin(a);
        const shared=Math.hypot(px-center+sign*dx,py-y)<r;
        disc(c,px,py,shared?1.57:1.28,shared?white:color+"bd");
      }
      stroke(c,x,191,x,y,muted,1);
      particle(c,x,y,2.6,color);
    }
    measure(c,center-dx,center+dx,190,white);
    text(c,"b / R = "+b.toFixed(2),303,214,white,16);
    text(c,lang("겹침 ","Overlap ")+area.toFixed(1)+"%",303,246,cyan,17);
  }

  const dump = beamDump.draw;

  function register(c,id,state,ip){
    const s=ions.find(v=>v.id===id);
    function part(x,y,w,h,ax,ay,name,info){
      note(c,x,y,w,h,[ax,ay],name,typeof info==="number"?s.notes[info]:info);
    }
    switch(id){
      case "source":
        part(6,5,190,211,198,39,"ECR",0);
        part(200,5,235,211,416,39,"Bρ",1);
        part(8,219,424,65,416,248,"Pb²⁹⁺",2);
        break;
      case "linac":
        part(5,5,130,139,124,42,"RFQ",2);
        part(136,5,290,146,414,42,lang("드리프트 튜브","Drift tubes"),1);
        part(12,154,416,130,414,170,"ΔK / qV",0);
        break;
      case "foil":
      case "strip":
        part(8,5,126,178,145,43,"Pb +"+state.initial,0);
        part(141,10,145,208,269,42,lang("전자 이탈","Electron loss"),state.first?2:1);
        part(295,8,135,185,418,43,lang("출구 전하","Exit charge"),state.first?1:2);
        part(8,223,425,58,417,257,"Bρ",lang("박막을 통과할 때 운동량은 거의 그대로지만, 전자를 잃을수록 전하가 커져 같은 자기장에서도 더 많이 휩니다.","The momentum barely changes. Losing electrons raises the charge, so the same field bends the beam more."));
        break;
      case "leir":
        part(11,6,193,78,191,24,"Linac3",s.intro);
        part(221,4,204,86,406,28,lang("RF 포획","RF capture"),2);
        part(24,92,390,111,407,151,lang("전자 냉각","Cooling"),0);
        part(15,206,408,71,415,216,lang("에미턴스","Emittance"),1);
        break;
      case "ps":
        part(10,7,419,85,413,24,"h → 2h",1);
        part(10,94,419,102,408,180,lang("RF 버킷","RF bucket"),0);
        part(10,201,419,75,412,209,"100 ns",2);
        break;
      case "sps":
        part(9,10,421,110,415,23,"A / B",0);
        part(9,120,421,61,415,144,lang("상대 지연","Relative delay"),1);
        part(9,182,421,96,416,234,"50 ns",2);
        break;
      case "lhc":
        part(6,6,205,220,191,37,"TI2 / TI8",lang("주입 키커로 두 이송선의 빔을 서로 다른 링에 차례로 넣습니다. 주입이 끝난 뒤 가속을 시작합니다.","Kickers inject the beams into separate rings in succession. Acceleration follows injection."));
        part(213,6,217,219,414,35,"Bρ",lang("RF 전기장이 에너지를 공급합니다. 자석은 운동량에 맞춰 자기장을 올려 궤도 반경을 일정하게 유지합니다.","The RF field supplies energy. The dipoles increase their field with momentum to hold the bending radius fixed."));
        part(9,228,420,55,417,233,"82 / 208",0);
        break;
      case "ip":
        part(10,2,419,103,415,23,"IP"+ip,ports.find(p=>p[1]===ip)[2]);
        part(10,107,419,63,416,164,lang("번치 교차","Bunch crossing"),lang("위는 빔 축을 따라 자른 검출기입니다. 섬광은 두 번치가 만나는 순간입니다. 아래는 한 쌍의 핵을 빔 방향에서 본 별도 예시입니다.","Above: a detector cut along the beam, with a flash at each crossing. Below: a separate end-on example of one nuclear pair."));
        part(11,179,198,104,36,201,lang("핵의 겹침","Overlap"),0);
        part(215,181,210,98,414,204,"b / R",2);
        break;
      case "dump":
        part(12,8,416,110,413,26,lang("빔 허가","Beam permit"),leadDump.notes[0]);
        part(146,31,150,102,134,51,"3 µs",leadDump.key);
        for(const [j,name] of ["MKD","MSD","MKB"].entries()){
          part(39+j*81,145,76,125,32+j*79,162-6*j,name,leadDump.notes[j===2?2:1]);
        }
        part(298,143,136,140,416,154,"TDE",leadDump.notes[2]);
    }
  }
  function sceneTime(id,t,paused){
    if(t!==0||!paused)return t;
    return ({leir:7.9,ps:5.7,sps:7,lhc:10.5,ip:.04,dump:6.7})[id]||0;
  }
  const views={dump,source,linac,foil,leir,ps,strip:foil,sps,lhc,ip:collision};
  function prepare(plate){
    labelFloor=Math.min(18.5,13/plate.cssScale);
    ({cyan,amber,ion,line,muted,field,white,surface,rail}=ink);
  }
  function drawProton(plate,id,t,state){
    prepare(plate);
    views[id](plate.context,t,state,5);
  }
  function draw(id,t,state,ip){
    const plate=drawing(byId("ionView"),440,288);
    if(!plate)return;
    prepare(plate);
    inspect.begin(plate.context);
    views[id](plate.context,t,state,ip);
    if(!state.station)register(plate.context,id,state,ip);
    inspect.finish(plate.context);
  }
  return {drawProton,drawLhcMap,psBuckets,protonSpsState,setting,chargeName,draw,sceneTime,turnsPerSecond,sectorTime,slots,crossing,
    leirState,leirPosition,psState,spsState,lhcState,injectionAge};
})();
