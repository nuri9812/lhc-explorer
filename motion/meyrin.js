"use strict";

// Local metres, PS centre at (0,0), +y down the CERN plan. These are traced
// centre lines, not surveyed coordinates. See sites/MEYRIN.md for control points.
const meyrinMap=(()=>{
  function ring(x,y,r,direction){
    return route(Array.from({length:161},(_,i)=>{
      const a=direction*i*tau/160;
      return [x+r*Math.cos(a),y+r*Math.sin(a)];
    }));
  }
  const ps=ring(0,0,100,1), psb=ring(-143.5,0,25,-1);
  // LEIR's four straights and rounded corners. Constrain the perimeter to 25π m.
  const radius=4.5, dx=6.5, dy=(25*Math.PI-tau*radius)/4-dx;
  const corners=[[-dx,-dy],[-dx,dy],[dx,dy],[dx,-dy]];
  const outline=corners.flatMap(([x,y],j)=>Array.from({length:17},(_,i)=>{
    const a=-(1+j+i/16)*tau/4;
    return [-23+x+radius*Math.cos(a),131+y+radius*Math.sin(a)];
  }));
  // Start the orbit at the EI injection point halfway down the west straight.
  const entry=[-23-dx-radius,131];
  const leir=route([entry,...outline.slice(17),...outline.slice(0,17),entry]);
  const linac4=route([[-110+86*Math.cos(.735),142+86*Math.sin(.735)],[-110,142]]);
  const linac3=route([[-65.5,97.5],[-72,97.5-Math.sqrt(17**2-6.5**2)]]);
  // L4T turns back towards LT. The injection and extraction lines cross
  // between the PSB and PS. TT2 starts at PS straight section 16.
  const toBooster=route([linac4.at(1),[-111,140],[-111,137],[-83,79],[-83,67],
    [-86,56],[-98,34],[-103,30],[-110,18],psb.at(.069)]);
  const boosterToPs=route([psb.at(.933),[-107,-19],[-104,-22],ps.at(.549)]);
  const toSps=route([ps.at(.375),[-75,67],[-84,66],[-94,63],[-232,6]]);
  const proton=[linac4,toBooster,psb,boosterToPs];

  // ITE bends into the bidirectional ETL. EI enters the west straight.
  // EE leaves the upper straight and ETP returns to PS straight section 26.
  const etl=[[-69,78],[-35,115]];
  // Approximate the four ITE dipoles by a semicircle tangent to the linac.
  const angle=Math.asin(-6.5/linac3.length);
  const ite=Array.from({length:25},(_,i)=>{
    const a=angle+i*Math.PI/24;
    return [-74-2*Math.cos(a),70-2*Math.sin(a)];
  });
  const toLeir=route([linac3.at(1),...ite,...etl,
    [-34,119],entry]);
  const leirToPs=route([[-23,131-dy-radius],[-31,119],...etl.slice().reverse(),
    [-80,64],ps.at(.406)]);
  const lead=[linac3,toLeir,leir,leirToPs];
  const branches=[proton,lead];
  // Keep label offsets separate from the physical paths.
  const labels=[
    ["Linac4","86 m",-179,151,linac4.at(.83)],
    ["PSB","157 m",-160,-67,psb.at(.29)],
    ["Linac3","17 m",-171,89,linac3.at(.48)],
    ["LEIR","78.5 m",44,126,[-12,131]],
    ["PS","628 m",0,-4],
    ["SPS","",-232,-17]
  ];
  const center=[-66,50], extent=[416,366];
  function draw(c,beam,size,leadFocus=0){
    const active=beam==="pp"?proton:lead;
    const w=clamp(size/15,.5,1.05);
    function track(path,on){
      const color=on?ink.cyan:ink.line;
      drawRoute(c,path,ink.rail,(path===ps?6:4.5)*w);
      drawRoute(c,path,color,(on?2.2:1.4)*w);
      if(path===ps || path===psb || path===leir){
        const n=path===ps?48:path===psb?16:8;
        for(let i=0;i<n;i++)traced(c,[path.at(i/n,-4*w),path.at(i/n,4*w)],color,1.1*w);
      }else if(path===linac4 || path===linac3){
        const n=path===linac4?10:2;
        for(let i=0;i<n;i++){
          const [x,y]=path.at((i+.5)/n);
          c.fillStyle=on?ink.active:ink.rail;
          const [a,b]=path.at(0);
          c.save();
          c.translate(x,y);
          c.rotate(Math.atan2(y-b,x-a));
          c.fillRect(-3,-5*w,6,10*w);
          c.lineWidth=1;c.strokeStyle=color;c.strokeRect(-3,-5*w,6,10*w);
          c.restore();
        }
      }else{
        const f=path===toSps ? .95 : path===toBooster ? .27 : path===toLeir ? .68 : .53;
        const [x,y]=path.at(f),[a,b]=path.at(f-.02);
        arrow(c,x,y,Math.atan2(y-b,x-a),color,6*w);
      }
    }
    if(leadFocus>0){
      // Keep the incoming ITE bend visible where the outgoing lines cross it.
      c.save();
      c.globalAlpha*=1-.72*leadFocus;
      for(const path of proton)track(path,false);
      for(const path of [leirToPs,ps,toSps])track(path,true);
      c.restore();
      for(const path of [linac3,toLeir,leir])track(path,true);
      return;
    }
    for(const branch of branches){
      c.save();
      if(branch!==active)c.globalAlpha*=.78;
      for(const path of branch)track(path,branch===active);
      c.restore();
    }
    track(ps,true);track(toSps,true);
  }
  function annotate(c,beam,size,register){
    const pp=beam==="pp";
    labels.forEach(([name,length,x,y,anchor],i)=>{
      const on=i>=4 || (i<2)===pp;
      if(anchor){
        const side=Math.sign(anchor[0]-x);
        const start=[x+side*size*.32*name.length,y+size*.48];
        traced(c,[start,anchor],ink.line,.9);
      }
      backedLabel(c,name,x,y,{align:"center",size,color:on?ink.white:ink.muted,bold:on});
      if(length)backedLabel(c,length,x,y+size*1.18,{size:size*.92,align:"center",color:ink.muted});
      if(on)register(i,x,y);
    });
  }
  function key(c,surface,k,size){
    const x=mapWidth/2-surface.visibleWidth/2+size*1.4;
    const y=mapHeight/2-surface.visibleHeight/2+size*2.1;
    const metres=[10,20,50,100,200].find(m=>m*k>=size*2.25)??200;
    const end=x+metres*k;
    traced(c,[[x,y-5],[x,y],[end,y],[end,y-5]],ink.muted,1.6);
    backedLabel(c,metres+" m",(x+end)/2,y-size,{size,align:"center",color:ink.muted});
  }
  return {draw,annotate,key,center,extent,linac4,linac3,psb,leir,ps,toSps,toLeir,leirToPs};
})();
