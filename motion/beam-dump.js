"use strict";

// Both beams use the same extraction sequence on the diagram and map.
const beamDump = (() => {
  const frac = t => t - Math.floor(t);
  const cycle = (t,period) => frac(t/period)*period;
  function ramp(t,a,b) {
    const u = clamp((t-a)/(b-a),0,1);
    return u*u*(3-2*u);
  }
  function orbit(c,x,y,a,b,color,width=1) {
    c.beginPath();
    c.ellipse(x,y,a,b,0,0,tau);
    c.lineWidth=width;
    c.strokeStyle=color;
    c.stroke();
  }
  // A single abort, slowed to show the empty gap BEFORE the first kick.
  const dumpCount=18, duration=8.8;
  function dumpState(t){
    const now=cycle(t,duration);
    const field=ramp(now,1.5,2.95);
    return {now,field,age:j=>now-3.12-j*.17};
  }
  function dump(c,t,{protection}){
    const {cyan,amber,line,field,white,muted,rail}=ink;
    const minSize=Math.min(18.5,13/(c.getTransform().a/Math.min(devicePixelRatio||1,2)));
    function text(c,s,x,y,color=white,size=16) {
      label(c,s,x,y,{color,size:Math.max(minSize,size),align:"center"});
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
    const {now,field:strength,age}=dumpState(t);
    text(c,protection?lang("허가 해제","Interlock"):lang("운전 종료","End of fill"),90,18);
    text(c,lang("키커 자기장","Kicker field"),310,18,amber);
    const x=u=>18+Math.min(4.55,u)*88;
    measure(c,x(1.5),x(3.12),36,cyan);
    text(c,"3 µs",192,54,cyan,14);
    for(let j=0;j<8;j++){
      for(const start of [.1,3.12])disc(c,x(start+.17*j),94,3.2,cyan);
    }
    axis(c,17,423,105);
    const linePoints=Array.from({length:90},(_,i)=>[x(i*.05),82-33*ramp(i*.05,1.5,2.95)]);
    traced(c,linePoints,amber,2);
    stroke(c,x(now),47,x(now),108,white);
    particle(c,x(now),82-33*strength,3.6,amber);
    text(c,now<1.5?lang("순환","Circulating"):now<3.12?lang("빈 구간 · 상승","Abort gap · rise"):age(dumpCount-1)<1.65?lang("P6 추출","P6 extraction"):lang("흡수 완료","Absorbed"),200,126,white,15);
    const path=[[14,225],[75,225],[155,207],[238,171],[304,171]];
    pipe(c,14,280,225,4);
    traced(c,path,line,9);
    traced(c,path,cyan,1.4);
    for(const [i,name] of ["MKD","MSD","MKB"].entries()){
      const [x,y]=path[i+1];
      coil(c,x-19,y,38,9,i?field:amber);
      text(c,name,x,y+(i===1?-33:35),white,15);
    }
    for(const r of [51,46,34,21,8])orbit(c,361,203,r,r,r>40?muted:line,r===46?3:1);
    text(c,"TDE",361,271);
    // Dilution pattern in the transverse plane, not a literal trajectory.
    const spot=j=>{
      const r=40-19*j/dumpCount,a=2.7+j*.6;
      return [361+r*Math.cos(a),203+r*Math.sin(a)];
    };
    const paint=[];
    for(let j=0;j<dumpCount;j++){
      const f=age(j);
      if(f<-.38)continue;
      if(f>=1.65){
        paint.push(spot(j));
        disc(c,...spot(j),7,amber+"60");
        particle(c,...spot(j),3,amber);
      }else{
        const u=(f+.38)/.38;
        if(f<0)particle(c,mix(14,75,u),225,3.5,cyan);
        else{
          const nodes=[...path.slice(1),spot(j)], seg=f/1.65*4;
          const k=Math.floor(seg);
          const p=nodes[k].map((v,i)=>mix(v,nodes[k+1][i],seg-k));
          particle(c,...p,3.4,cyan);
        }
      }
    }
    if(paint.length>1)traced(c,paint,amber,1.3);
    if(now<1.5)for(let j=0;j<4;j++)particle(c,14+261*frac(now*.75+j*.25),225,3,cyan);
  }

  function map(c,t) {
    const {age}=dumpState(t);
    const p6=siteProgress(6);
    for(const beam of injectionSites){
      const d=beam.direction;
      // Schematic tangent from P6; not a surveyed position for the dump block.
      const [x,y]=atLoop(lhcRoute,p6,3*d);
      const [ax,ay]=atLoop(lhcRoute,p6+d*.008,3*d);
      const a=Math.atan2(ay-y,ax-x)+d*.33;
      const end=[x+66*Math.cos(a),y+66*Math.sin(a)];
      traced(c,[[x,y],end],beam.color+"85",1.8);
      orbit(c,...end,6,6,beam.color);
      for(let j=0;j<dumpCount;j++){
        const dt=age(j);
        if(dt<0)particle(c,...atLoop(lhcRoute,p6+d*dt/8,d*3),2.4,beam.color);
        else if(dt<1.65)particle(c,mix(x,end[0],dt/1.65),mix(y,end[1],dt/1.65),2.5,beam.color);
        else disc(c,...end,4,ink.amber);
      }
    }
  }
  return {draw:dump,map,duration};
})();
