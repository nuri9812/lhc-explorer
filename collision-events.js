"use strict";

const collisionObjectStyles = {
  jet: { label: "jet", color: ink.amber },
  electron: { label: "e", color: ink.cyan },
  muon: { label: "μ", color: ink.muon },
  met: { label: "MET", color: ink.measurement },
};

const standardCollisionEvents = [
  {
    title: "Z(→ e⁻e⁺) + 2 jets",
    summary: tr("전자·양전자와 제트 두 개"),
    objects: [
      { type: "electron", charge: -1, pt: 44, phi: -.86, eta: -.4 },
      { type: "electron", charge: 1, pt: 44, phi: Math.PI - .86, eta: .65 },
      { type: "jet", pt: 56, phi: .7, eta: .82 },
      { type: "jet", pt: 56, phi: Math.PI + .7, eta: -.77 },
    ],
  },
  {
    title: "W(→ μν) + jet",
    summary: tr("뮤온과 제트 한 개, 중성미자에 해당하는 MET"),
    objects: [
      { type: "muon", charge: -1, pt: 42, phi: -1.07, eta: .32 },
      { type: "jet", pt: 65, phi: .46, eta: .8 },
    ],
  },
  {
    title: "Z(→ νν̄) + 2 jets",
    summary: tr("제트 두 개와 중성미자에 해당하는 MET"),
    objects: [
      { type: "jet", pt: 79, phi: -2.15, eta: -.75 },
      { type: "jet", pt: 48, phi: .22, eta: .93 },
    ],
  },
  {
    title: "W(→ eν) + Z(→ μ⁻μ⁺)",
    summary: tr("전자와 뮤온 두 개, 중성미자에 해당하는 MET"),
    objects: [
      { type: "electron", charge: 1, pt: 36, phi: .92, eta: .73 },
      { type: "muon", charge: -1, pt: 48, phi: -1.03, eta: -.55 },
      { type: "muon", charge: 1, pt: 41, phi: 2.8, eta: -.97 },
    ],
  },
];

function standardCollisionEvent(index) {
  const event = standardCollisionEvents[Math.max(0, index) % standardCollisionEvents.length];
  const missing = event.objects.reduce(([x, y], { pt, phi }) =>
    [x - pt * Math.cos(phi), y - pt * Math.sin(phi)], [0, 0]);
  const magnitude = Math.hypot(...missing);
  return { ...event, missing, magnitude };
}

function collisionEventLabel(event) {
  const met = event.magnitude >= .5 ? `${Math.round(event.magnitude)} GeV` : "≈ 0 GeV";
  return `${event.title} · MET ${met}`;
}

function drawStandardCollisionObjects(context, experiment, event, center, sweep, { longitudinal = false, trackerZoom = false } = {}) {
  if (sweep <= 0) return;
  const cms = experiment.ip === 5;
  const radii = cms ? { electron: 1.5, jet: 2.6, muon: 7 } : { electron: 1.78, jet: 3.8, muon: 10 };
  const scale = trackerZoom ? cmsTrackerZoomUnitsPerMeter
    : longitudinal ? (cms ? 7.6 : 5.6) : experiment.crossSection.scale;
  const trackingRadius = trackerZoom ? experiment.crossSection.parts[1].rings.at(-1) * scale : Infinity;
  function point(object, angle, distance) {
    if (longitudinal) {
      // Keep z along the beam. Only the vertical component of the transverse plane is visible.
      return [center[0] + distance * Math.sinh(object.eta), center[1] + distance * Math.sin(angle)];
    }
    return transversePoint(center, distance, angle);
  }

  for (const object of event.objects) {
    const { color } = collisionObjectStyles[object.type];
    const fullReach = radii[object.type] * scale;
    const reach = sweep * fullReach;
    if (object.type === "jet") {
      if (!trackerZoom) {
        const edges = [-.21, .21].map(offset => point(object, object.phi + offset, reach));
        context.fillStyle = color + "33";
        traced(context, [center, ...edges], color, 1.2, true);
        context.fill();
      }
      for (let prong = -2; prong <= 2; prong++) {
        const distance = Math.min(trackingRadius, reach * (1 - .07 * Math.abs(prong)));
        const tip = point(object, object.phi + prong * .085, distance);
        traced(context, [center, tip], color + "bf", .9);
        if (!trackerZoom && sweep > .84) disc(context, ...tip, 2, color);
      }
    } else {
      const leptonPoint = distance => point(object, object.phi + object.charge * .16 * (distance / fullReach - 1), distance);
      const visibleReach = Math.min(reach, trackingRadius);
      const path = Array.from({ length: 12 }, (_, step) => leptonPoint(visibleReach * step / 11));
      traced(context, path, color, 1.8);
      if (!trackerZoom && sweep > .84 && object.type === "electron") {
        const end = path.at(-1);
        context.fillStyle = color;
        context.fillRect(end[0] - 2.5, end[1] - 2.5, 5, 5);
      }
      if (!trackerZoom && sweep > .84 && object.type === "muon") {
        for (const fraction of [.73, .88, 1]) disc(context, ...leptonPoint(reach * fraction), 2.4, color);
      }
    }
  }
  if (!longitudinal && !trackerZoom && event.magnitude >= .5 && sweep > .66) {
    const angle = Math.atan2(event.missing[1], event.missing[0]);
    const radius = clamp(event.magnitude * 1.2, 24, experiment.crossSection.reach * scale * .94);
    const color = collisionObjectStyles.met.color;
    const end = transversePoint(center, radius, angle);
    context.save();
    context.setLineDash([4, 4]);
    traced(context, [center, end], color, 1.7);
    context.restore();
    arrow(context, ...end, angle, color, 8);
  }
}
