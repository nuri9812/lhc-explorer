"use strict";

(() => {
  const get = id => document.getElementById("rf-"+id);
  const say = (ko,en) => preferences.language==="en" ? en : ko;
  const style = getComputedStyle(document.documentElement);
  const color = key => style.getPropertyValue("--"+key).trim();
  const beam=color("beam-one"), gold=color("amber"), violet=color("ion");
  const text=color("text"), muted=color("muted"), steel=color("diagram-structure");
  const edge=color("edge"), blue=color("detector-field"), bg=color("diagram-bg");
  const tau=2*Math.PI;
  const turns=get("turn"), limit=Number(turns.max), period=10, k=.44;

  // Below transition: late (positive phase) gains energy and returns sooner.
  // Integrate the averaged pendulum symplectically. Paired initial conditions
  // keep the centroid exactly on the reference orbit. A fixed table allows
  // reproducible seeking, including backwards and single-turn steps.
  const slices=64, count=240, stride=count*2;
  const samples=new Float32Array((limit*slices+1)*stride);
  for(let i=0;i<count/2;i++){
    const a=i*2.399963, r=Math.sqrt((i+.5)/(count/2));
    let phi=i===0?1.56:1.84*r*Math.cos(a);
    let u=i===0?.08:.31*r*Math.sin(a)+.1*phi;
    const h=k/slices;
    for(let n=0;n<=limit*slices;n++){
      const j=n*stride+4*i;
      samples[j]=phi; samples[j+1]=u;
      samples[j+2]=-phi; samples[j+3]=-u;
      u+=h*.25*Math.sin(phi);
      phi-=2*h*u;
      u+=h*.25*Math.sin(phi);
    }
  }

  const state=new Float64Array(stride);
  const bins=new Uint16Array(40);
  function sample(turn){
    const n=Math.min(limit*slices-1,Math.floor(turn*slices));
    const f=turn*slices-n;
    bins.fill(0);
    for(let i=0;i<stride;i++){
      const j=n*stride+i;
      state[i]=samples[j]*(1-f)+samples[j+stride]*f;
      if(i%2===0)bins[Math.floor((state[i]/tau+.5)*bins.length)]++;
    }
  }

  // Independent backing stores, common 520-by-380 drawing coordinates.
  function surface(el){
    const c=el.getContext("2d");
    let fontMin=13;
    function resize(){
      const width=el.getBoundingClientRect().width;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      el.width=Math.round(width*dpr);
      el.height=Math.round(el.width*380/520);
      c.setTransform(el.width/520,0,0,el.height/380,0,0);
      fontMin=Math.min(19,Math.max(12,11*520/width));
    }
    function label(s,x,y,ink=text,size=14,align="left",bold=false){
      c.fillStyle=ink;
      c.font=(bold?"600 ":"")+Math.max(fontMin,size)+"px system-ui,sans-serif";
      c.textBaseline="middle";c.textAlign=align;c.fillText(s,x,y);
    }
    function line(x,y,X,Y,ink=edge,w=1){
      c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function arrow(x,y,dx,ink){
      const d=Math.sign(dx);
      if(Math.abs(dx)<4)return;
      line(x,y,x+dx,y,ink,2);
      for(const s of [-1,1])line(x+dx,y,x+dx-5*d,y+s*3,ink,2);
    }
    function dot(x,y,r,ink){
      c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    function marker(x,y){
      dot(x,y,7,bg);dot(x,y,5.4,gold);dot(x,y,2,bg);
    }
    return {c,resize,label,line,arrow,dot,marker};
  }
  const frames=surface(get("frames")), plot=surface(get("phase"));

  function drawFrames(turn){
    const {c,label,line,arrow,dot,marker}=frames;
    c.clearRect(0,0,520,380);
    // t in RF periods about a reference crossing. h=2. Lab distances in vT.
    const t=2*(turn-Math.round(turn)), scale=228;
    const y=103, cavity=260, centre=cavity+t*scale, half=38;
    const field=Math.sin(tau*t);
    const inView=Math.min(1,Math.max(0,(1-Math.abs(t))/.21));
    label(say("실험실계","Laboratory frame"),17,21,text,18,"left",true);
    label(say("양성자  0.6c →","Protons  0.6c →"),502,21,beam,15,"right");
    c.save();
    c.translate(cavity,y);
    for(const d of [-1,1]){
      c.save();c.scale(1,d);
      c.beginPath();c.moveTo(-520,18);c.lineTo(-half,18);
      c.lineTo(-half,42);c.quadraticCurveTo(-half,54,-half+11,54);
      c.lineTo(half-11,54);c.quadraticCurveTo(half,54,half,42);
      c.lineTo(half,18);c.lineTo(520,18);
      c.strokeStyle=edge;c.lineWidth=8;c.stroke();
      c.strokeStyle=steel;c.lineWidth=1.5;c.stroke();
      c.restore();
    }
    c.fillStyle=blue+"16";c.fillRect(-half,-50,half*2,100);
    for(const sign of [-1,1]){
      for(const offset of [-.5,.5]){
        const x=offset*half;
        const dx=Math.abs(field)<.005?0:Math.sign(field)*(8+20*Math.abs(field));
        arrow(x-dx/2,sign*34,dx,blue);
      }
    }
    c.restore();
    c.setLineDash([4,5]);line(10,y,510,y,steel);line(cavity,45,cavity,161,steel);c.setLineDash([]);
    const x=i=>centre-state[2*i]/tau*scale;
    const dy=i=>9*Math.sin(i*2.41)*Math.sqrt((i%17)/16);
    c.globalAlpha=.67*inView;
    for(let i=1;i<count;i++)dot(x(i),y+dy(i),1.75,beam);
    c.globalAlpha=inView;
    marker(x(0),y);
    c.globalAlpha=1;
    const a=tau*turn;
    c.strokeStyle=steel;c.lineWidth=2;
    c.beginPath();c.ellipse(80,157,51,20,0,0,tau);c.stroke();
    c.strokeStyle=blue;c.strokeRect(74,131,12,12);
    dot(80+51*Math.sin(a),157-20*Math.cos(a),5,beam);
    label(say("링","Ring"),80,157,muted,13,"center");
    label(say("RF 공동","RF cavity"),260,174,muted,14,"center");
    const inside=Math.abs(x(0)-cavity)<=half;
    const force=Math.abs(field)<.005?"E = 0":field>0?say("가속 →","Speed up →"):say("← 감속","← Slow down");
    label(inside?force:say("공동 밖","Outside gap"),500,157,inside?gold:muted,15,"right");
    line(0,190,520,190);

    // Lab field over one revolution, centred on the synchronous crossing.
    const X=u=>270+214*u, Y=v=>278-45*v;
    label(say("축 방향 전기장","Axial electric field"),17,211,text,18,"left",true);
    label("E / E₀ = "+signed(field),500,211,blue,16,"right");
    for(const v of [-1,0,1]){
      line(X(-1),Y(v),X(1),Y(v),v===0?steel:edge);
      label(v===1?"+1":String(v),43,Y(v),muted,14,"right");
    }
    for(let i=-2;i<=2;i++){
      line(X(i/2),Y(1),X(i/2),Y(-1),i===0?steel:edge);
      label(String(i*period/2),X(i/2),343,muted,14,"center");
    }
    c.beginPath();
    for(let i=-100;i<=100;i++)c.lineTo(X(i/100),Y(Math.sin(tau*i/100)));
    c.strokeStyle=blue;c.lineWidth=2;c.stroke();
    line(X(t),Y(1),X(t),Y(-1),blue);
    marker(X(state[0]/tau),Y(Math.sin(state[0])));
    dot(X(t),Y(field),3.6,blue);
    label(say("번치 중심 기준 시간 (ns)","Time relative to bunch centre (ns)"),270,369,muted,15,"center");
  }

  function drawPhase(){
    const {c,label,line,dot,marker}=plot;
    c.clearRect(0,0,520,380);
    const left=54, width=436, mid=128, height=80, base=331;
    const x=phi=>left+width*(.5+phi/tau), y=u=>mid-height*u;
    label(say("종방향 위상공간","Longitudinal phase space"),17,21,text,18,"left",true);
    label("ΔE / ΔEₘₐₓ",497,21,muted,15,"right");
    for(const v of [-1,0,1]){
      label(String(v),42,y(v),muted,14,"right");
      line(left,y(v),left+width,y(v),v===0?steel:edge);
    }
    for(let m=-2;m<=2;m++){
      const X=x(m*Math.PI/2);
      line(X,mid-height,X,base,edge);
      label(String(m*period/4),X,347,muted,14,"center");
    }
    c.beginPath();
    for(const side of [1,-1]){
      for(let i=0;i<=100;i++){
        const phi=side*Math.PI*(i/50-1);
        c.lineTo(x(phi),y(side*Math.cos(phi/2)));
      }
    }
    c.closePath();c.fillStyle=violet+"0e";c.fill();
    c.strokeStyle=violet;c.lineWidth=2;c.stroke();
    const tracked=x(state[0]);
    const w=width/bins.length;
    const index=Math.floor((state[0]/tau+.5)*bins.length);
    c.fillStyle=gold+"1e";c.fillRect(left+index*w,mid-height,w,base-mid+height);
    c.globalAlpha=.75;
    for(let i=2;i<stride;i+=2)dot(x(state[i]),y(state[i+1]),2.15,beam);
    c.globalAlpha=1;
    c.setLineDash([4,4]);line(tracked,y(state[1]),tracked,base,gold,1.5);c.setLineDash([]);
    marker(tracked,y(state[1]));
    label(say("번치 분포","Bunch profile"),17,234,text,18,"left",true);
    label(say("입자 수","Count")+" / "+(period/bins.length)+" ns",499,234,muted,14,"right");
    const max=40;
    for(const n of [0,max]){
      const Y=base-75*n/max;
      line(left,Y,left+width,Y,n?edge:steel);
      label(String(n),42,Y,muted,14,"right");
    }
    bins.forEach((n,i)=>{
      c.fillStyle=i===index?gold:beam;
      c.fillRect(left+i*w+1,base,w-2,-n*75/max);
    });
    label(say("도착 시간 차 Δt (ns)","Arrival offset Δt (ns)"),270,370,muted,15,"center");
  }

  let turn=0, playing=!motion.reduced.matches, visible=false, request=0, previous;
  const signed=v=>(v>=.005?"+":"")+(Math.abs(v)<.005?0:v).toFixed(2);
  function draw(){
    sample(turn);
    drawFrames(turn);drawPhase();
    turns.value=turn.toFixed(2);
    get("count").textContent=turn.toFixed(2)+" / "+limit;
    get("dt").textContent="Δt = "+signed(state[0]/tau*period)+" ns";
    get("de").textContent="ΔE / ΔEₘₐₓ = "+signed(state[1]);
    get("action").textContent=Math.abs(Math.sin(state[0]))<.005?say("기준 시각에 도착","On time"):
      state[0]>0?say("지연 · 통과 시 순가속","Late · net gain per pass"):say("조기 도착 · 통과 시 순감속","Early · net loss per pass");
  }
  function schedule(){
    if(playing && visible && !document.hidden && !request)request=requestAnimationFrame(tick);
  }
  function tick(now){
    request=0;
    turn=Math.min(limit,turn+Math.min(100,now-(previous??now))/2600);
    previous=now;
    draw();
    if(turn===limit)setPlaying(false);
    else schedule();
  }
  function setPlaying(on){
    playing=on;previous=undefined;
    if(request)cancelAnimationFrame(request);
    request=0;
    get("play").textContent=on?say("Ⅱ 일시정지","Ⅱ Pause"):say("▶ 재생","▶ Play");
    schedule();
  }
  function seek(n){setPlaying(false);turn=n;draw();}
  get("play").onclick=()=>{
    if(turn===limit)turn=0;
    setPlaying(!playing);
  };
  // Find actual gap-centre crossings of the highlighted particle. Its phase
  // evolves during each turn, so integer turns only locate the reference.
  const crossings=[];
  for(let n=0;n<=limit;n++){
    let at=n;
    for(let j=0;j<10;j++){
      sample(Math.min(limit,Math.max(0,at)));
      at=n+state[0]/(2*tau);
    }
    if(at>=0 && at<=limit)crossings.push(at);
  }
  get("next").onclick=()=>seek(crossings.find(at=>at>turn+1e-6)??crossings[0]);
  get("reset").onclick=()=>seek(0);
  motion.bindRange(turns);
  turns.oninput=()=>seek(Number(turns.value));
  motion.reduced.addEventListener("change",e=>{if(e.matches)setPlaying(false);});
  document.addEventListener("visibilitychange",()=>setPlaying(playing));
  new ResizeObserver(()=>{frames.resize();plot.resize();draw();}).observe(get("frames").parentElement);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    setPlaying(playing);
  }).observe(document.querySelector(".rf-scenes"));
  setPlaying(playing);
})();
