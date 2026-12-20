"use strict";

// Alternative views at the collision point, not successive accelerator stages.
// The only selection evaluated here is the published CMS example below.
const leadReadout={
  CMS:{
    id:"trigger", name:"CMS · DAQ", beam:"Run 3",
    title:lang("여러 검출기의 신호를 한 사건으로","Building an event from a crossing"),
    intro:lang("열량계와 뮤온 검출기의 빠른 정보로 하드웨어 트리거(L1)가 먼저 판단합니다. 승인되면 검출기별로 보관하던 같은 교차의 데이터를 읽고 한 사건으로 모읍니다.",
      "A hardware trigger (L1) uses fast information from the calorimeters and muon detectors. On acceptance, fragments held across the detector for that crossing are read out and assembled into an event."),
    number:"HF− ∧ HF+ ∧ ZDC",
    key:lang("2023년 PbPb 데이터로 톱 쿼크를 연구한 분석의 최소 편향 트리거 예시입니다. 양쪽 전방 열량계(HF)에 동시 신호가 있고, 어느 한쪽 영도 열량계(ZDC)에서 중성자가 하나 이상 검출돼야 합니다.",
      "A minimum-bias trigger in a top quark study using 2023 PbPb data requires coincident signals in both forward calorimeters (HF) and at least one neutron in either zero-degree calorimeter (ZDC)."),
    caption:lang("L1 승인 후 소프트웨어 트리거(HLT)의 한 경로만 보여줍니다. 체크한 HF 신호는 동시에 들어온 것으로 봅니다. 이 조건을 놓쳐도 다른 경로로 기록될 수 있습니다.",
      "One high-level trigger (HLT) path after L1 acceptance. Checked HF signals are assumed coincident. Another path may still select the event if this condition fails."),
    topics:["L1",lang("사건 조립","Event building"),"HLT"],
    notes:[
      lang("열량계는 입자가 남긴 에너지를, 뮤온 검출기는 통과한 입자의 흔적을 전기 신호로 바꿉니다. 전체 신호를 다 읽기 전에 일부 정보로 빠르게 선별합니다.",
        "Calorimeters register deposited energy; muon detectors register particle crossings. A fast decision uses a subset of the resulting signals before full readout."),
      lang("같은 교차에서 읽어낸 여러 조각을 묶습니다. 이렇게 조립한 한 사건에 실제 핵 충돌이 꼭 한 번만 들어 있는 것은 아닙니다.",
        "Fragments from the accepted crossing are combined. A single assembled event need not contain exactly one nuclear interaction."),
      lang("HLT는 조립된 데이터에서 물리량을 재구성합니다. 예시 논문의 다른 경로는 HLT에서 횡운동량이 7 GeV를 넘는 뮤온을 요구합니다. 저장 후 분석 조건은 별도입니다.",
        "The HLT reconstructs physics objects. A different path in this study requires a muon with transverse momentum above 7 GeV at the HLT. Offline analysis cuts are separate.")
    ],
    refs:[["CMS · PbPb §4","https://arxiv.org/pdf/2604.27091"],["CMS · Run 3 §§9–11","https://arxiv.org/pdf/2309.05466"]]
  },
  ATLAS:{
    id:"trigger", name:"ATLAS · TDAQ", beam:"L1 / HLT",
    title:lang("빠른 신호로 먼저 찾는 관심 영역","Locating regions of interest"),
    intro:lang("열량계와 뮤온 계통의 빠른 신호로 L1이 후보를 찾습니다. 승인된 교차의 데이터를 읽은 뒤, 소프트웨어 트리거(HLT)가 더 정밀한 정보로 판단합니다.",
      "L1 uses fast calorimeter and muon signals to find candidates. Data from accepted crossings are read out for a more precise software decision by the high-level trigger (HLT)."),
    number:"RoI · HLT",
    key:lang("예를 들어 뮤온 후보가 나온 방향을 관심 영역(RoI)으로 지정하면 HLT가 그 주변부터 자세히 살펴볼 수 있습니다.",
      "A muon candidate can define a region of interest (RoI), giving the HLT a place to start a more detailed search."),
    caption:lang("격자는 검출기 방향을 펼친 개념도입니다. 테두리는 후보 영역을, 아래는 저장까지 간 한 경로를 보여줍니다. PbPb 전용 선택 조건이 아닙니다.",
      "The grid represents detector directions. The outline marks a candidate region. This accepted path illustrates the general system, not a PbPb selection."),
    topics:["L1","RoI","HLT"],
    notes:[
      lang("L1은 전체 검출기의 정밀한 재구성을 기다리지 않고 제한된 정보로 승인 여부를 정합니다.",
        "L1 decides on a subset of the detector information without waiting for detailed reconstruction."),
      lang("관심 영역은 후보의 위치 정보입니다. 이 영역 바깥의 신호를 모두 버린다는 뜻은 아닙니다.",
        "A region of interest is a location supplied to subsequent processing, not an instruction to discard all other detector data."),
      lang("소프트웨어가 후보를 다시 검사하고, 트리거 조건을 통과한 사건을 기록합니다. 적용 조건은 관측 대상에 따라 다릅니다.",
        "Software checks candidates and events passing the trigger are recorded. Selections depend on the physics signature.")
    ],
    refs:[["ATLAS · Trigger & DAQ","https://atlas.cern/Discover/Detector/Trigger-DAQ"]]
  },
  LHCb:{
    id:"trigger", name:"LHCb · HLT", beam:"Run 3",
    title:lang("두 번의 재구성 사이에 데이터를 보관합니다","A buffer between reconstruction passes"),
    intro:lang("Run 3의 LHCb는 검출기 데이터를 읽어 소프트웨어로 선별합니다. 첫 단계인 HLT1이 GPU에서 궤적 등을 빠르게 재구성하고 선택한 데이터를 디스크에 임시 보관합니다.",
      "In Run 3, LHCb reads out detector data for software selection. HLT1 reconstructs tracks and other information on GPUs and buffers selected data on disk."),
    number:"HLT1 → HLT2",
    key:lang("버퍼에 데이터가 머무르는 동안 검출기 위치와 응답을 보정합니다. HLT2는 CPU에서 이 보정값으로 더 완전한 재구성과 선별을 수행합니다.",
      "The buffer allows time for detector alignment and calibration. HLT2 uses the updated constants on CPUs for full reconstruction and selection."),
    caption:lang("점은 검출기 층에 남은 신호, 선은 이를 이은 궤적 예시입니다. Run 3의 일반 구조이며 PbPb 전용 선별 조건은 표시하지 않습니다.",
      "Dots represent detector hits and lines illustrate fitted tracks. This is the general Run 3 architecture, not a PbPb-specific selection."),
    topics:["HLT1",lang("디스크 버퍼","Disk buffer"),"HLT2"],
    notes:[
      lang("전용 하드웨어 L1 대신 첫 소프트웨어 단계가 부분 재구성을 이용해 선별합니다.",
        "The first software stage selects on partial reconstruction instead of a hardware L1 decision."),
      lang("임시 버퍼는 최종 저장소가 아닙니다. 두 단계가 서로 다른 속도로 처리할 수 있게 해 줍니다.",
        "This temporary disk buffer is not the final recording. It allows the stages to run at different rates."),
      lang("두 번째 단계의 출력은 분석 경로에 따라 다릅니다. 모든 원시 신호를 항상 저장하는 것은 아닙니다.",
        "The recorded content depends on the selection stream. It need not contain all raw signals.")
    ],
    refs:[["LHCb · Run 3","https://arxiv.org/pdf/2307.03689"],["LHCb · HLT1 / HLT2","https://arxiv.org/pdf/2306.09873"]]
  },
  ALICE:{
    id:"trigger", name:"ALICE · O²", beam:"Run 3",
    title:lang("충돌마다 멈추지 않고 읽는 ALICE","Reading ALICE continuously"),
    intro:lang("Run 3 PbPb 운전에서 시간투영챔버(TPC)는 신호를 연속으로 읽습니다. 입자가 기체를 이온화하면 전자가 전기장을 따라 이동하고, 끝판에서 그 위치와 도달 시간을 측정합니다.",
      "In Run 3 PbPb operation the time projection chamber (TPC) is read continuously. Particles ionise gas, electrons drift in an electric field and the end plates measure positions and arrival times."),
    number:lang("시간 프레임","Time frames"),
    key:lang("여러 충돌의 신호가 한 시간 구간에 들어올 수 있습니다. O² 처리 시스템은 GPU로 궤적을 재구성하고 데이터를 압축해 디스크에 기록합니다.",
      "One time interval can contain signals from several collisions. The O² system uses GPUs to reconstruct tracks, compresses data and writes to disk."),
    caption:lang("세로선은 시간 프레임의 경계입니다. 두 줄은 신호가 시간 순서대로 들어오는 예시이며, 점 하나가 충돌 한 번을 뜻하지 않습니다. CMS처럼 교차별 L1 승인 여부를 그리지 않았습니다.",
      "Vertical lines mark time frames. The two rows illustrate incoming signals, not individual collisions. This TPC view has no CMS-style per-crossing L1 gate."),
    topics:["TPC","O²",lang("디스크","Disk")],
    notes:[
      lang("같은 시간에 읽은 전자라도 생성 위치에 따라 이동 시간이 다릅니다. 서로 다른 충돌의 신호가 섞일 수 있습니다.",
        "Drift times vary with the point of origin. Signals read at the same time can come from different interactions."),
      lang("온라인 처리에서 궤적을 찾고 신호를 압축합니다. 프레임 경계가 개별 충돌을 나누는 기준은 아닙니다.",
        "Synchronous processing finds tracks and compresses signals. A time-frame boundary does not separate individual collisions."),
      lang("압축된 데이터를 저장해 두고 더 정밀한 보정값으로 비동기 재구성을 수행합니다.",
        "Stored compressed data allow asynchronous reconstruction with improved calibrations.")
    ],
    refs:[["CERN · ALICE PbPb","https://home.cern/alice-bags-about-twelve-billion-heavy-ion-collisions/"],["CERN · GPU / O²","https://home.cern/lhc-experiments-are-stepping-their-data-processing-game/"]]
  }
};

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
    lang("빔 인터록 시스템은 장치들의 운전 허가 신호를 확인합니다. 허가가 사라지면 빔 덤프를 요청합니다. 검출기 트리거가 개별 사건을 거부하는 것과는 별개입니다.",
      "The beam interlock system checks permits from equipment systems. Withdrawal of the beam permit requests a dump. Rejecting a physics event does not do this."),
    lang("P6에서 추출 키커(MKD)가 빔을 수평으로 틉니다. 이어 셉텀 자석(MSD)이 수직으로 꺾어 고리와 분리합니다. 그림에서는 두 평면을 하나로 펼쳤습니다.",
      "At P6 the extraction kickers (MKD) deflect the beam horizontally. Septum magnets (MSD) bend it vertically away from the ring. The two planes are flattened here."),
    lang("분산 키커(MKB)가 번치마다 도달 위치를 바꿔 에너지를 넓게 분산합니다. 각 추출선 끝에는 길이 약 8 m의 흑연 흡수체(TDE)가 있습니다.",
      "Dilution kickers (MKB) spread the bunch impacts over the absorber face to distribute the energy. Each extraction line ends in a graphite absorber (TDE) about 8 m long.")
  ],
  refs:[["Schmidt · Fig. 15","https://arxiv.org/pdf/1601.05207"],["CERN · Interlocks","https://arxiv.org/pdf/1608.03113"],["LHC · TDE §1","https://arxiv.org/pdf/2110.08783"],["CERN · End of fill","https://home.cern/lhc-report-switch-was-flipped-and-beams-were-dumped/"]]
};
