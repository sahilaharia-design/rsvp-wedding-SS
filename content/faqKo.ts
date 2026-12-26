// Korean FAQ. Same ids, audiences and links as the English list in
// faqContent.ts; keep the two in step. AI-drafted. The one extra category,
// 'from-korea', is Korean only. Its visa and arrival-card facts come from the
// Indian government pages linked there, checked 25 December 2026.
import type { FaqCategory } from './faqContent'

export const faqKo: FaqCategory[] = [
  {
    id: 'save-the-date',
    title: '날짜 안내',
    items: [
      { id: 'when-bride', audience: 'bride', question: '결혼식은 언제인가요?', answer: '여러분을 위한 축하 행사는 2027년 1월 20일(수)부터 21일(목)까지 델리 피탐푸라에서 열립니다.' },
      { id: 'early-arrival-bride', audience: 'bride', question: '20일 전에 도착해도 되나요?', answer: '물론입니다. 다만 행사는 1월 20일(수)에 시작하며 그 전날에는 없습니다. 더 일찍 오신다면 그 기간의 교통과 숙박은 직접 준비해 주세요.' },
      { id: 'event-dates-groom', audience: 'groom', question: '행사 날짜가 어떻게 되나요?', answer: '2027년 1월 20일(수)부터 22일(금)까지 델리 피탐푸라에서 진행됩니다. 주요 행사는 20일과 21일이며, 22일은 별도 행사가 아닌 체크아웃 날입니다. 저희의 초대와 축제는 전날이 아닌 20일부터 시작합니다.' },
      { id: 'wedding-date-groom', audience: 'groom', question: '결혼식은 언제인가요?', answer: '결혼 예식은 2027년 1월 21일(목)입니다. 하루 전인 1월 20일(수)부터 다른 결혼 행사들이 시작됩니다.' },
      { id: 'schedule', question: '행사 일정이 어떻게 되나요?', answer: '네 번의 축하 행사가 있습니다. 1월 20일(수): 메헨디 오전 11시 – 오후 2시, 약혼식 & 칵테일 오후 5:30 – 11:30. 1월 21일(목): 할디 오전 10:30 – 오후 2:30, 결혼식(바라트 오후 7시). 각 행사의 이야기는 테마와 의상 안내 페이지에서 볼 수 있습니다.', link: 'themes' },
      { id: 'printed-itinerary', audience: 'groom', question: '상세 일정표를 받을 수 있나요?', answer: '네. 1월 20일(수)에 도착해서 체크인하실 때, 인쇄된 상세 일정표와 결혼 기념품을 함께 드립니다.' },
      { id: 'hashtag', question: '#SakshiKoMilaKinara는 무엇인가요?', answer: '저희 결혼식 해시태그입니다. 행사 사진을 공유하실 때 사용해 주세요.' },
    ],
  },
  {
    id: 'from-korea',
    title: '한국에서 오시는 분',
    items: [
      { id: 'korea-visa', question: '인도 비자가 필요한가요?', answer: '네, 필요합니다. 한국 국적자는 델리 공항에서 도착비자(Visa-on-Arrival)를 받을 수 있습니다.\n\n• 대상: 관광·사업·회의·의료 목적, 60일 이내\n• 여권: 유효기간 6개월 이상\n• 준비물: 도착비자 신청서(VoA Application Form), 왕복 또는 다음 목적지 항공권, 체류 경비\n• 수수료: 1인당 2,000루피 또는 이에 해당하는 외화\n• 이용 불가: 외교·관용 여권 소지자, 인도에 거주하거나 직업이 있는 분, 본인이나 부모·조부모가 파키스탄에서 태어났거나 영주권이 있는 분\n\n규정은 바뀔 수 있으니 출발 전에 공식 안내를 확인해 주세요(2026년 12월 기준).', source: { href: 'https://indianvisaonline.gov.in/visa/visa-on-arrival.html', label: '비자 공식 안내 (영어)' } },
      { id: 'korea-arrival-card', question: '출발 전에 작성해야 하는 것이 있나요?', answer: '네. 외국인은 인도 도착 전 72시간 이내에 온라인으로 e-Arrival Card(전자 입국신고서)를 작성해야 합니다. 무료이며 비자를 대신하지는 않습니다.', source: { href: 'https://indianvisaonline.gov.in/earrival/', label: 'e-Arrival Card 작성 (영어)' } },
      { id: 'korea-time', question: '한국과 시차가 얼마나 되나요?', answer: '델리는 한국보다 3시간 30분 느립니다. 예를 들어 델리의 오전 11시는 한국의 오후 2시 30분입니다. 이 사이트의 행사 시간은 모두 델리 현지 시간입니다.' },
      { id: 'korea-power', question: '콘센트 어댑터가 필요한가요?', answer: '인도의 전압은 230V이며 콘센트 모양이 한국과 다를 수 있습니다. 멀티 어댑터를 챙기시길 권합니다.' },
    ],
  },
  {
    id: 'travel',
    title: '교통과 도착',
    items: [
      { id: 'confirm-travel', audience: 'groom', question: '도착 정보를 꼭 알려야 하나요?', answer: '네. 도착 정보 양식을 작성해 주시면 숙박을 준비하고, 해당되는 경우 델리 안에서의 픽업을 조율할 수 있습니다. 델리까지의 교통편은 하객께서 직접 예약하고 관리해 주세요.', link: 'travelDetails' },
      { id: 'who-books-travel', audience: 'groom', question: '표는 그쪽에서 예약해 주나요, 직접 해야 하나요?', answer: '편하신 항공편이나 기차를 직접 예약해 주세요. 델리까지 오는 교통편은 하객 부담입니다. 도착하신 뒤에는 숙박을 저희가 책임지며, 지원 시간대에 도착하시면 공항이나 역에서의 픽업을 조율합니다(다음 질문 참고). 1월 델리는 안개로 항공편과 기차가 지연될 수 있으니 여유를 두고 예약해 주세요.' },
      { id: 'travel-deadline', audience: 'groom', question: '아직 도착 정보를 못 보냈어요. 지금도 되나요?', answer: '네. 예상 시간이라도 좋으니 가능한 한 빨리 도착 정보 양식을 작성해 주세요. 같은 휴대폰 번호로 언제든 수정할 수 있습니다.' },
      { id: 'arrival-date-time', audience: 'groom', question: '언제 도착하도록 계획해야 하나요?', answer: '2027년 1월 20일(수)에 도착하도록 계획해 주세요. 양식에서 예상 시간을 골라 주시면 됩니다. 오전 6–11시 픽업 시간대에 해당하면 다음 질문을 확인해 주세요.' },
      { id: 'early-arrival', audience: 'groom', question: '하루 일찍, 또는 20일 전에 도착해도 되나요?', answer: '물론입니다. 다만 저희의 초대는 행사가 시작되는 1월 20일(수)부터이며 전날은 포함되지 않습니다. 숙박 예약, 픽업, 행사 모두 20일부터입니다. 더 일찍 오신다면 추가 기간의 숙박과 교통은 직접 준비해 주시고, 도착 정보 양식의 메모 칸에 알려 주세요.', link: 'travelDetails' },
      { id: 'delhi-pickup', audience: 'groom', question: '델리에 도착하면 픽업이 있나요?', answer: '픽업 시간: 1월 20일(수) 오전 6:00 – 11:00. 이 시간에는 델리 공항이나 기차역에서의 픽업을 조율합니다. 개별 차량보다는 가능한 한 도착 시간이 비슷한 분들을 함께 모십니다. 원활한 준비를 위해 정확한 도착 정보를 미리 보내 주세요.' },
      { id: 'pickup-outside-window', audience: 'groom', question: '픽업 시간 외나 다른 날에 도착하면 어떻게 하나요?', answer: '괜찮습니다. 다만 단체 픽업은 1월 20일 오전 6–11시에만 운영됩니다. 그 외 시간이나 다른 날(20일 이전 또는 21일)에는 호텔까지의 교통편을 직접 준비해 주시고, 양식의 메모 칸에 계획을 알려 주세요.' },
      { id: 'check-in-time', audience: 'groom', question: '체크인은 몇 시인가요? 일찍 체크인할 수 있나요?', answer: '체크인은 오후 2시입니다. 이른 체크인은 보장할 수 없지만, 객실은 준비되는 대로 배정되므로 도착하셨을 때 준비되어 있으면 바로 이용하실 수 있습니다.' },
      { id: 'tickets-not-booked-yet', audience: 'groom', question: '아직 표를 예매하지 않았으면 어떻게 하나요?', answer: '괜찮습니다. 다만 기차 예약은 이미 열렸고 빨리 마감되니 서둘러 주세요. 지금은 예상 시간으로 양식을 제출하시고, 예약 후 같은 휴대폰 번호로 다시 작성하면 중복 없이 정보가 수정됩니다. 항공편은 보통 더 일찍 예약할 수 있으니 편명이 나오면 바로 추가해 주세요.' },
      { id: 'train-booking-window', audience: 'groom', question: '기차 예약이 열렸나요?', answer: '네. 인도 철도는 출발 60일 전부터 예약을 받으므로, 2027년 1월 19일(화) 출발(20일 아침 델리 도착) 열차는 2026년 11월 20일(금)에 예약이 열렸습니다. 라즈다니 특급은 빨리 마감되니 IRCTC에서 가능한 한 빨리 예약해 주세요. 만석이거나 대기 상태라면 다른 열차나 항공편을 알아보신 뒤 도착 정보 양식을 수정해 주세요.', link: 'travelDetails' },
      { id: 'mumbai-rajdhani', audience: 'groom', question: '뭄바이에서 라즈다니로 가요. 어떤 열차와 역인가요?', answer: '뭄바이–델리 라즈다니 두 편 모두 20일 도착에 적합하며, 오전 6–11시 픽업 시간 안에 델리에 도착합니다. 2027년 1월 19일(화) Mumbai Central(MMCT)에서 탑승하세요. 가깝다면 Borivali에서도 탈 수 있습니다. Mumbai Rajdhani(12951)는 오후 5시경 출발해 New Delhi(NDLS)에 오전 8시 30분경 도착합니다. August Kranti Rajdhani(12953)는 오후 5시 10분경 출발해 Hazrat Nizamuddin(NZM)에 오전 9시 45분경 도착해 아주 편한 도착 시간입니다. 양식에서는 가장 가까운 시간대를 골라 주세요. 시간과 운행 요일은 바뀔 수 있으니 예약할 때 IRCTC나 NTES에서 확인해 주세요. 1월 델리에는 안개가 끼니 여유를 두세요.' },
      { id: 'which-airport-station', audience: 'groom', question: '델리의 어느 공항이나 역으로 예약해야 하나요?', answer: '항공편은 델리 인디라 간디 국제공항(DEL)입니다. 거의 모든 분이 이 공항으로 오시니 이곳을 선택하세요. 기차는 New Delhi(NDLS)와 Hazrat Nizamuddin(NZM) 모두 픽업에 좋습니다. 다른 델리 역(Old Delhi, Anand Vihar)에 도착해도 괜찮으며, 도착 정보 양식의 메모 칸에 알려 주세요.' },
      { id: 'update-details', audience: 'groom', question: '계획이 바뀌었어요. 도착 정보를 어떻게 수정하나요?', answer: '같은 휴대폰 번호로 도착 정보 양식을 다시 작성하시면 중복 없이 기존 정보가 수정됩니다. 표를 예약한 후를 포함해 필요할 때마다 몇 번이든 가능합니다.', link: 'travelDetails' },
      { id: 'id-upload', audience: 'groom', question: '신분증 사진은 왜 업로드해야 하나요?', answer: '픽업과 숙박 준비에만 사용합니다. 본인과 동행인의 여권, 아다르(Aadhaar), 운전면허증 모두 가능합니다. 호텔 체크인 때 필요하니 신분증 원본도 꼭 가져오세요.' },
      { id: 'checkout', audience: 'groom', question: '체크아웃은 언제인가요?', answer: '1월 22일(금) 낮 12시입니다.' },
      { id: 'return-travel', audience: 'groom', question: '돌아가는 표는 언제로 예약해야 하나요?', answer: '결혼식은 1월 21일(목) 저녁이고 체크아웃은 1월 22일(금) 낮 12시입니다. 21일 밤이 아닌 22일 체크아웃 이후로 돌아가는 일정을 잡아 주세요. 1월에는 안개로 이른 아침 출발이 지연될 수 있어, 22일에 조금 늦게 출발하면 여유가 있습니다.' },
      { id: 'departure-transport', audience: 'groom', question: '돌아갈 때 교통편이 준비되나요?', answer: '네. 1월 22일(금) 낮 12시 체크아웃 후 델리 공항이나 기차역까지의 교통편을 준비합니다. 다른 곳으로 가신다면 교통편을 직접 준비해 주세요.' },
    ],
  },
  {
    id: 'venues',
    title: '행사장과 이동',
    items: [
      { id: 'same-venue', audience: 'groom', question: '모든 행사가 같은 장소에서 열리나요?', answer: '메헨디, 약혼식 & 칵테일, 할디는 피탐푸라의 Ramada by Wyndham에서 열립니다. 결혼식은 가까운 Club Victoria by Kawatra에서 열립니다.' },
      { id: 'wedding-venue-location', audience: 'groom', question: '결혼식장은 어디인가요?', answer: 'Club Victoria by Kawatra이며, 피탐푸라의 Keshav Mahavidyalaya 근처 D.C.P. Office 옆에 있습니다. The Sheridan by Kawatra라는 이름으로도 검색됩니다. 홈 화면의 길찾기 버튼을 이용해 주세요.' },
      { id: 'wedding-venue-transport', audience: 'groom', question: '결혼식장까지 교통편이 있나요?', answer: '네. 호텔(주 행사장)과 결혼식장 사이의 교통편을 저희가 준비하니 따로 신경 쓰지 않으셔도 됩니다.' },
    ],
  },
  {
    id: 'food-stay',
    title: '식사와 숙박',
    items: [
      { id: 'meals-arranged', audience: 'groom', question: '행사 기간에 식사가 제공되나요?', answer: '네. 결혼 행사 관련 식사가 하객을 위해 준비되니 걱정하지 마세요. 점심과 행사 식사를 포함한 예정된 식사가 모두 포함됩니다.' },
      { id: 'food-options', audience: 'groom', question: '채식과 자이나교식 음식이 있나요?', answer: '네. 행사에서 채식과 자이나교식(Jain) 음식을 모두 드실 수 있습니다.' },
      { id: 'separate-orders', audience: 'groom', question: '호텔에서 따로 주문하면 어떻게 되나요?', answer: '결혼 행사에 포함된 식사는 저희가 부담합니다. 룸서비스, 음료 등 개인적으로 호텔 메뉴에서 추가 주문하신 것은 호텔에 직접 계산해 주세요.' },
      { id: 'hotel-expenses', audience: 'groom', question: '어떤 호텔 비용을 직접 내야 하나요?', answer: '숙박과 저희가 안내해 드린 사항은 저희가 부담합니다. 추가 룸서비스, 미니바나 개인 구매, 세탁 등 개별적으로 요청하신 호텔 서비스는 호텔에 직접 결제해 주세요.' },
      { id: 'room-issue', audience: 'groom', question: '객실에 문제가 있으면 어떻게 하나요?', answer: '청소, 비품, 시설, 객실 키 등 객실 관련 사항은 평소 호텔에 묵을 때처럼 프런트에 직접 문의해 주세요. 호텔 직원이 가장 빠르게 도와드릴 수 있고, 저희는 그 시간에 여러분과 함께 축제를 즐길 수 있습니다.' },
    ],
  },
  {
    id: 'nearby',
    title: '근처 편의 시설',
    items: [
      { id: 'rani-bagh', audience: 'groom', question: '약, 쇼핑, 생필품은 어디서 구하나요?', answer: '약 400m 거리에 Rani Bagh Market이 있어 약, 개인용품, 쇼핑 등에 편리합니다. 짧은 거리는 E-릭샤(전동 삼륜차)를 쉽게 탈 수 있습니다.' },
    ],
  },
  {
    id: 'mehndi',
    title: '메헨디',
    items: [
      { id: 'mehndi-when', question: '메헨디는 언제인가요?', answer: '2027년 1월 20일(수) 오전 11시 – 오후 2시입니다. 메헨디는 손에 헤나로 무늬를 그리는 결혼 전 행사입니다.' },
      { id: 'mehndi-rsvp', question: '참석 여부는 어떻게 알려야 하나요?', answer: '메헨디 참석 회신에서 이름과 참석, 불참, 아직 미정 중 하나를 알려 주세요. 여러 명을 한 번에 추가할 수 있습니다.', link: 'mehndiRsvp' },
      { id: 'mehndi-not-sure', question: '아직 올 수 있을지 모르겠어요.', answer: '괜찮습니다. 우선 “아직 미정”을 선택하시고 확정되면 알려 주세요.' },
    ],
  },
  {
    id: 'makeup',
    title: '준비와 메이크업',
    items: [
      { id: 'makeup-arranged', question: '메이크업이 제공되나요?', answer: '직접 제공하지는 않습니다. 편하게 고르실 수 있도록 피탐푸라 근처 미용실 안내를 준비했으며, 원하시는 아티스트를 예약하셔도 됩니다.', link: 'makeup' },
      { id: 'makeup-window', question: '준비 시간은 언제인가요?', answer: '1월 20일과 21일 오후 3–5시입니다. 미용실 왕복과 메이크업을 모두 포함한 두 시간이며, 늦어도 오후 5시까지는 호텔로 돌아와 주세요.' },
      { id: 'makeup-pay', question: '미용실이나 아티스트 비용은 누가 내나요?', answer: '선택하신 미용실에 직접 연락, 예약, 결제하시고 호텔 왕복 교통편도 직접 준비해 주세요.' },
    ],
  },
  {
    id: 'wear',
    title: '의상',
    items: [
      { id: 'dress-code', question: '행사마다 드레스 코드가 있나요?', answer: '네. 메헨디는 초록빛을 살짝 더한 꽃무늬와 파스텔입니다. 약혼식 & 칵테일은 보석 색조의 칵테일 정장으로, 여성은 드레스(가운)만 가능하며 사리, 레헹가 등 인도 전통 의상은 입지 않습니다. 할디는 강황이 묻어도 괜찮은 편한 옷감의 분홍 계열입니다. 결혼식은 아이보리, 샴페인, 골드의 인도식 정장입니다.' },
      { id: 'wear-more', question: '더 자세한 안내와 아이디어는 어디서 보나요?', answer: '테마와 의상 안내 페이지에서 각 행사의 이야기와 스타일 아이디어를 볼 수 있습니다.', link: 'themes' },
      { id: 'guest-guide', question: '다운로드할 수 있는 안내서가 있나요?', answer: '네. 하객 안내서 PDF(영어)에 모든 내용이 정리되어 있습니다.', link: 'guide' },
    ],
  },
  {
    id: 'weather',
    title: '날씨와 짐 싸기',
    items: [
      { id: 'weather-expect', question: '날씨는 어떤가요?', answer: '1월 말은 델리의 한겨울입니다. 낮에는 보통 맑고 쾌적한 18–20°C 정도입니다. 아침과 밤은 보통 6–8°C로 쌀쌀하고 한파 때는 더 내려갈 수 있으며, 이른 시간에는 안개가 흔합니다. 가벼운 겨울비가 올 수도 있으니 출발 며칠 전에 일기 예보를 확인하세요.' },
      { id: 'pack-clothes', question: '추위에 대비해 무엇을 챙겨야 하나요?', answer: '겹쳐 입을 옷을 준비하세요. 따뜻한 재킷이나 코트, 숄이나 스톨, 아침저녁용 내복이 좋습니다. 저녁 행사에는 드레스나 인도 의상 위에 숄이나 케이프를, 셰르와니나 정장 위에는 블레이저나 재킷을, 오전 할디에는 따뜻한 카디건을 추천합니다. 메헨디(오전 11시 – 오후 2시)는 하루 중 가장 따뜻한 시간입니다.' },
      { id: 'pack-essentials', question: '델리 겨울에 또 챙길 것이 있나요?', answer: '겨울 공기가 건조하니 보습제, 립밤, 자외선 차단제가 도움이 됩니다. 이른 아침을 위한 따뜻한 양말과 편한 막힌 신발, 겨울비에 대비한 작은 우산도 챙기세요.' },
      { id: 'fog-travel', audience: 'groom', question: '안개로 항공편이나 기차가 지연될 수 있나요?', answer: '그럴 수 있습니다. 1월 델리는 특히 이른 아침에 안개가 흔해 항공편과 기차가 가끔 지연됩니다. 공항이나 역으로 출발하기 전에 운행 상태를 확인하시고, 선택할 수 있다면 가장 이른 편보다 픽업 시간대의 뒤쪽에 도착하는 편이 여유 있습니다. 픽업은 1월 20일 오전 6–11시입니다. 지연으로 이 시간을 넘기면 호텔까지 직접 이동해 주시고, 계획이 바뀌면 같은 휴대폰 번호로 도착 정보를 수정해 주세요.', link: 'travelDetails' },
    ],
  },
  {
    id: 'good-to-know',
    title: '알아 두면 좋아요',
    items: [
      { id: 'languages', question: '다른 언어로도 볼 수 있나요?', answer: '네. 상단의 언어 버튼에서 영어, 힌디어, 구자라트어, 한국어를 선택할 수 있습니다.' },
      { id: 'switch-side', question: '다른 쪽 하객 페이지에 들어온 것 같아요. 바꿀 수 있나요?', answer: '네. 상단의 전환 링크로 Sakshi 측과 Dr. Sahil 측 하객 페이지를 오갈 수 있습니다.', link: 'switchAudience' },
      { id: 'rsvp-guests', question: '함께 오는 사람들을 위해 따로 할 일이 있나요?', answer: '이미 회신하셨다면 본인과 명단의 동행인 모두 준비됩니다. 이 부분에서 더 하실 일은 없습니다.' },
      { id: 'food-options-bride', audience: 'bride', question: '채식과 자이나교식 음식이 있나요?', answer: '네. 행사에서 채식과 자이나교식(Jain) 음식을 모두 드실 수 있습니다.' },
      { id: 'contact', question: '더 궁금한 점은 누구에게 연락하나요?', answer: 'Ashok & Chetana Haria(Dr. Sahil의 부모님)께 연락해 주세요. 안내에 없는 내용도 기꺼이 도와드립니다.' },
    ],
  },
]
