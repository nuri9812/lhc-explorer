"use strict";
const jpText = (ko, en) => preferences.language === "en" ? en : ko;
const jpRefs = {
  acc:["J-PARC · Accelerators","https://www.j-parc.jp/researcher/Acc/en/index.html"],
  site:["J-PARC · Facility plan","https://www.j-parc.jp/c/en/uploads/2024/J-PARC_Brochure20241204.pdf#page=2"],
  linac:["J-PARC · Linac","https://j-parc.jp/documents/pdf/iac/ATAC2003_Report_to_IAC.pdf#page=9"],
  rcs:["J-PARC · RCS charge exchange","https://j-parc.jp/symposium/j-parc2014/abstract_book/July13-PM2/AS-13-PM2/AS-13-PM2-3_Saha_Pranab.pdf"],
  pion:["PDG · Charged pion properties","https://pdg.lbl.gov/2011/tables/rpp2011-tab-mesons-light.pdf"],
  timing:["T2K · Bunch timing","https://ddd.uab.cat/pub/tesis/2023/hdl_10803_687849/cjv1de1.pdf#page=87"],
  sk:["T2K · Cherenkov rings","https://t2k-experiment.org/wp-content/uploads/NuePressReleaseV2.pdf#page=3"],
  mr:["KEK · Main Ring","https://conference-indico.kek.jp/event/326/contributions/6857/attachments/4594/7426/Session3_2_MTCAWS2025_JP_sugiyama_digitizer.pdf#page=4"],
  primary:["Beamline TDR · §2","https://arxiv.org/pdf/1908.05141#page=13"],
  secondary:["Beamline TDR · §3","https://arxiv.org/pdf/1908.05141"],
  near:["ND280 Upgrade TDR","https://arxiv.org/pdf/1901.03750"],
  submet:["SUBMET · PTEP 2026","https://doi.org/10.1093/ptep/ptag017"],
  bars:["SUBMET · LP 2025","https://indico.cern.ch/event/1493037/contributions/6562738/attachments/3122742/5658596/proceeding_lp2025_submet_v1.pdf#page=2"],
  t2k:["T2K · Experiment","https://t2k-experiment.org/t2k/"]
};
const jpStages = ["linac","rcs","mr","arc","target","decay","mumon","monitor","sk"];
const jpNear = ["ingrid","nd280","submet"];
const jpLessons = {
  linac:{
    name:"Linac",view:"H⁻ · RFQ → DTL → SDTL → ACS",value:"400 MeV",ref:"linac",
    title:jpText("전자 두 개를 달고 출발하는 이유","Why start with two electrons?"),
    intro:jpText("이온원에서 수소 원자에 전자를 하나 더 붙인 H⁻를 만듭니다. 선형가속기는 이 음이온을 가속합니다. 나중에 전자를 벗겨 전하 부호를 바꾸면 이미 돌고 있는 양성자와 같은 궤도에 새 빔을 쌓을 수 있습니다.","The source supplies H⁻, hydrogen with an extra electron. The linac accelerates these ions. Removing both electrons later reverses the charge and lets fresh protons join the stored beam."),
    meaning:jpText("RCS 입구에서 H⁻ 한 개가 가진 운동에너지입니다.","Kinetic energy per negative ion at RCS injection."),
    caption:jpText("전극 사이에서 연속적인 빔이 짧은 묶음으로 바뀝니다. 관 길이와 RF 주기는 개념적으로 표시했습니다.","The incoming beam forms short bunches between electrodes. Tube lengths and RF timing are illustrative."),
    notes:[
      ["RFQ",jpText("네 전극의 교류 전기장이 두 횡방향을 번갈아 집속합니다. 전극 표면의 주기적인 굴곡은 축 방향 전기장을 만들어 빠른 이온과 느린 이온을 시간상 모읍니다.","Alternating fields focus in the two transverse planes. Modulated vane surfaces add a longitudinal field that groups faster and slower ions in time.")],
      ["DTL · SDTL",jpText("이온은 틈의 전기장으로 에너지를 얻습니다. 전기장이 반대로 바뀌는 동안에는 금속 관 안을 지나고, 속도가 높아지면 다음 틈까지의 거리도 길어집니다.","Ions gain energy in gaps and drift inside conducting tubes during field reversal. Faster particles cover longer distances between gaps.")],
      ["ACS",jpText("고리 모양 결합 셀이 가속 셀 사이에서 RF 에너지를 전달합니다. 마지막 구간에서 얻은 에너지가 클수록 RCS 입사 때 빔 자체의 전기적 반발이 미치는 영향이 작아집니다.","Annular coupling cells transfer RF energy between accelerating cells. Higher injection energy mitigates the effects of space charge in the RCS.")]
    ]
  },
  rcs:{
    name:"RCS",view:"RCS · H⁻ → p + 2e⁻",value:"3 GeV · 25 Hz",ref:"rcs",
    title:jpText("박막을 지나 양성자로","From negative ions to protons"),
    intro:jpText("탄소 박막의 원자와 상호작용하며 H⁻가 전자 두 개를 잃습니다. 양성자가 된 빔은 RCS의 자기장에 맞춰 휘어지고 여러 바퀴에 걸쳐 축적됩니다.","Interactions with a carbon foil remove both electrons. The protons now bend onto the RCS orbit, where successive turns accumulate."),
    meaning:jpText("40 ms마다 한 주기입니다. 두 번치씩 MR 또는 물질·생명과학 실험시설(MLF)로 보냅니다.","One cycle lasts 40 ms. Two bunches go to the MR or the Materials and Life Science Experimental Facility (MLF)."),
    caption:jpText("보라색 H⁻가 박막을 지납니다. 노란 점은 이탈한 전자, 청록색 점은 양성자 번치입니다.","Violet H⁻ crosses the foil. Amber marks stripped electrons and teal marks proton bunches."),
    notes:[
      [jpText("전하 교환","Charge exchange"),jpText("입사 빔과 저장 빔은 전하 부호가 반대여서 같은 자석에서 반대로 휩니다. 박막에서 부호가 바뀌는 위치를 이용해 두 빔의 궤도를 연결합니다.","Incoming ions and stored protons bend in opposite directions in the same field. Changing charge at the foil joins their orbits.")],
      ["Painting",jpText("모든 양성자를 같은 위치와 각도로 넣으면 중심 밀도가 너무 높아집니다. 입사 중 닫힌 궤도를 조금씩 바꿔 입자를 더 넓은 위상 공간에 분배합니다.","Packing protons at one position and angle raises core density. Moving the closed orbit during injection spreads charge through phase space.")],
      ["RCS → MR",jpText("RF가 두 번치를 가속하는 동안 자석의 세기를 함께 올립니다. 주링을 채울 때는 네 차례의 추출을 사용하고 다른 주기에는 MLF에도 빔을 공급합니다.","The magnets ramp with the RF acceleration of two bunches. Four extractions fill the MR. Other cycles can supply the MLF.")]
    ]
  },
  mr:{
    name:"MR",view:"Main Ring · FX",value:"3 → 30 GeV",ref:"mr",
    title:jpText("두 개씩 네 번, 한 바퀴에 추출","Four pairs out in one turn"),
    intro:jpText("MR은 RCS의 두 번치를 네 차례 받아 여덟 번치를 만듭니다. 에너지를 높인 뒤 빠른 추출(FX) 키커가 한 바퀴 안에 모두 중성미자 빔라인으로 꺼냅니다.","The Main Ring receives four transfers of two bunches. After acceleration, fast-extraction kickers send all eight bunches to the neutrino beamline within one turn."),
    meaning:jpText("30 GeV는 표적에 입사하는 양성자 하나의 운동에너지입니다. 여덟 번치가 한 번에 나가는 묶음을 스필이라고 합니다.","30 GeV is the kinetic energy of each proton at the target. The eight extracted bunches form one spill."),
    caption:jpText("단계별로 번치가 두 개씩 늘어납니다. 추출 직전의 빈 구간은 키커 전류가 올라갈 시간을 줍니다.","Bunches accumulate in pairs. An empty interval lets the extraction kicker field rise."),
    notes:[
      ["RF",jpText("RF 버킷은 도착 시각과 에너지가 조금 달라도 입자를 안정한 위상 근처에 가두는 영역입니다. 번치 사이에는 입자가 거의 없는 시간이 있습니다.","An RF bucket confines particles near a stable phase despite small timing and energy errors. The bunches are separated by gaps.")],
      ["FX · SX",jpText("FX에서는 키커가 빔을 밀어내고 셉텀이 추출 궤도와 순환 궤도를 갈라놓습니다. 하드론 실험시설에는 여러 바퀴에 걸쳐 서서히 꺼내는 느린 추출도 사용합니다.","A kicker moves the beam across a septum that separates extracted and circulating trajectories. Slow extraction to the hadron hall instead takes many turns.")],
      ["POT",jpText("POT는 표적에 입사한 양성자 누계입니다. 스필당 양성자 수가 같아도 반복 주기가 짧으면 평균 빔 출력이 커집니다. P ≈ Nₚ Eₚ / T입니다.","POT counts protons on target. For fixed protons per spill, a shorter repetition period increases average power, P ≈ Nₚ Eₚ / T.")]
    ]
  },
  arc:{
    name:jpText("1차 빔라인","Primary"),view:"Preparation · Arc · Final focus",value:"80.7° / 3.647°",ref:"primary",
    title:jpText("표적에 도달하는 방향 맞추기","Steering onto the target"),
    intro:jpText("준비 구간에서 빔의 폭과 진행 방향을 맞춥니다. 아크의 초전도 자석이 빔을 서쪽으로 휘게 하고, 마지막 집속 구간이 표적 중앙으로 안내합니다.","Preparation magnets match the beam envelope and direction. Superconducting magnets bend the beam westward. Final focusing centres it on the target."),
    meaning:jpText("80.7°는 수평면에서의 편향, 3.647°는 마지막 구간의 하향 각도입니다. 검출기의 오프축 각도 2.5°와 기준이 다릅니다.","80.7° is the horizontal bend and 3.647° the final downward inclination. The 2.5° detector off-axis angle has a different reference."),
    caption:jpText("위는 평면도, 아래는 종단면입니다. 하향 기울기는 확대했습니다.","Plan above and elevation below. The downward slope is exaggerated."),
    notes:[
      ["Bρ = p/q",jpText("쌍극자 성분은 기준 궤도를 휘게 하고 사중극자 성분은 빔을 집속합니다. 아크의 복합 기능 자석은 두 역할을 한 자석 안에 구현합니다.","Dipole fields bend the reference orbit and quadrupole gradients focus the beam. Combined-function magnets provide both in the arc.")],
      ["CT · ESM",jpText("전류 변성기(CT)는 번치 전류가 유도하는 신호로 세기를 잽니다. 정전기 모니터(ESM)는 반대쪽 전극의 신호 차이로 빔 중심이 얼마나 치우쳤는지 구합니다.","A current transformer measures intensity from induced signals. Electrostatic monitors compare opposing electrodes to find the centroid.")],
      ["OTR",jpText("표적 직전 금속 박막의 경계를 지나는 양성자는 전이복사를 냅니다. 그 빛의 영상을 이용해 빔의 중심과 폭을 확인합니다. 한쪽으로 치우치면 표적 가열도 비대칭이 됩니다.","Protons crossing a metal foil boundary produce optical transition radiation. Its image reveals spot size and offset before the target, where misalignment can cause uneven heating.")]
    ]
  },
  target:{
    name:jpText("표적·혼","Target · horns"),view:"Graphite · Horn 1 / 2 / 3",value:"Ø 26 mm × 0.90 m",ref:"secondary",
    title:jpText("파이온의 전하를 골라 모으기","Selecting the pion charge"),
    intro:jpText("30 GeV 양성자가 첫 번째 혼 내부의 흑연 표적에 부딪힙니다. 만들어진 파이온과 카온은 여러 방향으로 튀어나옵니다. 세 개의 자기 혼이 한쪽 전하를 우선 모읍니다.","30 GeV protons strike graphite inside the first horn. Pions and kaons emerge at many angles. Three magnetic horns preferentially focus one charge sign."),
    meaning:jpText("흑연 막대의 지름과 길이입니다. 혼의 설계 펄스 전류는 320 kA입니다.","Graphite rod diameter and length. The design pulsed horn current is 320 kA."),
    caption:jpText("극성을 바꿔 모이는 전하와 바깥으로 휘는 전하를 비교하세요. 선은 대표 궤적입니다.","Reverse the polarity to compare focused and deflected charges. Paths are representative."),
    notes:[
      ["C",jpText("표적 길이는 핵 상호작용 길이의 약 두 배입니다. 짧으면 충돌하지 않은 양성자가 많고, 길면 만들어진 2차 입자가 다시 물질과 반응할 가능성이 커집니다.","The target spans about two interaction lengths. A short rod lets protons escape. A longer rod also increases reinteractions of secondaries.")],
      ["Bφ ∝ I/r",jpText("동축 도체 사이에는 원주 방향 자기장이 생깁니다. 로런츠 힘 qv × B의 방향은 입자의 전하나 전류 방향을 반대로 하면 뒤집힙니다. 전하가 없는 중성미자는 직접 집속되지 않습니다.","A toroidal field forms between coaxial conductors. Reversing either current or particle charge reverses qv × B. Neutral neutrinos cannot be focused directly.")],
      ["Horn 1 → 3",jpText("첫 혼은 큰 각도로 나온 입자를 포획하고 다음 혼들이 진행 방향을 정돈합니다. 전하 선택이 완전하지 않아 반대 종류의 중성미자와 전자 맛 성분도 남습니다.","The first horn collects wide-angle particles. Later horns refine the direction. Imperfect charge selection leaves wrong-sign and electron-flavour components.")]
    ]
  },
  decay:{
    name:jpText("붕괴 구간","Decay"),view:"π → μ + ν · He",value:"94 m",ref:"secondary",
    title:jpText("파이온이 비행하며 붕괴합니다","Pion decay in flight"),
    intro:jpText("헬륨을 채운 터널에서 파이온이 뮤온과 중성미자로 붕괴합니다. 양전하 파이온에서는 뮤온 중성미자가, 음전하 파이온에서는 뮤온 반중성미자가 나옵니다.","In a helium-filled tunnel, pions decay into muons and neutrinos. Positive pions yield muon neutrinos and negative pions yield muon antineutrinos."),
    meaning:jpText("빔라인 TDR에서 정의한 붕괴 터널 길이입니다. 모든 파이온이 끝까지 가기 전에 붕괴하는 것은 아닙니다.","Decay volume length in the beamline TDR. Some pions reach the end without decaying."),
    caption:jpText("부모 파이온의 에너지를 바꾸면 평균 비행거리와 터널 안에서 붕괴할 확률이 달라집니다.","Vary the parent energy to see the mean flight length and probability of decay inside the tunnel."),
    notes:[
      ["βγcτ",jpText("움직이는 파이온의 수명은 실험실에서 γ배 길어집니다. 평균 비행거리는 βγcτ이며 개별 입자가 붕괴하는 위치는 무작위입니다.","Time dilation extends the laboratory lifetime by γ. The mean flight length is βγcτ, while individual decay positions fluctuate.")],
      ["1 − exp(−L/λ)",jpText("터널 입구에서 출발해 직선으로 움직이는 파이온을 가정합니다. 산란과 벽 손실을 무시하면 길이 L 안에서 붕괴할 확률은 이 식으로 구합니다.","For a pion travelling straight from the entrance, this gives its probability of decay within L, ignoring scattering and wall losses.")],
      ["π · K · μ",jpText("주성분은 파이온의 두 입자 붕괴에서 옵니다. 카온과 뮤온의 붕괴도 에너지 분포에 기여합니다. 실제 선속 계산에는 표적에서의 입자 생성률과 혼의 수용 범위가 필요합니다.","Two-body pion decays dominate. Kaon and muon decays also contribute. Flux predictions require hadron production and horn acceptance.")]
    ]
  },
  mumon:{
    name:"MUMON",view:"Beam dump · MUMON",value:"2 × (7 × 7)",ref:"primary",
    title:jpText("뮤온으로 빔 방향을 확인합니다","Checking direction with muons"),
    intro:jpText("빔 덤프가 남은 강입자를 흡수합니다. 높은 운동량의 뮤온은 덤프를 통과합니다. 바로 뒤의 MUMON은 뮤온이 어느 위치에 많이 도달했는지 번치마다 측정합니다.","The dump absorbs residual hadrons. High-momentum muons penetrate it. Immediately downstream MUMON measures the transverse muon profile for each bunch."),
    meaning:jpText("실리콘 PIN 다이오드와 이온화 챔버가 각각 7 × 7 배열입니다. 센서 중심 간격은 25 cm입니다.","One silicon PIN array and one ionisation-chamber array, each on a 25 cm pitch."),
    caption:jpText("좌측은 측면, 우측은 센서 정면입니다. 밝은 칸일수록 신호가 큽니다. 가상 빔 중심을 옮겨 보세요.","Side view at left and sensor face at right. Brighter cells receive more signal. Move the model centroid."),
    notes:[
      ["pμ ≳ 5 GeV/c",jpText("덤프를 통과하는 뮤온은 운동량이 높은 일부입니다. 뮤온과 중성미자는 같은 붕괴에서 나오지만 MUMON이 보는 분포와 중성미자 스펙트럼은 다릅니다.","Only sufficiently energetic muons penetrate the dump. Muons and neutrinos share parents, but MUMON samples a different momentum range.")],
      ["Si · Gas",jpText("실리콘에서는 전자와 정공이, 기체에서는 이온과 전자가 생깁니다. 전기장으로 전하를 모아 위치별 통과량을 추정합니다.","Ionisation creates electron–hole pairs in silicon and ions and electrons in gas. Electric fields collect charge to measure local flux.")],
      ["MUMON → INGRID",jpText("뮤온 신호는 즉시 빔 변화를 알려 줍니다. 중성미자 자체의 방향은 더 먼 INGRID에서 많은 상호작용을 모아 독립적으로 확인합니다.","Muons give prompt feedback. INGRID independently checks neutrino direction by accumulating interactions farther downstream.")]
    ]
  }
};
Object.assign(jpLessons,{
  monitor:{
    name:jpText("근거리 검출기","Near site"),view:"Neutrino Monitor Building",value:"280 m",ref:"t2k",
    title:jpText("한 건물에서 보는 세 방향","Three sight lines in one building"),
    intro:jpText("표적에서 280 m 떨어진 곳에 INGRID, ND280, SUBMET이 있습니다. 빔 축을 따라가면 INGRID, 축에서 2.5° 벗어난 방향에는 ND280이 있습니다. SUBMET은 지하 2층에서 표적을 향합니다.","INGRID, ND280 and SUBMET share a building 280 m from the target. INGRID is on axis. ND280 is 2.5° off axis. SUBMET faces the target on B2."),
    meaning:jpText("검출기 이름을 선택해 구조와 판독 방식을 확인하세요.","Select a detector to explore its geometry and readout."),
    caption:jpText("표적에서 본 축 이격을 펼친 개념도입니다. 좌우 방향과 층간 높이는 실제 건물 단면과 다릅니다. 점선 χ는 가설입니다.","Projected offsets from the target, with directions unfolded. This is not a surveyed floor plan. Dashed χ is hypothetical."),
    notes:[
      ["INGRID",jpText("축 위에서 중성미자 반응률의 공간 분포를 재 빔 방향을 감시합니다.","Monitors beam pointing from the on-axis spatial event distribution.")],
      ["ND280",jpText("원거리 검출기와 같은 오프축 각도에서 진동 전의 선속과 반응 단면적을 제약합니다.","Constrains flux and interactions before oscillation at the same off-axis angle as the far detector.")],
      ["SUBMET",jpText("별도 실험으로, 표적에서 생성될 수 있는 전하가 극히 작은 입자를 탐색합니다.","An independent search for very weakly charged particles potentially produced at the target.")]
    ]
  },
  ingrid:{
    name:"INGRID",view:"INGRID · On-axis",value:"0°",ref:"t2k",
    title:jpText("철 속에서 일어난 반응 찾기","Finding interactions in iron"),
    intro:jpText("빔 중심을 가로지르는 수평·수직 모듈의 반응 수를 비교합니다. 각 모듈의 철판은 중성미자가 반응할 물질을 제공하고 섬광층은 반응으로 나온 하전 입자를 기록합니다.","Compare interaction counts along the horizontal and vertical arms. Iron provides target nuclei and scintillator planes register charged particles from neutrino interactions."),
    meaning:jpText("빔 축 중심을 기준으로 좌우·상하 반응률을 비교합니다.","Relative rates on either side of the axis reveal the beam centroid."),
    caption:jpText("십자 배열의 두 팔을 정면에 투영했습니다. 우측은 한 모듈의 철판과 섬광층을 확대한 예입니다.","The two arms are projected onto one face. At right is a schematic iron/scintillator stack."),
    notes:[
      ["νμ + Fe",jpText("전하 전류 반응에서 긴 뮤온 궤적이 생길 수 있습니다. 여러 층의 신호를 연결해 반응점을 추정합니다.","Charged-current events can produce long muon tracks. Hits in successive planes locate the vertex.")],
      ["Veto",jpText("바깥에서 들어온 입자를 걸러내기 위해 모듈 외곽의 신호와 궤적 시작점을 함께 검사합니다.","Outer veto hits and track origins help reject particles entering from outside.")],
      ["POT",jpText("위치별 반응 수를 표적 양성자 수로 정규화하면 빔 세기의 변화와 방향 변화를 구분하는 데 유용합니다.","Normalising counts to protons on target helps distinguish intensity changes from pointing shifts.")]
    ]
  },
  nd280:{
    name:"ND280",view:"ND280 · SuperFGD / HA-TPC / TOF",value:"2.5°",ref:"near",
    title:jpText("여러 각도의 입자를 함께 추적하기","Tracking at large angles"),
    intro:jpText("업그레이드된 상류부는 작은 섬광 큐브로 반응점을 찾고 위아래 기체 트래커로 큰 각도의 궤적을 측정합니다. 외곽의 비행시간 검출기가 입자의 진행 방향을 구분합니다.","The upgraded upstream region locates vertices with scintillator cubes. Gas trackers above and below measure steep tracks. Time-of-flight panels resolve their direction."),
    meaning:jpText("수퍼카미오칸데와 같은 오프축 각도입니다. 두 검출기의 표적 물질과 수용 범위는 다릅니다.","The off-axis angle matches Super-K. Target materials and acceptances differ."),
    caption:jpText("종단면에서 신규 상류부와 기존 하류부를 함께 표시했습니다. 자석과 외부 열량계는 생략했습니다.","Longitudinal view of the upgraded and retained sections. Magnet and outer calorimeters omitted."),
    notes:[
      ["SuperFGD",jpText("약 200만 개의 1 cm 섬광 큐브에 세 방향으로 파장 변환 섬유를 통과시킵니다. 세 투영을 결합하면 짧은 양성자 궤적도 3차원으로 복원할 수 있습니다.","Three orthogonal wavelength-shifting fibres traverse each of roughly two million 1 cm scintillator cubes. Combining views resolves short proton tracks in 3D.")],
      ["HA-TPC",jpText("기체에서 생긴 전자가 전기장을 따라 이동합니다. 도착 위치와 시간으로 공간점을 복원하고 자기장 속 곡률과 에너지 손실로 운동량과 입자 종류를 추정합니다.","Ionisation electrons drift in an electric field. Arrival time and position give space points. Magnetic curvature and ionisation yield constrain momentum and particle type.")],
      ["TOF",jpText("외곽 섬광판과 내부의 검출 시각을 비교하면 안에서 나간 입자와 밖에서 들어온 배경을 구별할 수 있습니다.","Timing relative to the outer panels distinguishes outgoing particles from incoming background.")]
    ]
  },
  submet:{
    name:"SUBMET",view:"SUBMET · B2 · χ",value:"2 × 10 × 8 = 160",ref:"submet",
    title:jpText("두 층에서 미세한 빛 찾기","Looking for two faint signals"),
    intro:jpText("SUBMET은 양성자와 표적의 충돌에서 생성될 수 있는 미세전하 입자 χ를 찾습니다. 검출기는 빔 축에서 약 5 m, 표적 방향 기준 약 1° 벗어난 지하 2층에 있습니다.","SUBMET searches for hypothetical millicharged particles χ from proton–target interactions. On B2 it sits about 5 m from the axis, roughly 1° as viewed from the target."),
    meaning:jpText("두 층에 각각 80개 모듈이 있습니다. 각 모듈은 5 × 5 × 150 cm³ 플라스틱 섬광체와 광전자증배관(PMT)으로 구성됩니다.","Each layer has 80 modules. Each module combines a 5 × 5 × 150 cm³ plastic scintillator with a photomultiplier tube (PMT)."),
    caption:jpText("가상 신호와 배경을 비교하세요. 위는 두 층을 따로 본 정면도, 아래는 한 쌍의 측면과 전압 파형입니다. 실측 사건이나 발견을 뜻하지 않습니다.","Compare simulated signals and backgrounds. Separate front views above, one aligned pair and voltage traces below. These are illustrative, not observed candidates."),
    notes:[
      ["χ · EJ-200",jpText("가설 입자 χ가 물질을 이온화하면 섬광이 납니다. 속도가 같을 때 평균 이온화 손실은 대략 전하의 제곱에 비례하므로 신호가 전자 한 개 수준까지 작아질 수 있습니다.","If χ ionises the plastic, scintillation light is produced. At fixed speed mean ionisation loss scales approximately with charge squared, so signals can approach the single-photoelectron level.")],
      ["R7725 · SPE",jpText("광음극에서 나온 광전자를 여러 다이노드에서 증폭해 전압 펄스로 읽습니다. 표적 방향으로 정렬된 두 모듈에서 작은 펄스가 예상 시간차 안에 들어오는지 확인합니다.","A photocathode releases a photoelectron. Dynodes multiply it into a measurable pulse. Aligned modules must register small pulses with compatible timing.")],
      ["Afterpulse",jpText("큰 뮤온 펄스 뒤 PMT에 늦게 생긴 펄스가 다음 번치의 신호처럼 보일 수 있습니다. 이전 펄스의 면적과 시간차를 이용해 이 배경을 추정합니다. 두 층의 일치만으로 발견을 판정할 수 없습니다.","Delayed PMT pulses after a large muon signal can mimic a later bunch. The parent pulse area and elapsed time help predict this background. Coincidence alone cannot establish discovery.")]
    ]
  },
  sk:{
    name:"Super-K",view:"Tokai → Kamioka",value:"295 km · 2.5°",ref:"t2k",
    title:jpText("먼 곳에서 달라진 맛 측정하기","Measuring flavour change"),
    intro:jpText("빔 축에서 2.5° 벗어난 곳에서 약 0.6 GeV에 모이는 에너지 분포를 이용합니다. 수퍼카미오칸데는 물속에서 중성미자와 반응해 나온 하전 입자의 체렌코프 빛을 봅니다.","At 2.5° off axis the energy spectrum peaks near 0.6 GeV. Super-K observes Cherenkov light from charged particles produced by neutrino interactions in water."),
    meaning:jpText("280 m 근거리 측정으로 예측한 스펙트럼과 295 km 뒤의 관측을 비교해 뮤온 맛 소실과 전자 맛 출현을 연구합니다.","Near data constrain predictions for muon-flavour disappearance and electron-flavour appearance 295 km away."),
    caption:jpText("꺾인 구간은 거리 생략입니다. 오른쪽은 물탱크의 광센서가 보는 대표적인 단일 고리입니다.","The break compresses the baseline. The right panel shows a representative single ring on the photosensors."),
    notes:[
      ["Off-axis",jpText("두 입자 붕괴에서 관측 각도를 고정하면 넓은 부모 파이온 에너지 범위가 좁은 중성미자 에너지 범위에 기여할 수 있습니다.","At a fixed angle in two-body decay, a broad parent pion energy range can feed a narrow neutrino energy band.")],
      ["L / E",jpText("질량 고유상태가 이동하면서 서로 다른 위상을 얻습니다. 중성미자의 맛을 측정할 확률은 비행거리와 에너지의 비에 따라 달라집니다.","Mass eigenstates accumulate different phases. The flavour probabilities depend on baseline divided by energy.")],
      ["H₂O",jpText("입자가 물속의 빛보다 빠르면 빛이 원뿔 모양으로 퍼집니다. 뮤온은 선명한 고리를, 전자기 샤워는 대체로 퍼진 고리를 만듭니다.","Particles moving faster than light in water produce a cone of light. Muons tend to give sharp rings, electromagnetic showers fuzzier ones.")]
    ]
  }
});
