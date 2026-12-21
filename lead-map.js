"use strict";

const leadMap=(()=>{
  const canvas=byId("ionMap");
  const camera=motion.camera();
  const {linac3,toLeir,leir,leirToPs,ps,toSps}=meyrinMap;
  const source=linac3.at(0), first=toLeir.at(.04), last=toSps.at(.53);
  const anchors=[source,linac3.at(.5),first,leir.at(.24),ps.at(.63),last];
  const center=[mapWidth/2,mapHeight/2];

  let level=0;
  function resetZoom(){level=0;}
  function zoomBy(delta){
    // Step out through the full Meyrin plan before the CERN overview.
    if(stage<6&&!overview&&level===(stage<4?-1:0)&&delta<0){
      byId("overview").click();
      return;
    }
    level=clamp(level+delta,-2,3);
    if(stage<4&&!overview&&(level===-1||level===0&&delta>0))focusMap();
  }
  function focus(step,ip,overview,point){
    const local=step<6&&!overview;
    const target=overview?overviewCamera:local?meyrinCamera:
      point?{center:point.center,zoom:2.6}:
      step===6?phaseCameras.sps:step===7?phaseCameras.injection:collisionCamera({ip});
    camera.aim([...target.center,target.zoom,local?1:0,local&&step<4&&level>=0?1:0]);
    byId("meyrinKey").hidden=byId("meyrinRefs").hidden=!local;
    byId("meyrinKey").querySelector("small").textContent=lang("CERN 도면 기반 · 근사 배치","CERN plan · approximate");
    if(local)return {
      title:lang("Meyrin · 주입기","Meyrin · injectors"),
      note:lang("청록색은 Linac3에서 LEIR과 PS를 거치는 납 이온 경로입니다. CERN 평면도에서 PS 반지름 100 m를 기준으로 위치를 추정했습니다. 박막 위치는 예시이며 SPS 방향은 TT2 일부만 표시합니다.",
        "The cyan lead path runs via Linac3, LEIR and the PS. Positions follow the CERN plan scaled to the 100 m PS radius. Foil markers are illustrative. Only the start of TT2 towards the SPS is shown.")
    };
    const name=step===6?"SPS":step===7?"TI2 / TI8":"CERN · LHC";
    const key=lang("북쪽이 위입니다. Meyrin의 Linac3·LEIR·PS는 한 지점으로 묶었습니다. ","North up. Linac3, LEIR and PS share a Meyrin marker. ");
    return {
      title:overview?lang("CERN · 전체 지도","CERN · full map"):point?.name||name,
      note:key+(filling?lang("색 띠는 실제 슬롯에 배치한 번치 열입니다. 주입과 램프 도식은 별도 운전 단계입니다.","Bands represent filled slots. The injection and ramp diagrams show separate phases."):
        lang("점은 대표 번치입니다. 주입과 충돌은 실제로 서로 다른 시간에 일어납니다.","Dots represent bunches. Injection and collisions occur at different times in a real fill."))
    };
  }

  function injectors(c,t,size,close){
    meyrinMap.draw(c,"Pb",size,close);
    const markerScale=Math.min(1,size/9);
    disc(c,...source,3*markerScale,ink.ion);
    for(const [x,y] of [first,last])traced(c,[[x-2*markerScale,y+4*markerScale],[x+2*markerScale,y-4*markerScale]],ink.amber,2*markerScale);
    const dot=(path,u,color=ink.cyan)=>particle(c,...path.at(u),2.7*markerScale,color);
    if(stage===0)dot(linac3,.12*frac(t),ink.ion);
    if(stage===1){
      const u=frac(t/2);
      dot(linac3,mix(u,u*u,.6*diagramState.gain),ink.ion);
    }
    if(stage===2){
      const u=frac(t/3);
      dot(toLeir,u,u<.04?ink.ion:ink.cyan);
    }
    if(stage===3){
      const {pulses,turn,capture,now}=leadDiagrams.leirState(t,diagramState.cooling);
      if(pulses<7)dot(toLeir,now/.7-pulses);
      for(let j=0;j<pulses;j++)for(const i of [4,12]){
        dot(leir,frac(leadDiagrams.leirPosition(turn,capture,j,now-.7*(j+1),i)));
      }
    }
    if(stage===4){
      const {split}=leadDiagrams.psState(t);
      for(const d of [-1,1])for(const offset of [0,.5])dot(ps,frac(t/2.8+offset+d*.08*split));
      for(const offset of [0,.12])dot(leirToPs,frac(t/2.8+offset));
    }
    if(stage===5)for(let j=0;j<4;j++){
      const u=frac(t/2.2-.08*j);
      dot(toSps,u,u<.53?ink.ion:ink.cyan);
    }
  }

  function injectorLabels(c,size,r,close){
    for(const [path,i] of [[ps,4],[toSps,5],[leir,3],[toLeir,2],[linac3,1]]){
      const data=destination(i);
      for(let j=0;j<=path.length/r;j++)inspect.circle(c,...path.at(j*r/path.length),r,...data);
    }
    anchors.forEach(([x,y],i)=>inspect.circle(c,x,y,Math.min(r,6),...destination(i)));
    if(close){
      // Keep the four nearby stages individually selectable at this scale.
      const labels=[
        [0,ions[0].name,-70,119],
        [1,"Linac3",-99,91,"17 m"],
        [2,ions[2].name,-46,68],
        [3,"LEIR",-1,113,"78.5 m"],
        [4,"PS",-13,84]
      ];
      for(const [i,name,x,y,length] of labels){
        const anchor=i===3?[-12,131]:i===4?ps.at(.27):anchors[i];
        traced(c,[anchor,[x,y]],ink.line,size*.07);
        backedLabel(c,name,x,y,{align:"center",size,bold:true,color:i===stage?ink.cyan:ink.white});
        if(length)backedLabel(c,length,x,y+size*1.18,{align:"center",size:size*.92,color:ink.muted});
        inspect.box(c,x-3*size,y-size,6*size,(length?3:2)*size,...destination(i));
      }
      return;
    }
    meyrinMap.annotate(c,"Pb",size,(n,x,y)=>{
      inspect.box(c,x-2*size,y-size,4*size,3*size,...destination([null,null,1,3,4,6][n]));
    });
    for(const [i,name,x,y] of [[0,ions[0].name,8,190],[2,ions[2].name,-14,48],
      [5,lang("두 번째 박막","Second foil"),-191,57]]){
      traced(c,[anchors[i],[x,y]],ink.line,1);
      backedLabel(c,name,x,y,{align:"center",bold:i===stage,size,color:i===stage?ink.cyan:ink.white});
      inspect.box(c,x-3*size,y-size,6*size,2*size,...destination(i));
    }
  }

  function destination(i,p=port,point=null){
    const s=journey[i];
    const title=point?.name||(i===8?ports[p][0]+" · IP"+ports[p][1]:s.name);
    const body=i===8?ports[p][2]:i===journey.length-1?leadDump.intro:s.intro;
    return [stepNumber(i)+" · "+title,point?.note||body,
      ()=>go(i,detail,p,point),sitePhotos.key(i,p,point)];
  }
  function siteData(site){
    const p=ports.findIndex(v=>v[1]===site.id);
    if(p!==-1)return destination(8,p);
    if(site.id===6)return destination(journey.length-1);
    const point={name:site.name,center:project(site.position),id:site.id};
    point.title=site.id===4?lang("고주파 가속","RF acceleration"):lang("빔 정리","Collimation");
    point.note=site.id===4?
      lang("고주파 전기장이 번치의 도착에 맞춰 방향을 바꿉니다. 가속 구간을 지날 때 납 핵이 에너지를 얻습니다.","The radio-frequency field oscillates in time with the bunches. Lead nuclei gain energy when they cross during the accelerating phase."):
      lang("콜리메이터가 빔의 바깥쪽 입자를 가로채 초전도 자석을 보호합니다.","Collimators intercept halo particles to protect superconducting magnets.");
    return destination(7,port,point);
  }
  function labelData(name){
    const site=lhcSites.find(s=>name===s.name);
    if(site)return siteData(site);
    const i=injectionSites.findIndex(site=>site.name===name);
    if(i>=0)return destination(7,port,{name,center:transferRoutes[i].at(.52)});
    return destination(name==="SPS"?6:name.includes("Meyrin")?0:7);
  }
  function markers(ip){
    if(stage<6)return [meyrin];
    if(mapPoint)return [mapPoint.center];
    if(stage===6)return [spsRoute.at(.37)];
    if(stage===7)return transferRoutes.map(r=>r.at(.52));
    return [project(lhcSites[ip-1].position)];
  }

  function draw(t,now){
    const surface=drawing(canvas,mapWidth,mapHeight);
    if(!surface)return;
    const {context:c,cssScale,visibleWidth,visibleHeight}=surface;
    const {frame,progress}=camera.sample(now);
    inspect.begin(c);
    const [originX,originY,baseZoom,blend,close]=frame;
    const target=markers(journey[stage].id==="dump"?6:ports[port][1])[0];
    const weight=overview?clamp(level/3,0,1):0;
    const gx=mix(originX,target[0],weight),gy=mix(originY,target[1],weight);
    const factor=1.25**level;
    const z=baseZoom*factor;
    const [w,h]=meyrinMap.extent;
    const fit=Math.min(visibleWidth/w,visibleHeight/h);
    // Metres around the Linac3 return bend, shared ETL and LEIR ring.
    const inset=Math.min(visibleWidth/142,visibleHeight/116);
    const k=mix(fit,inset,close)*Math.max(1,factor);
    const [cx,cy]=meyrinMap.center;
    const [ax,ay]=anchors[stage]||meyrinMap.center;
    const focusWeight=clamp(level/2,0,1);
    const sx=mix(mix(cx,-53,close),ax,focusWeight);
    const sy=mix(mix(cy,98,close),ay,focusWeight);
    const localSize=clamp(13/cssScale,12,36)/k;
    const {id}=journey[stage];
    const ip=id==="dump"?6:ports[port][1];
    const size=clamp(12/cssScale,12,26);
    const captions=[];
    function queueLabel(context,name,x,y,options){
      if(name==="26.7 km"&&z>1.3)return;
      if(cssScale<.68&&!/^(IP|P[3467]|SPS|CERN Meyrin|LHC)/.test(name)&&!(stage===7&&name.startsWith("TI")))return;
      const site=lhcSites.find(site=>site.name===name);
      if(site){
        // Scale the label offset with the highlighted diamond rather than
        // keeping it fixed when zooming into an interaction point.
        const pad=site.id===ip&&stage>=8&&!overview?1.28:cssScale<.68?.85:.5;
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
      const halfHeight=visibleHeight/(2*z);
      if(Math.abs(y-gy)>halfHeight+font||left+w<gx-limit||left>gx+limit)return;
      // Keep the names of edge sites (e.g. IP5) clickable at phone widths.
      x+=clamp(left,gx-limit+3/z,gx+limit-w-3/z)-left;
      y=clamp(y,gy-halfHeight+font,gy+halfHeight-font);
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
      drawMapBase(c,stage>=8&&id!=="dump"?"collision":stage===7?(mapPoint?.id?mapPoint.id===4?"ramp":"":"injection"):"",true,true,size/z,z,ip,queueLabel);
      if(filling&&stage<ions.length){
        filling.map(c);
        // The LHC filling pattern does not include the SPS injector train.
        if(stage===6)drawRepresentativeIons(c,t,diagramState);
      }else drawRepresentativeIons(c,t,diagramState);
      c.restore();
      c.save();
      c.globalAlpha=1-blend;
      drawMapKey(c,size,visibleWidth,visibleHeight,z);
      c.restore();
    }
    if(blend>0){
      layer(sx,sy,k,blend);
      injectors(c,t,localSize,close);
      c.restore();
    }
    const local=stage<6&&!overview;
    const points=local?[anchors[stage]]:markers(ip);
    const locations=points.map(([x,y])=>[
      center[0]+(local?(x-sx)*k:(x-gx)*z),
      center[1]+(local?(y-sy)*k:(y-gy)*z)
    ]);
    connectMap(c,locations,surface,progress);
    if(blend<.5){
      layer(gx,gy,z,1-blend);
      // Register paths after applying exactly the same camera as the ink.
      const r=18/(cssScale*z);
      for(const [path,i,name] of [[lhcRoute,7,"LHC"],[spsRoute,6,"SPS"],...transferRoutes.map((p,j)=>[p,7,injectionSites[j].name])]){
        const data=destination(i,port,{name});
        // Use the inverse of the painted frame, not the camera's final
        // target: a tap during the zoom must select the visible arc.
        const inverse=c.getTransform().inverse();
        data[2]=e=>{
          const box=canvas.getBoundingClientRect();
          const pixel=new DOMPoint((e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height);
          const {x,y}=pixel.matrixTransform(inverse);
          go(i,detail,port,{center:[x,y],name});
        };
        const tube=new Path2D();
        const count=Math.ceil(path.length*z*cssScale/9);
        const side=sign=>Array.from({length:count+1},(_,n)=>path.at(n/count,sign*r*.55));
        for(const [x,y] of side(1).concat(side(-1).reverse()))tube.lineTo(x,y);
        tube.closePath();
        inspect.region(c,tube,...data);
      }
      // Names and symbols both open the same destination.
      for(const caption of captions){
        backedLabel(c,...caption);
        const [name,x,y,{size,align}]=caption, w=name.length*size*.68;
        const data=labelData(name);
        inspect.box(c,x-(align==="center"?w/2:align==="right"?w:0),y-size*.8,w,size*1.6,...data);
      }
      // Two passes protect the centres of adjacent sites from overlapping
      // touch targets around Meyrin and ATLAS.
      for(const radius of [r,r*.38]){
        inspect.circle(c,...meyrin,radius,...destination(0));
        for(const site of lhcSites)inspect.circle(c,...project(site.position),radius,...siteData(site));
      }
      c.restore();
    }
    if(blend>=.5){
      meyrinMap.key(c,surface,k,localSize*k);
      layer(sx,sy,k,blend);
      injectorLabels(c,localSize,12/(cssScale*k),close>=.5);
      c.restore();
    }
    inspect.finish(c);
  }
  return {focus,draw,zoomBy,resetZoom};
})();
