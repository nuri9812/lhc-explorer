"use strict";

// The local injector plan and the geographic overview use different frames.
const protonMap = (() => {
  const card = byId("callout"), photo = card.querySelector("img");
  // Preserve the ring geometry and the two transfer endpoints.
  const sites = lhcSites.filter(site => site.id !== 1).map(site =>
    site.id === 2 || site.id === 8 ? {...site, name:"P"+site.id} : site);
  const {linac4,psb,ps}=meyrinMap;
  const anchors = [linac4.at(0),linac4.at(.23),linac4.at(.68),psb.at(.46),ps.at(.62)];
  const pan = motion.camera();
  const photoKeys = ["source4","is04","linac4","psb","ps","sps","ti2","p4","cms","dump"];
  let insetStage = 0;
  function focus(target) {
    const local = stage < 5 && target !== overviewCamera;
    if (local) insetStage = stage;
    const [x,y] = anchors[insetStage];
    const k = local ? target.zoom/stageCamera().zoom : .84;
    const weight = clamp((k-1)*1.3,0,1);
    const [cx,cy]=meyrinMap.center;
    pan.aim([...target.center,target.zoom,mix(cx,x,weight),mix(cy,y,weight),k,local?1:0,x,y]);
  }
  const captions = {
    source4:lang("시험대에 놓인 IS04 수소 음이온원 예비 장치","Spare IS04 hydrogen ion sources on the test stand"),
    is04:lang("Linac4 · 추출계를 갖춘 IS04 이온원 외관","Linac4 · Exterior of the IS04 source with extraction system"),
    linac4:lang("Linac4 선형 가속기","Linac4 linear accelerator"),
    psb:lang("PS 부스터","Proton Synchrotron Booster"),
    ps:lang("양성자 싱크로트론","Proton Synchrotron"),
    sps:lang("슈퍼 양성자 싱크로트론","Super Proton Synchrotron"),
    p3:lang("LHC 콜리메이터 예시","Example LHC collimator"),
    p7:lang("LHC 콜리메이터 예시","Example LHC collimator"),
    p4:lang("고주파 가속 모듈","RF cryomodule"),
    dump:lang("빔 덤프 해체 검사","Beam dump inspection"),
    ti2:lang("TI2 이송선 정렬 작업","TI2 transfer line alignment"),
    ti8:lang("TI8 · LHC 주입 구간","TI8 · LHC injection region"),
    lhc:lang("LHC 터널과 초전도 자석","LHC tunnel and magnets"),
    cms:lang("IP5 · CMS 검출기","IP5 · CMS detector")
  };
  let targets = [], matrix, interactive, shown;
  function target(c,x,y,r,name,i,image) {
    if (!interactive) return;
    const px = matrix.a*x+matrix.e, py = matrix.d*y+matrix.f;
    if (px < -60 || py < -60 || px > c.canvas.width+60 || py > c.canvas.height+60) return;
    targets.push({x:px,y:py,r,name,i,image:image || photoKeys[i]});
  }
  const photoButton = byId("sitePhoto");
  function hide() {
    card.hidden = true;
    card.removeAttribute("data-pin");
    photoButton.setAttribute("aria-expanded","false");
    shown = null;
  }
  function preview(item,x,y,pin=false) {
    if (!item) return hide();
    const {name,image} = item;
    if (shown === image && card.hasAttribute("data-pin") === pin) return;
    shown = image;
    card.toggleAttribute("data-pin",pin);
    photoButton.setAttribute("aria-expanded",String(pin));
    card.querySelector("strong").textContent = name;
    card.querySelector("p").textContent = captions[image];
    setText("photoCredit",image === "linac4" ? "Andrew Hara · © CERN" : "© CERN");
    photo.alt = captions[image];
    photo.hidden = false;
    photo.src = (image === "cms" ? "detectors/" : "sites/")+image+".webp";
    card.hidden = false;
    const w = card.offsetWidth, h = card.offsetHeight;
    const left = pin ? x-w/2 : x+w+26 < innerWidth ? x+16 : x-w-16;
    card.style.left = clamp(left,10,innerWidth-w-10)+"px";
    card.style.top = clamp(pin ? y-h-8 : y-h/2,10,innerHeight-h-10)+"px";
    motion.enter(card);
  }
  photoButton.onclick = () => {
    if (card.hasAttribute("data-pin")) return hide();
    const rect = photoButton.getBoundingClientRect();
    preview({name:phases[stage].title,image:photoKeys[stage]},rect.left+rect.width/2,rect.top,true);
    byId("closePhoto").focus({preventScroll:true});
  };
  byId("closePhoto").onclick = () => { hide(); photoButton.focus({preventScroll:true}); };
  function hit(e) {
    const box = mapCanvas.getBoundingClientRect();
    const scale = mapCanvas.width/box.width;
    const x = (e.clientX-box.left)*scale, y = (e.clientY-box.top)*scale;
    return targets.findLast(t => Math.hypot(t.x-x,t.y-y) < t.r*scale);
  }
  mapCanvas.onpointermove = e => {
    if (e.pointerType !== "mouse" || card.hasAttribute("data-pin")) return;
    const item = hit(e);
    mapCanvas.style.cursor = item?.i != null ? "pointer" : "";
    preview(item,e.clientX,e.clientY);
  };
  mapCanvas.onpointerleave = () => { if (!card.hasAttribute("data-pin")) hide(); };
  mapCanvas.onclick = e => {
    const item = hit(e);
    hide();
    if (item?.i != null) navigate(item.i,false);
  };
  window.addEventListener("scroll",() => { if (!card.hasAttribute("data-pin")) hide(); },true);
  function injectors(c,size,surface,view,cx,cy,k,progress,ax,ay) {
    meyrinMap.draw(c,"pp",size);
    const key=stage<5?stage:insetStage;
    const t=key===1?extractionClock.turn:elapsed/experiment.duration;
    if(stage===4){
      const {centers}=leadDiagrams.psBuckets(elapsed,values.split);
      for(const x of centers)particle(c,...ps.at(wrap(elapsed/2.8+(x-220)/650)),3,ink.cyan);
    }else if(stage===3){
      for(let j=0;j<4;j++)particle(c,...psb.at(wrap(t-j*.06)),2.8,ink.cyan);
    }else if(stage<3 && (stage!==0 || values.power>0) && (stage!==1 || values.voltage>0)){
      for(let j=0;j<3;j++){
        const u=wrap(t-j*.31);
        passage(c,u,...linac4.at(mix([0,.12,.32][key],[.12,.32,1][key],u)),ink.ion,.5);
      }
    }
    for(const [path,i] of [[meyrinMap.toSps,5],[psb,3],[ps,4]]){
      for(let j=0;j<48;j++)target(c,...path.at(j/48),11,shortNames[i],i);
    }
    c.save();
    c.setTransform(view);
    connectMap(c,[[245+(ax-cx)*k,228+(ay-cy)*k]],surface,progress);
    meyrinMap.key(c,surface,k,size*k);
    c.restore();
    meyrinMap.annotate(c,"pp",size,(n,x,y)=>{
      const i=[2,3,null,null,4,5][n];
      target(c,x,y,19,i===2?"Linac4":shortNames[i],i);
    });
    for(const [i,x,y] of [[0,10,199],[1,-140,205]]){
      const [u,v]=anchors[i];
      traced(c,[[u,v],[x,y]],ink.line,1.2);
      backedLabel(c,shortNames[i],x,y,{size,align:"center",bold:true,color:stage===i?ink.cyan:ink.white});
      target(c,x,y,17,shortNames[i],i);
    }
    for(const [i,[x,y]] of anchors.slice(0,3).entries())target(c,x,y,13,shortNames[i],i);
  }
  function draw(now) {
    const surface = drawing(mapCanvas,mapWidth,mapHeight);
    if (!surface) return;
    const {context:c,cssScale,visibleWidth,visibleHeight} = surface;
    targets = [];
    const {frame:pose,progress} = pan.sample(now);
    const [gx,gy,zoom,panX,panY,scale,blend,ax,ay] = pose;
    const center = [gx,gy];
    const size = clamp(12/cssScale,12,25);
    if (blend>0) {
      const view = c.getTransform();
      const [width,height]=meyrinMap.extent;
      const k=scale*Math.min(visibleWidth/width,visibleHeight/height);
      const cx=panX,cy=panY;
      c.save();
      c.globalAlpha = blend;
      c.translate(245,228);
      c.scale(k,k);
      c.translate(-cx,-cy);
      interactive = blend>=.5;
      matrix = c.getTransform();
      injectors(c,clamp(13/cssScale,12,36)/k,surface,view,cx,cy,k,stage<5 && camera!==overviewCamera ? progress : 0,ax,ay);
      c.restore();
      if (blend===1) return;
    }
    interactive = blend<.5;
    const dumping = phases[stage].id === "dump";
    const ip = dumping ? 6 : selectedDetector?.ip ?? 4;
    const labels = [];
    function queue(ctx,name,x,y,options) {
      if (cssScale<.68 && !/^(IP|P[3467]|SPS|CERN Meyrin|LHC|TI)/.test(name)) return;
      if (stage===5 && (name==="TI2" || name==="TI8")) {
        name+=name==="TI2"?" · B1":" · B2";
        options={...options,size:size/zoom,bold:true};
      }
      const site = sites.find(s => s.name===name);
      if (site) { x+=site.dx*.6; y+=site.dy*.6; }
      const w = options.size*.62*name.length;
      const left = x-(options.align==="center"?w/2:options.align==="right"?w:0);
      const dx = visibleWidth/(2*zoom), dy = visibleHeight/(2*zoom);
      if (Math.abs(y-center[1])>dy+options.size || left+w<center[0]-dx || left>center[0]+dx) return;
      x+=clamp(left,center[0]-dx+3,center[0]+dx-w-3)-left;
      y=clamp(y,center[1]-dy+options.size,center[1]+dy-options.size);
      labels.push([name,x,y,options]);
    }
    function projectView() {
      c.save();
      c.translate(245,228);
      c.scale(zoom,zoom);
      c.translate(-center[0],-center[1]);
    }
    c.save();
    c.globalAlpha = 1-blend;
    projectView();
    drawMapBase(c,phases[stage].id,true,true,size/zoom,zoom,ip,queue,sites);
    const id = phases[stage].id;
    if (dumping) beamDump.map(c,elapsed);
    else if (id==="sps") {
      if (filling) filling.map(c);
      const {now,step}=leadDiagrams.protonSpsState(elapsed,values.snapshot);
      // Overlay two different SPS cycles. Each pair stays on its own route.
      if(step>=1)injectionSites.forEach((beam,i)=>{
        const path=transferRoutes[i];
        for(let j=0;j<2;j++){
          // Stretch the pair spacing on the map so both markers remain visible.
          const age=now-12.5-j*.32;
          const pos=age<0 ? atLoop(spsRoute,beam.spsExit+age/3)
            : age<2.5 ? path.at(age/2.5)
            : atLoop(lhcRoute,beam.progress+beam.direction*(age-2.5)/12,3*beam.direction);
          particle(c,...pos,2.9,beam.color);
        }
      });
    } else if ((id==="injection" || id==="ramp")) {
      if (filling) filling.map(c);
      else leadDiagrams.drawLhcMap(c,machineTime(id),values.energy ?? .45);
    } else {
      if (!selectedDetector && !filling) frame = frameAt(initialElapsed+beamElapsed);
      drawMapBeams(c);
    }
    c.restore();
    drawMapKey(c,size,visibleWidth,visibleHeight,zoom);
    const points = stage<5 ? [meyrin] : stage===5 ? [spsRoute.at(.37)] :
      stage===6 ? transferRoutes.map(path=>path.at(.52)) : [project(lhcSites[ip-1].position)];
    connectMap(c,points.map(([x,y])=>[245+(x-center[0])*zoom,228+(y-center[1])*zoom]),surface,stage<5 && camera!==overviewCamera ? 0 : progress);
    projectView();
    matrix = c.getTransform();
    for (const [path,name,i] of [[lhcRoute,"LHC",7],[spsRoute,"SPS",5],...transferRoutes.map((p,j)=>[p,injectionSites[j].name,6])]) {
      for (let j=0;j<path.points.length;j++) target(c,...path.points[j],10,name,i,name.toLowerCase());
    }
    function siteInfo(site) {
      if (site.id === 5) return [site.name,8,"cms"];
      if (site.id === 2 || site.id === 8) return [site.name,6,"ti"+site.id];
      return [site.name,site.id===6?9:7,site.id===6?"dump":"p"+site.id];
    }
    for (const args of labels) {
      backedLabel(c,...args);
      const [name,x,y,{size:font,align}] = args;
      const site = sites.find(s=>s.name===name);
      const i = name==="CERN Meyrin"?0:name==="SPS"?5:name.startsWith("TI")?6:name==="LHC"?7:null;
      if (!site && i==null) continue;
      const mid = x+(align==="center"?0:align==="right"?-1:1)*font*.3*name.length;
      target(c,mid,y,22,...(site?siteInfo(site):[name,i,i===6?name.slice(0,3).toLowerCase():i?name.toLowerCase():null]));
    }
    for (const r of [16,7]) {
      target(c,...meyrin,r,"CERN Meyrin",0);
      for (const site of sites) target(c,...project(site.position),r,...siteInfo(site));
    }
    c.restore();
    c.restore();
  }
  return {draw,hide,focus};
})();
