"use strict";
const leadDump={
  id:"dump",name:lang("P6 · 빔 덤프","P6 · Beam dump"),beam:"LBDS",
  title:lang("순환하던 빔은 어디로 갈까?","Where do the circulating beams go?"),
  intro:lang("충돌에 참여하지 않은 이온은 계속 고리를 돕니다. 운전 중에는 빔 손실과 장치 상태를 감시합니다. 운전 종료나 보호 시스템의 요청으로 남은 두 빔을 꺼냅니다.",
    "Ions that did not interact keep circulating. Beam losses and equipment are monitored throughout operation. At the end of a fill or on a protection request, both remaining beams are extracted."),
  number:lang("3 µs · 빈 구간","3 µs abort gap"),
  key:lang("번치를 넣지 않은 구간이 추출 키커를 지나는 동안 자기장을 올립니다. 이어지는 번치들이 충분한 세기로 꺾여 별도의 추출선으로 들어갑니다.",
    "The extraction kicker field rises as a gap left free of bunches passes. The following bunches receive the full kick into a separate extraction line."),
  caption:lang("두 빔 중 하나를 따라갑니다. 추출 키커(MKD)와 셉텀(MSD)이 빔을 꺼내면 분산 키커(MKB)가 흑연 흡수체(TDE) 위에 에너지를 넓게 분산합니다. 나선은 열 분포가 아닌 입사 위치 예시입니다.",
    "One of two beams: kickers (MKD) and septa (MSD) extract it, then dilution kickers (MKB) spread impacts across a graphite absorber (TDE). The spiral illustrates impact positions, not heat density."),
  topics:[lang("빔 허가","Beam permit"),"MKD / MSD","MKB / TDE"],
  notes:[
    lang("빔 인터록 시스템은 장치들의 운전 허가 신호를 확인합니다. 허가가 사라지면 빔 덤프를 요청합니다.",
      "The beam interlock system checks permits from equipment systems. Withdrawal of the beam permit requests a dump."),
    lang("P6에서 추출 키커(MKD)가 빔을 수평으로 틉니다. 이어 셉텀 자석(MSD)이 수직으로 꺾어 고리와 분리합니다. 그림에서는 두 평면을 하나로 펼쳤습니다.",
      "At P6 the extraction kickers (MKD) deflect the beam horizontally. Septum magnets (MSD) bend it vertically away from the ring. The two planes are flattened here."),
    lang("분산 키커(MKB)가 번치마다 도달 위치를 바꿔 에너지를 넓게 분산합니다. 각 추출선 끝에는 길이 약 8 m의 흑연 흡수체(TDE)가 있습니다.",
      "Dilution kickers (MKB) spread the bunch impacts over the absorber face to distribute the energy. Each extraction line ends in a graphite absorber (TDE) about 8 m long.")
  ],
  refs:[["Schmidt · Fig. 15","https://arxiv.org/pdf/1601.05207"],["CERN · Interlocks","https://arxiv.org/pdf/1608.03113"],["LHC · TDE §1","https://arxiv.org/pdf/2110.08783"],["CERN · End of fill","https://home.cern/lhc-report-switch-was-flipped-and-beams-were-dumped/"]]
};
