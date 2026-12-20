"use strict";
const cards = [...document.querySelectorAll(".route canvas")];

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

function render(t){
  cards.forEach((canvas,i)=>preview(canvas,i,t));
}
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
function animate(ms){
  render(ms/1000);
  if(!reduced.matches) requestAnimationFrame(animate);
}
reduced.addEventListener("change",()=>{if(!reduced.matches)requestAnimationFrame(animate);});
window.addEventListener("resize",()=>render(0));
window.addEventListener("inkchange",()=>{if(reduced.matches)render(0);});
requestAnimationFrame(animate);
