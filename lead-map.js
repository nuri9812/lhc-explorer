"use strict";

// Only the survey view uses projected positions. The injector coordinates
// below describe the order of the machines (Waagaard et al., Fig. 1).
const leadMap=(()=>{
  const canvas=byId("ionMap");
  const camera=motion.camera();
  const line=(...points)=>route(points);
  const source=[74,332], first=[258,332], last=[311,90];
  const leir=loop([[322,332],[287,287],[322,242],[378,242],[413,287],[378,332]]);
  const ps=loop([[191,242],[115,166],[191,90],[267,166]]);
  const path=[
    line(source,[111,332]),line([111,332],[229,332]),line([229,332],[322,332]),
    leir,line([322,242],[191,242]),ps,line([191,90],[404,90])
  ];
  const anchors=[source,[170,332],first,leir.at(.18),ps.at(.25),last];
  const center=[mapWidth/2,mapHeight/2];

  function focus(step,ip,overview){
    const local=step<6&&!overview;
    const target=overview?overviewCamera:local?meyrinCamera:
      step===6?phaseCameras.sps:step===7?phaseCameras.injection:collisionCamera({ip});
    const point=anchors[step]||center;
    // Interpolate both views independently while dissolving between them.
    const zoom=[1.14,1.22,1.31,1.27,1.23,1.18][step]||1;
    const inset=[mix(center[0],point[0],.36),clamp(mix(center[1],point[1],.24),211,238)];
    camera.aim([...target.center,target.zoom,...inset,local?zoom:.86,local?1:0]);
    byId("location").classList.toggle("schematic",local);
    if(local)return {
      title:lang("Meyrin · 연결도 (축척 없음)","Meyrin · not to scale"),
      note:lang("이온원에서 SPS 입구까지 장치의 순서를 나타냅니다. 고리의 크기와 위치는 실제 지형과 다릅니다. 전체 지도에서는 주입기를 Meyrin 한 지점으로 표시합니다.",
        "The diagram shows the order of the injectors, not their sizes or surveyed positions. They share a Meyrin marker on the full map.")
    };
    const name=step===6?"SPS":step===7?"TI2 / TI8":"CERN · LHC";
    const key=lang("북쪽이 위입니다. Meyrin의 Linac3·LEIR·PS는 한 지점으로 묶었습니다. ","North up. Linac3, LEIR and PS share a Meyrin marker. ");
    return {
      title:overview?lang("CERN · 전체 지도","CERN · full map"):name,
      note:key+(filling?lang("색 띠는 실제 슬롯에 배치한 번치 열입니다. 주입과 램프 도식은 별도 운전 단계입니다.","Bands represent filled slots. The injection and ramp diagrams show separate phases."):
        lang("점은 대표 번치입니다. 주입과 충돌은 실제로 서로 다른 시간에 일어납니다.","Dots represent bunches. Injection and collisions occur at different times in a real fill."))
    };
  }

  function injectors(c,t){
    const active=[0,1,2,3,5,6][stage];
    for(const [i,segment] of path.entries()){
      drawRoute(c,segment,ink.rail,10);
      drawRoute(c,segment,i===active?ink.cyan:i<active?ink.ion:ink.line,i===active?3:1.5);
    }
    for(const ring of [leir,ps]){
      const count=ring===ps?36:24;
      for(let i=0;i<count;i++){
        traced(c,[ring.at(i/count,-6),ring.at(i/count,6)],ink.line+"99",1.2);
      }
    }
    orbit(c,...source,11,11,ink.ion,2);
    disc(c,...source,5,ink.ion);
    for(let x=116;x<229;x+=11){
      c.fillStyle=stage===1?ink.cyan:ink.ion;
      c.fillRect(x,321,6,22);
    }
    for(const [x,y] of [first,last]){
      traced(c,[[x-4,y+14],[x+4,y-14]],ink.amber,5);
    }
    for(const [x,y,angle] of [[99,332,0],[289,332,0],[244,242,Math.PI],[389,90,0]]){
      arrow(c,x,y,angle,ink.white,8);
    }
    if(active!==undefined){
      const segment=path[active];
      particle(c,...segment.at(frac(t/(segment===ps||segment===leir?3:1.4))),4,ink.white);
    }
  }

  function injectorLabels(c,size){
    const labels=[
      [ions[0].name,74,370],["Linac3",170,298],[ions[2].name,258,370],
      ["LEIR",350,287],["PS",191,166],[lang("두 번째 박막","Second foil"),311,127],["SPS",424,90]
    ];
    for(const [i,[name,x,y]] of labels.entries()){
      backedLabel(c,name,x,y,{align:"center",bold:i===stage,size,color:i===stage?ink.cyan:ink.white});
    }
  }

  // Draw captions after the leader. Its stroke must not run through type.
  function backedLabel(c,name,x,y,options){
    const {size,align}=options;
    const width=Array.from(name).reduce((w,ch)=>w+(ch.charCodeAt(0)>255?1:.62)*size,0);
    const offset=align==="center"?width/2:align==="right"?width:0;
    c.fillStyle=ink.surface+"ed";
    c.fillRect(x-offset-2,y-size*.62,width+4,size*1.24);
    label(c,name,x,y,options);
  }

  function markers(ip){
    if(stage<6)return [meyrin];
    if(stage===6)return [spsRoute.at(.37)];
    if(stage===7)return transferRoutes.map(r=>r.at(.52));
    return [project(lhcSites[ip-1].position)];
  }

  function connect(c,points,surface,progress){
    const {visibleWidth:w,visibleHeight:h,cssScale}=surface;
    const mobile=canvas.parentElement.offsetTop>0;
    const left=center[0]-w/2,top=center[1]-h/2;
    const start=mobile?[center[0],top]:[left,center[1]];
    const elbow=mobile?[start[0],top+h*.11]:[left+w*.12,start[1]];
    const width=1/cssScale, radius=12*width;
    c.save();
    c.globalAlpha=progress;
    traced(c,[start,elbow],ink.cyan,width);
    for(const [x,y] of points){
      const a=Math.atan2(y-elbow[1],x-elbow[0]);
      const end=[x-radius*Math.cos(a),y-radius*Math.sin(a)];
      traced(c,[elbow,end],ink.surface+"bb",3*width);
      traced(c,[elbow,end],ink.cyan,width);
      orbit(c,x,y,radius,radius,ink.surface,3*width);
      orbit(c,x,y,radius,radius,ink.cyan,1.6*width);
      disc(c,x,y,2.8*width,ink.cyan);
    }
    c.restore();
  }

  function draw(t,now){
    const surface=drawing(canvas,mapWidth,mapHeight);
    if(!surface)return;
    const {context:c,cssScale,visibleWidth,visibleHeight}=surface;
    const {frame,progress}=camera.sample(now);
    const [gx,gy,z,panX,panY,scale,blend]=frame;
    // Keep the two ends of the schematic legible in the narrower viewport.
    const compact=visibleWidth<650;
    const k=Math.min(scale,visibleWidth/465,compact?1.12:1.3);
    const half=visibleWidth/(2*k);
    const sx=clamp(panX,453-half,half+15);
    const sy=compact?clamp(panY,202,224):panY;
    const ip=branch==="dump"?6:ports[port][1];
    const size=clamp(12/cssScale,12,19);
    const captions=[];
    function queueLabel(context,name,x,y,options){
      if(name==="26.7 km"&&z>1.3)return;
      const site=lhcSites.find(site=>site.name===name);
      if(site){
        // Scale the label offset with the highlighted diamond rather than
        // keeping it fixed when zooming into an interaction point.
        const pad=site.id===ip&&stage===8&&!overview?1.28:.5;
        x+=site.dx*pad;
        y+=site.dy*pad;
      }
      if(stage===7&&name.startsWith("TI")){
        x+=(name==="TI2"?-1:1)*size/z;
        y+=size/z;
      }
      const {align,size:font}=options;
      const w=font*.63*name.length;
      const left=x-(align==="center"?w/2:align==="right"?w:0);
      const limit=visibleWidth/(2*z);
      if(left<gx-limit+2||left+w>gx+limit-2||Math.abs(y-gy)+font*.75>visibleHeight/(2*z))return;
      captions.push([name,x,y,options]);
    }
    function layer(x,y,zoom,alpha){
      c.save();
      c.translate(...center);
      c.scale(zoom,zoom);
      c.translate(-x,-y);
      c.globalAlpha=alpha;
    }
    if(blend<1){
      layer(gx,gy,z,1-blend);
      drawMapBase(c,stage===8&&branch!=="dump"?"collision":stage===7?"injection":"",true,true,size/z,z,ip,queueLabel);
      if(branch!=="dump"){
        if(filling&&branch==="ip")filling.map(c);
        else drawRepresentativeIons(c,t);
      }
      c.restore();
      c.save();
      c.globalAlpha=1-blend;
      drawMapKey(c,size,visibleWidth,visibleHeight,z);
      c.restore();
    }
    if(blend>0){
      layer(sx,sy,k,blend);
      injectors(c,t);
      c.restore();
    }
    const local=stage<6&&!overview;
    const points=local?[anchors[stage]]:markers(ip);
    const locations=points.map(([x,y])=>[
      center[0]+(local?(x-sx)*k:(x-gx)*z),
      center[1]+(local?(y-sy)*k:(y-gy)*z)
    ]);
    connect(c,locations,surface,progress);
    if(blend<1){
      layer(gx,gy,z,1-blend);
      for(const caption of captions)backedLabel(c,...caption);
      c.restore();
    }
    if(blend>0){
      layer(sx,sy,k,blend);
      injectorLabels(c,size*1.08/k);
      c.restore();
    }
  }
  return {focus,draw};
})();
