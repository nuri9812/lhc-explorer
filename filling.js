"use strict";

// LPC candidate CSVs linked in References. Slot indices are zero based internally.
// RF bucket 1 + 10k corresponds to slot k. Batch pitch is start-to-start.
function fillingScheme(lead) {
  const N = 3564;
  const wrap = n => ((n % N) + N) % N;
  const stride = lead ? 2 : 1;
  const starts = lead
    ? [0,154,308,462,616,770,891,1045,1199,1353,1507,1664,1782,1936,2090,2247,2401,2555,2673,2827,2981,3138,3292]
    : [0,51,185,484,783,1082,1381,1680,1979,2278,2577,2876,3175];
  const beams = [0,1].map(b => {
    const slots = new Uint8Array(N);
    const trains = [];
    const injections = starts.map((start,i) => {
      if (b && lead && [11,15,16].includes(i)) start -= 3;
      if (b && !lead && i === 0) start += 8;
      const groups = lead ? ([5,11,17].includes(i) ? 5 : 7) : i === 0 ? 1 : i === 1 ? 2 : 5;
      const length = lead ? 8 : i ? 48 : 12;
      const pitch = lead ? 18 : 55;
      for (let j=0; j<groups; j++) {
        const first = start + pitch*j;
        trains.push({first,length,injection:i+1});
        for (let k=0; k<length; k++) slots[first+k*stride] = i+1;
      }
      return {start,groups,length,pitch};
    });
    return {slots,trains,injections,count:slots.filter(Boolean).length};
  });
  // Flight time from IP1 in 25 ns slots. The IP8 displacement matters.
  const stations = [0,445.5,891,1336.5,1782,2227.5,2673,3117,N];
  const pairs = {};
  for (const ip of lead ? [1,2,5,8] : [5]) {
    const shift = 2*stations[ip-1];
    const prefix = new Uint16Array(N+1);
    for (let i=0;i<N;i++) prefix[i+1] = prefix[i] + Number(Boolean(beams[0].slots[i] && beams[1].slots[wrap(i+shift)]));
    pairs[ip] = prefix;
  }
  return {N,wrap,stride,beams,stations,pairs};
}

const filling = preferences.animation === "realistic" ? createFillingView() : null;

function createFillingView() {
  const root = byId("fill");
  const lead = root.dataset.species === "pbpb";
  const {N,wrap,stride,beams,stations,pairs} = fillingScheme(lead);
  const say = (ko,en) => preferences.language === "en" ? en : ko;
  const max = beams[0].injections.length;
  const last = beams[0].trains.at(-1);
  const gap = N-1-last.first-(last.length-1)*stride;
  const summary = lead ? "PbPb · 2023 · 1,240 × 50 ns" : "pp · 2022 · 2,748 × 25 ns";
  const clock = {slot:1782+(lead?154:185), rate:8, paused:window.matchMedia("(prefers-reduced-motion: reduce)").matches};
  const current = ip => Math.floor(clock.slot-stations[ip-1]);
  let ip = 5;
  root.hidden = false;
  root.innerHTML = `<div class="fill-controls">
    <strong>Realistic · ${summary.replace(" × ",say("번치 · "," bunches · "))}</strong>
    <button class="map-toggle" id="slotPlay"></button>
    <button class="map-toggle" id="slotBack" aria-label="${say("이전 슬롯","Previous slot")}">−1</button>
    <button class="map-toggle" id="slotNext" aria-label="${say("다음 슬롯","Next slot")}">+1</button>
    <select class="map-toggle" id="slotRate" aria-label="${say("초당 슬롯","Slots per second")}">
    ${[2,8,64,256].map(r=>`<option value="${r}" ${r===clock.rate?"selected":""}>${r} slots/s</option>`).join("")}</select>
    <select class="map-toggle" id="slotJump" aria-label="${say("주입 선택","Select injection")}">
    <option value="">${say("B1 주입으로 이동","Jump to B1 injection")}</option>
    ${beams[0].injections.map(({start,length,groups},i)=>`<option value="${start}">#${i+1} · ${groups} × ${length}</option>`).join("")}
    <option value="${N-gap}">Dump gap</option></select>
    <output id="slotStatus"></output></div>
    <div class="fill-plots"><div><canvas id="fillRing"></canvas><input id="slotSeek" type="range" min="0" max="3563" aria-label="${say("빔 1 슬롯 위치","Beam 1 slot position")}"></div>
    <canvas id="fillZoom"></canvas></div>
    <details><summary>${say("한 바퀴의 번치·트레인 구조","Bunches and trains in one turn")} · ${max} ${say("회 주입 / 빔","injections per beam")} · ${say("교차 쌍","pairs")}　${lead ? `IP1/5 ${pairs[1][N]}　IP2 ${pairs[2][N]}　IP8 ${pairs[8][N]}` : `IP5 · CMS ${pairs[5][N]}`}</summary>
    <p>${say("슬롯 번호는 1부터 시작합니다. 속도 단위는 화면 1초당 25 ns 슬롯 수입니다. 50 ns 열은 한 칸씩 건너뜁니다.","Slot numbering starts at 1. Speed counts nominal 25 ns slots per screen second. A 50 ns train occupies every other slot.")}</p>
    <p>${say("LPC 후보 패턴입니다. 전체 도식은 한 바퀴(3,564슬롯, 약 89 μs), 확대도는 현재 위치 앞뒤 16슬롯입니다. B1 기준으로 상대 B2를 정렬합니다. 흰 표시는 양쪽에 번치가 있는 교차입니다. 빈 슬롯과 한쪽만 찬 슬롯에서는 쌍을 세지 않습니다.","LPC candidate pattern. The full turn spans 3,564 slots (about 89 μs). The zoom spans ±16 slots. B2 is aligned to its B1 partner at the selected IP. White marks paired crossings. Empty and unpaired slots do not count.")}</p>
    <p>${say("번치는 입자 한 묶음, 트레인은 일정 간격의 번치 열입니다. 한 번의 SPS 추출로 여러 열을 넣습니다.","A bunch is a packet of particles. A train is a sequence of regularly spaced bunches. One SPS extraction can inject several trains.")}
    ${lead?say("PS에서 온 4개씩 두 열을 엇갈려 8개로 만듭니다. 8개 열의 첫 번치끼리는 450 ns 간격입니다. 7열 56개를 20회, 5열 40개를 3회 주입합니다.","Interleaving two groups of four makes eight. Train starts are 450 ns apart. There are 20 injections of 7 × 8 and three of 5 × 8."):say("처음 12개, 다음 2 × 48개, 이후 5 × 48개씩 11회 주입합니다. 48개 열의 첫 번치끼리는 1,375 ns 간격으로, 사이에 7슬롯이 비어 있습니다.","First 12, then 2 × 48, then 11 injections of 5 × 48. The 48-bunch trains start 1,375 ns apart, leaving seven empty slots between trains.")}</p>
    <p>${say("B1 끝의 연속 빈 슬롯","Consecutive empty slots at the B1 tail")} · ${gap}. ${say("덤프 키커가 자기장을 올릴 시간을 확보합니다. 2003년 설계안은 pp 2,808개(39 × 72), 이온 592개(100 ns 기준)였습니다. 여기서는 Run 3 후보를 사용합니다.","This gives the dump kicker time to rise. The 2003 design had 2,808 pp bunches (39 × 72) and 592 ion bunches on a 100 ns grid. This view uses Run 3 candidates.")} <a href="references.html#filling">LPC · Note 323 ↗</a></p></details>`;
  const play = byId("slotPlay"), seek = byId("slotSeek");
  if (lead) byId("freeze").hidden = true;
  function updatePlay(){
    play.textContent = clock.paused ? say("재생","Play") : tr("일시정지");
  }
  updatePlay();
  function pause(value){
    clock.paused=value;
    updatePlay();
    if (lead) setLeadPaused(value);
  }
  function jump(n){
    if(!clock.paused) pause(true);
    clock.slot = stations[ip-1]+wrap(n);
    if(lead) schedule();
  }
  play.onclick=()=>pause(!clock.paused);
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", e=>{
    if(e.matches) pause(true);
  });
  byId("slotBack").onclick=()=>jump(current(ip)-1);
  byId("slotNext").onclick=()=>jump(current(ip)+1);
  seek.oninput=()=>jump(Number(seek.value));
  const timeNote = document.querySelector(".visualization-note");
  const rateSelect = byId("slotRate");
  timeNote.hidden = false;
  timeNote.setAttribute("aria-live", "polite");
  function updateRate(){
    clock.rate = Number(rateSelect.value);
    // PbPb fills alternate slots, but both schemes use the same 25 ns clock.
    const ns = (clock.rate * 25).toLocaleString(appLocale);
    timeNote.innerHTML = `<strong>${say("재생 시간","Playback scale")}</strong> ${say("화면 1초","1 s on screen")} = ${ns} ns (LHC)`;
  }
  rateSelect.onchange = updateRate;
  updateRate();
  byId("slotJump").onchange=e=>{
    if(e.target.value!=="") jump(Number(e.target.value));
    e.target.value="";
  };
  function nearby(station, span=7){
    const result=[];
    for (const [b,beam] of injectionSites.entries()){
      const n=clock.slot-beam.direction*station;
      for(let k=Math.ceil(n-span);k<=n+span;k++){
        if(beams[b].slots[wrap(k)]) result.push({
          bunch:{beam,opacity:1,radius:3,pipeOffset:0},local:beam.direction*(n-k)/span
        });
      }
    }
    return result;
  }
  function crossing(id){
    const n=current(id), k=wrap(n);
    const prefix=pairs[id];
    const pair=prefix[k+1]-prefix[k];
    const age=clock.slot-stations[id-1]-n;
    const count=prefix[k+1];
    return {progress:siteProgress(id),ready:true,squeezing:false,squeeze:1,
      nearby:nearby(stations[id-1]),pair:prefix[k+1],count,
      sinceCrossing:pair?age/clock.rate:Infinity,flash:pair?Math.max(0,1-age/.85):0};
  }
  // Cache map positions once. A train becomes a band at full-ring scale.
  const activeIPs = Object.keys(pairs).map(Number);
  const crossings = activeIPs.map(ip => stations[ip-1]);
  if (lead) crossings.push(N); // IP1 also closes the turn.
  const positions=injectionSites.map(beam=>Array.from({length:N},(_,s)=>{
    let j=0;
    while(stations[j+1]<=s) j++;
    const a=siteProgress(j+1), b=j===7?1:siteProgress(j+2);
    const fraction=(s-stations[j])/(stations[j+1]-stations[j]);
    const offset=Math.min(1,...crossings.map(x=>Math.abs(s-x)/20));
    return atLoop(lhcRoute,mix(a,b,fraction),3*beam.direction*offset);
  }));
  function map(c){
    const whole=Math.floor(clock.slot), fraction=clock.slot-whole;
    injectionSites.forEach((beam,b)=>{
      c.fillStyle=beam.color;
      const pts=positions[b];
      c.beginPath();
      for(let s=0;s<N;s++){
        if(!beams[b].slots[wrap(whole-beam.direction*s)]) continue;
        const a=pts[s], z=pts[wrap(s+beam.direction)];
        c.rect(mix(a[0],z[0],fraction)-1,mix(a[1],z[1],fraction)-1,2,2);
      }
      c.fill();
    });
    for(const id of activeIPs){
      const {flash}=crossing(id);
      if(flash) particle(c,...project(lhcSites[id-1].position),3+4*flash,ink.white);
    }
  }
  let lastKey;
  function display(id){
    ip=id;
    const k=wrap(current(ip)), shift=2*stations[ip-1], other=wrap(k+shift);
    const key=ip+"-"+k+"-"+root.clientWidth;
    if(key===lastKey)return;
    lastKey=key;
    const a=beams[0].slots[k],b=beams[1].slots[other];
    seek.value=k;
    byId("slotStatus").textContent=`IP${ip} · B1 ${k+1} / B2 ${other+1} · ${a&&b?say("교차","Paired"):a?"B1":b?"B2":say("빈 슬롯","Empty")}`;
    for(const zoom of [false,true]){
      const canvas=byId(zoom?"fillZoom":"fillRing");
      const w=Math.max(1,canvas.clientWidth);
      const surface=drawing(canvas,w,56);
      if(!surface)continue;
      const c=surface.context;
      const n=zoom?33:N, step=(w-40)/n;
      const x=i=>32+step*i;
      for(const [j,beam] of injectionSites.entries()){
        const y=5+21*j;
        label(c,"B"+(j+1),3,y+6,{size:11,color:beam.color});
        c.fillStyle=ink.rail;c.fillRect(32,y,w-40,12);
        c.fillStyle=beam.color;
        for(let i=0;i<n;i++){
          const s=wrap((zoom?k-16:0)+i);
          if(beams[j].slots[wrap(s+j*shift)])c.fillRect(x(i),y,zoom?step-1:step+.2,12);
        }
      }
      c.fillStyle=ink.white;
      if(zoom)for(let i=0;i<n;i++){
        const s=wrap(k-16+i);
        if(beams[0].slots[s]&&beams[1].slots[wrap(s+shift)])c.fillRect(x(i),41,step-1,3);
      }
      c.strokeStyle=ink.white;c.lineWidth=1.5;c.strokeRect(x(zoom?16:k),2,zoom?step:1.5,45);
    }
  }
  return {clock,display,map,crossing,nearby,stations,beams,stride,pairs,say,
    advance(dt){if(!clock.paused)clock.slot+=dt*clock.rate;}};
}
