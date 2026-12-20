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
      "A minimum-bias trigger in a top quark study using 2023 PbPb data requires coincident signals in both forward calorimeters (HF) and at least one neutron in either zero-degree calorimeter (ZDC). Events that fail this condition may pass a different trigger path."),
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
      lang("L1은 전체 검출기의 정밀한 재구성을 기다리지 않고 제한된 정보로 승인 여부를 정합니다. 승인을 받은 교차의 데이터를 읽어 소프트웨어 단계로 보냅니다.",
        "L1 decides on a subset of the detector information without waiting for detailed reconstruction. An accept initiates readout for software processing."),
      lang("관심 영역은 후보의 위치 정보입니다. 이 영역 바깥의 신호를 모두 버린다는 뜻은 아닙니다.",
        "A region of interest tells later processing where to look first. It does not imply that data outside it are discarded."),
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
      lang("전용 하드웨어 L1 대신 첫 소프트웨어 단계가 부분 재구성을 이용해 선별합니다. 선택된 사건은 보정값을 준비하는 동안 버퍼에 보관합니다.",
        "The first software stage selects on partial reconstruction instead of a hardware L1 decision. Selected events are buffered while calibrations are prepared."),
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
      lang("압축된 데이터를 디스크에 보관합니다. 이후 더 정밀한 보정값으로 비동기 재구성을 수행합니다.",
        "Compressed data are written to disk. Asynchronous reconstruction uses the stored data with improved calibrations.")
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

// One invented event. The five examples are inputs to the illustration,
// not a reconstruction algorithm or measured CMS detector responses.
const leadPF={
  id:"reco", name:"CMS · Particle Flow", beam:lang("3.8 T · 가상 사건","3.8 T · Illustrative event"),
  title:lang("검출기 신호에서 입자 후보까지","From detector signals to particles"),
  intro:lang("전자와 광자는 둘 다 전자기 열량계에 에너지를 남깁니다. A와 B를 번갈아 보세요. 같은 방향으로 이어지는 궤적이 있나요?",
    "Electrons and photons both leave energy in the electromagnetic calorimeter. Compare A and B. Does a charged track point to each deposit?"),
  caption:lang("빔을 정면에서 본 단면입니다. 점은 측정 위치, 색 칸은 에너지가 남은 셀, 실선은 궤적입니다. 원은 살펴볼 에너지 신호, 점선은 궤적과의 연결을 나타냅니다.",
    "View along the beam. Dots mark measured positions, coloured cells show energy deposits, solid lines mark tracks. Circles pick out energy deposits and dashes indicate track associations."),
  topics:[lang("궤적과 에너지","Tracks and energy"),lang("신호가 겹치면","Overlapping signals"),lang("온라인과 오프라인","Online and offline")],
  notes:[
    lang("실리콘 트래커의 여러 층에 남은 측정점(히트)으로 궤적을 맞춥니다. 자기장에서 휘는 방향과 정도로 전하 부호와 횡운동량을 추정합니다. 열량계에서는 이웃한 셀의 에너지로 클러스터를 만듭니다.",
      "A track fits measured points (hits) in the silicon tracker. The direction and amount of bending in the magnetic field give the charge sign and transverse momentum. Calorimeter clusters group energy in nearby cells."),
    lang("Particle Flow는 여러 검출기에서 같은 입자에 해당할 수 있는 신호를 연결해 에너지를 중복으로 세지 않도록 합니다. PbPb에서는 여러 입자의 샤워가 겹칩니다. 궤적을 놓치거나 광자가 전자·양전자 쌍으로 변환될 수도 있어 궤적 유무만으로 입자를 확정할 수 없습니다.",
      "Particle Flow links signals that may come from one particle to avoid counting its energy twice. Showers can overlap in PbPb. Tracks can be missed and photons can convert into electron–positron pairs. A track alone does not settle the identity."),
    lang("고수준 트리거(HLT)는 사건을 저장할지 판단할 때도 속도에 맞춰 최적화한 재구성을 사용합니다. 저장한 사건은 오프라인에서 다시 재구성할 수 있습니다. 이 네 화면은 원리를 나눠 보여 주며, 특정 트리거의 실행 순서는 아닙니다.",
      "The high-level trigger (HLT) already uses reconstruction optimised for speed when deciding what to store. Stored events can be reconstructed again offline. The four views explain the principle, not the sequence of a specific trigger path.")
  ],
  refs:[["CMS · PbPb §2","https://arxiv.org/pdf/2604.27091"],["CMS · Particle Flow §4","https://arxiv.org/pdf/1706.04965"]],
  layers:[
    [lang("히트","Hits"),lang("트래커의 점과 열량계 셀, 바깥 뮤온 검출기의 신호를 봅니다.","Inspect silicon hits, calorimeter cells and the outer muon detectors.")],
    [lang("궤적·클러스터","Tracks & clusters"),lang("점을 따라 궤적을 맞추고 에너지가 모인 셀을 묶습니다.","Fit tracks to hits and group nearby calorimeter cells into clusters.")],
    [lang("연결","Links"),lang("궤적을 검출기 바깥쪽으로 연장해 일치하는 신호가 있는지 봅니다.","Extrapolate tracks outwards to look for matching signals.")],
    [lang("후보","Candidates"),lang("연결한 신호를 함께 해석해 입자의 종류와 에너지 또는 운동량을 추정합니다.","Combine the linked signals to estimate particle type and energy or momentum.")]
  ],
  samples:[
    {
      tag:"A", symbol:"e⁻", name:lang("전자","Electron"), track:true, ecal:true,
      signals:lang("실리콘 히트와 ECAL에 모인 에너지가 보입니다.","Silicon hits and a concentration of energy in ECAL."),
      link:lang("트래커의 궤적이 전자기 열량계(ECAL)의 클러스터와 만납니다.","The track matches a cluster in the electromagnetic calorimeter (ECAL)."),
      estimate:lang("충돌점에서의 궤적 운동량과 ECAL 에너지를 함께 씁니다. 제동복사로 방출한 광자의 에너지도 고려합니다.",
        "Combine track momentum at the vertex with ECAL energy, accounting for photons radiated by bremsstrahlung.")
    },{
      tag:"B", symbol:"γ", name:lang("광자","Photon"), ecal:true,
      signals:lang("ECAL에 에너지가 모여 있고 그 안쪽에 트래커 히트가 보이지 않습니다.","Energy is concentrated in ECAL with no visible tracker hits inside it."),
      link:lang("이 ECAL 클러스터에는 대응하는 하전 입자 궤적이 없습니다.","No reconstructed charged track matches this ECAL cluster."),
      estimate:lang("전자·양전자 쌍으로 변환되지 않은 광자 예시입니다. 에너지는 ECAL에서 측정합니다.",
        "This example shows an unconverted photon. Its energy comes from ECAL.")
    },{
      tag:"C", symbol:"h⁺", name:lang("하전 강입자","Charged hadron"), track:true, ecal:true, hcal:true,
      signals:lang("실리콘 히트와 ECAL·HCAL 두 곳의 에너지 신호가 보입니다.","Silicon hits and deposits in both ECAL and HCAL."),
      link:lang("궤적이 ECAL의 작은 신호와 강입자 열량계(HCAL)의 클러스터로 이어집니다.","The track points to a small ECAL deposit and a hadron calorimeter (HCAL) cluster."),
      estimate:lang("궤적 운동량과 보정한 ECAL·HCAL 에너지를 함께 씁니다. 이 정보만으로 양성자와 양전하 파이온을 구별하지는 않습니다.",
        "Combine the track momentum with calibrated ECAL and HCAL energies. This does not distinguish a proton from a positive pion.")
    },{
      tag:"D", symbol:"h⁰", name:lang("중성 강입자","Neutral hadron"), hcal:true,
      signals:lang("HCAL에 에너지가 모여 있고 그 안쪽에 트래커 히트가 보이지 않습니다.","Energy is concentrated in HCAL with no visible tracker hits inside it."),
      link:lang("이 예에서는 HCAL의 클러스터로 이어지는 하전 입자 궤적이 없습니다.","No reconstructed charged track points to this HCAL cluster."),
      estimate:lang("강입자 샤워에 대한 열량계 응답을 보정해 에너지를 추정합니다. 여기서는 HCAL에만 에너지가 남은 경우입니다.",
        "Use calorimeter energy corrected for the response to hadronic showers. This example has a deposit in HCAL only.")
    },{
      tag:"E", symbol:"μ⁻", name:lang("뮤온","Muon"), track:true, muon:true,
      signals:lang("안쪽 트래커와 바깥 뮤온 검출기에 히트가 보입니다.","Hits in both the inner tracker and the outer muon chambers."),
      link:lang("트래커 궤적과 자석 바깥의 뮤온 검출기에서 찾은 짧은 궤적들이 일치합니다.","The inner track matches track segments in muon chambers outside the solenoid."),
      estimate:lang("열량계를 통과하며 적은 에너지만 남깁니다. 운동량은 주로 자기장 속 궤적의 곡률로 구합니다.",
        "A muon typically leaves little energy in the calorimeters. Its momentum comes from track curvature in the magnetic field.")
    }
  ]
};
