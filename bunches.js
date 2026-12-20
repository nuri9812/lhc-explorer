"use strict";

const bunchDescriptions = {
  "ion-source": tr("플라스마에서 H⁻를 만드는 단계입니다. 번치는 이후 RFQ에서 형성됩니다."),
  extraction: tr("이온원에서 긴 H⁻ 펄스가 나옵니다. 펄스 안에 RF로 모인 짧은 번치는 아직 없습니다."),
  rfq: tr("RFQ가 H⁻를 약 2.84 ns 간격의 미세 번치로 모읍니다. 뒤의 초퍼가 일부를 걷어 내 PSB에서 포획할 패턴을 만듭니다."),
  psb: tr("박막을 지난 양성자를 PSB의 RF가 더 긴 번치로 포획합니다. 도식은 네 링 중 한 링의 예입니다."),
  ps: tr("이 분포는 네 번치 중 하나의 분할 예입니다. 25 ns 표준 방식에서 각 번치는 1 → 3 → 6 → 12로 나뉩니다."),
  sps: tr("PS를 떠난 대표 번치 R3·R4·R2·R1의 전송선 위치입니다. 같은 네 번치가 SPS 입구를 통과한 뒤 순환합니다."),
  injection: tr("전송선 위 대표 번치의 위치입니다. 각 봉우리는 양성자 묶음인 번치 한 개를 나타냅니다."),
  ramp: tr("RF 공동은 에너지를 높이면서 양성자를 각 번치에 모아 둡니다. 이 운전 예에서 이웃한 번치의 중심 간격은 25 ns입니다."),
  collision: tr("충돌점에서 양쪽 번치가 겹칠 때 일부 양성자가 충돌합니다. 나머지 양성자는 충돌점을 지나 계속 순환합니다."),
};

// The traces show normalized longitudinal density. Each stage uses its own horizontal scale.
const bunchLeft = 16;
const bunchRight = 316;
const bunchCenter = 166;
const bunchPurple = ink.ion;

function bunchAxis(context, y) {
  traced(context, [[bunchLeft, y], [bunchRight, y]], ink.line);
}

function densityTrace(context, y, distribution, color) {
  const top = Array.from({ length: 201 }, (_, index) => {
    const x = mix(bunchLeft, bunchRight, index / 200);
    return [x, y - distribution(x)];
  });
  context.beginPath();
  context.moveTo(bunchLeft, y);
  top.forEach(([x, height]) => context.lineTo(x, height));
  context.lineTo(bunchRight, y);
  context.closePath();
  context.fillStyle = color + "37";
  context.fill();
  traced(context, top, color, 1.65);
}

function gaussian(x, center, width) {
  return Math.exp(-.5 * ((x - center) / width) ** 2);
}

function bunchPeaks(context, y, centers, width, height, color) {
  densityTrace(context, y, x => height * Math.max(0, ...centers.map(center => gaussian(x, center, width))), color);
}

function bunchSpan(context, start, end, y, text, size) {
  traced(context, [[start, y - 3], [start, y + 3]], ink.muted);
  traced(context, [[start, y], [end, y]], ink.muted);
  traced(context, [[end, y - 3], [end, y + 3]], ink.muted);
  label(context, text, (start + end) / 2, y + 14, { size, align: "center" });
}

function drawIonDensity(context, stage, progress, size) {
  const axis = 70;
  bunchAxis(context, axis);
  if (stage === "ion-source") {
    for (let index = 0; index < 23; index++) {
      const drift = Math.sin(progress * tau + index) * 3;
      const x = 64 + (index * 53) % 208 + drift;
      const y = 34 + (index * 19) % 32;
      disc(context, x, y, 1.1 + index % 3 * .48, bunchPurple);
    }
    label(context, tr("H⁻ · 번치 형성 전"), bunchCenter, 92, { size, align: "center" });
  } else if (stage === "extraction") {
    const start = mix(49, 100, progress);
    densityTrace(context, axis, x => 30 * clamp(Math.min((x - start) / 20, (start + 193 - x) / 20), 0, 1), bunchPurple);
    label(context, tr("H⁻ 빔 펄스"), bunchCenter, 92, { size, align: "center" });
    arrow(context, bunchRight, axis, 0, bunchPurple);
  } else {
    const split = clamp(progress * 1.75, 0, 1);
    const chopped = progress > .72;
    const positions = [43, 63, 83, 103, 123, 143, 163, 183, 203, 223, 243, 263, 283];
    const centers = chopped ? positions.filter((_, index) => index < 5 || index > 8) : positions;
    const width = mix(12, 3.1, split);
    const height = mix(24, 30, split);
    bunchPeaks(context, axis, centers, width, height, bunchPurple);
    if (chopped) {
      label(context, tr("초퍼가 만든 빈 구간"), 174, 23, { size: size - 1, align: "center" });
    }
    bunchSpan(context, 83, 103, 79, "2.84 ns", size);
  }
}

function drawPsBunches(context, progress, size) {
  const states = [1, 3, 6, 12];
  const position = progress * states.length;
  const stateIndex = Math.min(states.length - 1, Math.floor(position));
  const parentCount = states[Math.max(0, stateIndex - 1)];
  const count = states[stateIndex];
  const blend = stateIndex === 0 ? 1 : clamp((position - stateIndex) * 1.8, 0, 1);
  const centersAt = (i, total) => bunchCenter + ((i + .5) / total - .5) * 250;
  const centers = Array.from({ length: count }, (_, index) => {
    const parentIndex = Math.floor(index * parentCount / count);
    return mix(centersAt(parentIndex, parentCount), centersAt(index, count), blend);
  });
  const widthAt = total => Math.min(37, 55 / total);
  bunchAxis(context, 69);
  bunchPeaks(context, 69, centers, mix(widthAt(parentCount), widthAt(count), blend), 34, ink.cyan);
  const stateText = states.map(value => value === count ? `[${value}]` : value).join(" → ");
  label(context, stateText, bunchCenter, 20, { size, align: "center", color: ink.white, bold: true });
  if (count === 12 && blend === 1) {
    bunchSpan(context, centers[5], centers[6], 78, "25 ns", size);
  } else {
    label(context, tr("표준 분할 예"), bunchCenter, 91, { size, align: "center" });
  }
}

function drawBeamDensities(context, stage, frame, size) {
  if (filling) {
    const nearby = stage==="ramp" ? frame.rfBunches : filling.nearby(filling.stations[4]);
    for(const [i,beam] of injectionSites.entries()){
      const y=35+i*42;
      bunchAxis(context,y);
      const xs=nearby.filter(p=>p.bunch.beam===beam).map(p=>166+p.local*150);
      bunchPeaks(context,y,xs,3,20,beam.color);
    }
    label(context,stage==="ramp"?"P4 · 25 ns":"IP5 · 25 ns",166,95,{size,align:"center"});
    return;
  }
  const atRf = stage === "ramp";
  const atSpsInlet = stage === "sps";
  frame.lines.forEach(({ beam, records }, index) => {
    const y = index === 0 ? 34 : 73;
    const name = atRf ? `B${index + 1}` : beam.name;
    const coordinates = atRf
      ? frame.rfBunches.filter(({ bunch }) => bunch.beam === beam).map(({ local }) => (local + 1) / 2)
      : atSpsInlet
        ? frame.psBunches.filter(bunch => bunch.beam === beam && bunch.toSps !== undefined).map(bunch => bunch.toSps)
        : records.filter(record => record.progress >= 0 && record.progress <= 1).map(record => record.progress);
    const centers = coordinates.map(x => mix(bunchLeft, bunchRight, x));
    bunchAxis(context, y);
    bunchPeaks(context, y, centers, 3.8, 19, beam.color);
    label(context, name, bunchLeft, y - 13, { size, color: beam.color, bold: true });
    const pointsLeft = atRf && index === 1;
    arrow(context, pointsLeft ? bunchLeft : bunchRight, y, pointsLeft ? Math.PI : 0, beam.color);
  });
  const caption = atSpsInlet ? tr("PS → SPS 주입선 · 개념도")
    : atRf ? tr("번치 중심 간격 25 ns · 개념도") : tr("TI2 · TI8 전송선 · 개념도");
  label(context, caption, bunchCenter, 95, { size: size - 1, align: "center" });
}

function drawBunchCrossing(context, crossing, ip, size) {
  const axis = 72;
  bunchAxis(context, axis);
  traced(context, [[bunchCenter, 22], [bunchCenter, 82]], ink.line, 1);
  for (const direction of [1, -1]) {
    const centers = crossing.nearby.filter(({ bunch }) => bunch.beam.direction === direction)
      .map(({ local }) => bunchCenter + local * (bunchRight - bunchLeft) / 2);
    bunchPeaks(context, axis, centers, 5, 26, direction > 0 ? ink.cyan : ink.amber);
  }
  if (crossing.flash > 0) {
    densityTrace(context, axis, x => 25 * crossing.flash * gaussian(x, bunchCenter, 9), ink.white);
  }
  label(context, `IP${ip}`, bunchCenter, 12, { align: "center", size, color: ink.white, bold: true });
  label(context, "B1 →", bunchLeft, 91, { size, color: ink.cyan });
  label(context, "← B2", bunchRight, 91, { size, align: "right", color: ink.amber });
  const state = crossing.flash > 0 ? tr("번치 중첩") : crossing.nearby.length ? tr("충돌점 인근 통과") : tr("다음 번치 대기");
  label(context, state, bunchCenter, 94, { size: size - 1, align: "center", color: ink.muted });
}

function drawBunchStructure(canvas, stage, { progress, ready }, frame, experiment) {
  const surface = drawing(canvas, 332, 109);
  if (!surface) return;
  const { context, cssScale } = surface;
  const size = clamp(10.5 / cssScale, 12, 18);
  if (!ready && stage !== "collision" && stage !== "sps") {
    label(context, tr("번치 도착 대기"), bunchCenter, 54, { size, align: "center", color: ink.muted });
    return;
  }
  switch (stage) {
    case "ion-source":
    case "extraction":
    case "rfq":
      drawIonDensity(context, stage, progress, size);
      break;
    case "psb":
      bunchAxis(context, 72);
      bunchPeaks(context, 72, [bunchCenter], mix(53, 29, progress), mix(16, 34, progress), ink.cyan);
      label(context, tr("p⁺ · PSB 한 링"), bunchCenter, 95, { size, align: "center" });
      break;
    case "ps":
      drawPsBunches(context, progress, size);
      break;
    case "sps":
    case "injection":
    case "ramp":
      drawBeamDensities(context, stage, frame, size);
      break;
    case "collision":
      drawBunchCrossing(context, frame.collisions[experiment], collisionExperiments[experiment].ip, size);
      break;
  }
}
