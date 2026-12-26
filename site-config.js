/**
 * 대신부동산 홈페이지 단일 설정 및 데이터 파일 (site-config.js)
 * - 연락처, 영업시간, 개설등록번호, 매물 기준일, 매물 목록, 전문가, 고객 후기를 한곳에서 관리합니다.
 */

// 1. 기본 연락처 · 영업시간 · 등록정보 상수
const PHONE_NUMBER = "02-951-4900";
const SMS_NUMBER = "010-2855-5548";
// 추후 카카오톡 채널 채팅 주소(예: "https://pf.kakao.com/_xxxxx/chat")를 입력하면 카톡 버튼이 자동으로 표시됩니다.
const KAKAO_CHAT_URL = "";

const BUSINESS_HOURS = "평일·토 09:00–19:00 / 일·공휴일 휴무 · 부재 시 문자 남겨주시면 회신";
const OPENING_HOURS_SCHEMA = "Mo-Sa 09:00-19:00";

// [직접 입력 필요] 중개사무소 개설등록번호를 입력하세요 (예: "11350-2020-00000")
const BROKERAGE_REGISTRATION_NO = "[개설등록번호]";

// 2. 매물 기준일 (수정 시 추천 매물 섹션 및 카드 기준일이 일괄 변경됩니다)
const LISTINGS_AS_OF = "2026.12.26";

// 3. 오시는 길 정보
const OFFICE_LOCATION = {
  name: "대신공인중개사사무소",
  address: "서울시 노원구 중계로230 주공5단지1상가 104호 대신공인중개사사무소",
  jibunAddress: "중계동 359-3 주공5단지1상가 104호",
  postalCode: "01732",
  lat: 37.6482,
  lng: 127.0759,
  naverMapUrl: "https://map.naver.com/p/search/" + encodeURIComponent("서울시 노원구 중계로230 주공5단지1상가 104호 대신공인중개사사무소"),
  kakaoMapUrl: "https://map.kakao.com/link/search/" + encodeURIComponent("서울시 노원구 중계로 230"),
  transit: "4호선 상계역 · 7호선 중계역 인근 (사전 연락 시 역 픽업 안내)",
  parking: "주공5단지1상가 전용 주차장 무료 이용 가능"
};

// 4. 추천 매물 목록
// - image: 추후 실제 촬영 사진 경로(예: "images/jugong4-402.jpg")로 교체하세요. 비워두거나 깨지면 대체 UI가 자동 표시됩니다.
// - roomsBaths / moveInDate / maintenanceFee / memo: 비워두면("") 상세 팝업에서 자동으로 숨겨집니다.
const LISTINGS = [
  {
    id: "jugong5-501",
    complex: "중계주공5단지",
    dong: "501동",
    dealType: "매매",
    price: "6억 3,000",
    exclusiveArea: "44.52㎡",
    supplyArea: "59B㎡",
    floor: "5/15층",
    direction: "남향",
    badge: "특올수리",
    badgeClass: "bg-primary",
    summary: "특올수리 · 초품아 · 동북선 경전철 출구 앞동",
    image: "주공5단지.png",
    asOf: LISTINGS_AS_OF,
    roomsBaths: "",
    moveInDate: "",
    maintenanceFee: "",
    memo: "내부 특올수리 완료, 초등학교 인접(초품아), 동북선 경전철 예정 출구 앞동 위치의 집주인 확인매물입니다."
  },
  {
    id: "jugong4-402",
    complex: "중계주공4단지",
    dong: "402동",
    dealType: "매매",
    price: "7억 8,000",
    exclusiveArea: "59.39㎡",
    supplyArea: "82㎡",
    floor: "15/15층",
    direction: "남향",
    badge: "재건축",
    badgeClass: "bg-green-600",
    summary: "동북선 출구 앞 · 원광초·중계중 · 주인거주 올수리",
    // [선택 교체] 외부 임시 이미지 → 실제 매물 사진 파일 경로로 교체 가능
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA5-RJnpyJsxaiR7Af5BSkb0ouwBEqNzxuej4puN9eqmZkdSm65nu-wKu4yMAHYDX2Z8oREvxyrVwJmkUpZqr_NFudeA3J0KD-Qlo-9s9ohyhtV2_RfcHJEIwLf7J9PSat_YQJOIPSTexKRBz5EBjKIbRrbFme24ycZSqXKHbQ1TdOOXO4heTt48keWN0ZqOi2615dO19uQ63CVZpaRjAPmvLMAzb4BiGfKPCFv5PIq3cFqxc287_eg46yOREXNvr1FaaqaxD46xjc2",
    asOf: LISTINGS_AS_OF,
    roomsBaths: "",
    moveInDate: "",
    maintenanceFee: "",
    memo: "원광초·중계중 바로 앞 학군 입지, 동북선 출구 인접, 주인거주 올수리 상태의 재건축 추진 단지 확인매물입니다."
  },
  {
    id: "geonyoung3-303",
    complex: "중계동 건영3차",
    dong: "303동",
    dealType: "매매",
    price: "13억",
    exclusiveArea: "84.9㎡",
    supplyArea: "105㎡",
    floor: "4/15층",
    direction: "동향",
    badge: "학군인기",
    badgeClass: "bg-orange-500",
    summary: "을지학군 · 명문학원가 · 빠른입주 가능 · 주차편한동",
    // [선택 교체] 외부 임시 이미지 → 실제 매물 사진 파일 경로로 교체 가능
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5qDHSq-NsqzFQCQm3ErIHEpUN6wmyMTCyKCSVeaKxLkNP-Irp12YTYxOsxKzlTwfg2WufMSJsMg99k-di1X7guEi2GH3kF5AJzvaXeSpY8zw5ekQ6chWDrts3JloVXFMfUV_AwMrixoJYHlNa4GrAaXQYlcaT_818iNgI6goA6NPnTmn1vPmD-p0f2pOhB4u5S0Fp0DEI2JudLTG10lJYxM1w_NyMAe7ln3xd-j2D8rmAB_Hi28xtl_hbUYVQDI-FsDaLukJrVRX6",
    asOf: LISTINGS_AS_OF,
    roomsBaths: "",
    moveInDate: "빠른 입주 가능",
    maintenanceFee: "",
    memo: "을지학군·은행사거리 명문학원가 인접, 주차가 편리한 동으로 빠른 입주 협의가 가능한 확인매물입니다."
  },
  {
    id: "yeomgwang-102",
    complex: "중계동 염광",
    dong: "102동",
    dealType: "매매",
    price: "9억",
    exclusiveArea: "84.5㎡",
    supplyArea: "107B㎡",
    floor: "2/19층",
    direction: "남향",
    badge: "올수리",
    badgeClass: "bg-indigo-600",
    summary: "올수리 · 주인거주 · 상계역세권 · 입주일 협의 가능 · 융자없음",
    image: "",
    asOf: LISTINGS_AS_OF,
    roomsBaths: "",
    moveInDate: "입주일 협의 가능",
    maintenanceFee: "",
    memo: "남향 올수리·주인거주 상태, 상계역세권 접근성 우수, 융자 없는 깔끔한 조건의 확인매물입니다."
  },
  {
    id: "jugong2-207",
    complex: "중계주공2단지",
    dong: "207동",
    dealType: "매매",
    price: "4억 6,000",
    exclusiveArea: "44.52㎡",
    supplyArea: "59㎡",
    floor: "7/15층",
    direction: "남향",
    badge: "로얄층·올수리",
    badgeClass: "bg-amber-500",
    summary: "로얄층 · 나비공원 옆 · 올수리 · 조용한동 · 상계역 도보 8분",
    image: "",
    asOf: LISTINGS_AS_OF,
    roomsBaths: "",
    moveInDate: "",
    maintenanceFee: "",
    memo: "7층 남향 로얄층, 나비공원 인접한 조용한 동, 내부 올수리 및 4호선 상계역 도보 8분 거리 확인매물입니다."
  }
];

// 5. 함께하는 전문가 목록 (이름·직함·소개 문구를 여기서 바로 수정할 수 있습니다)
const EXPERTS = [
  {
    name: "윤효숙 대표",
    role: "공인중개사 · 중계동 분회장",
    roleClass: "text-emerald-600",
    borderClass: "border-emerald-600",
    cardClass: "bg-white border-2 border-emerald-600/40 shadow-md",
    badgeText: "25년 정통 대표",
    badgeClass: "bg-emerald-600",
    imgClass: "object-cover object-center",
    photo: "윤효숙 대표.jpg",
    fallbackPhoto: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjU9fe8FSx3clQ2OBOtwouX0ngsyovNhwbQbii4lmKOl8rIRQ6FAkiG_E31RPxYMdtod_QVqfyK_9Tal-n_aZ2ZwxJ5t7-V9fiEVWV0bir-qRswqsHnMtg7ZGcXDL57T8FkNQmqdF9vFbo0cmy_737tUQsL3xEslQgsYJ1BdDvZvLpcjHwu_V0R7GS6sWfYaZY9WJk-ZYuei7ZDU6gnHbHfavKyVw-C9eG8PiWvLnjfn89HptY8leur1TEZ8pvIwUjgC_k6IOF6fUN",
    quote: "1999년부터 25년간 중계주공 단지의 모든 실거래 변화를 기록해 온 경험으로, 단 1건의 사고 없는 투명한 계약만을 중개합니다."
  },
  {
    name: "양수현 실장",
    role: "공인중개사 · 실무 총괄 (상담·계약 전담)",
    roleClass: "text-primary",
    borderClass: "border-primary",
    cardClass: "bg-white border-2 border-primary/40 shadow-md",
    badgeText: "실무 총괄 전담",
    badgeClass: "bg-primary",
    imgClass: "object-cover object-center scale-110",
    photo: "양수현 실장.jpg",
    fallbackPhoto: "https://lh3.googleusercontent.com/aida-public/AB6AXuAYzVd9lIHdOSurjC8lWbFm131Akv3GqJKKPYVTvN70jI2cNkXStiRQG_hte6u6iAsftWg-wVBTSpse6dFhH4SVsObkQGyqD4Z2BT-WTDycNchMxxtPdvPiO7hczd2quGRyR6TcGysOiql9akvP2B-eiHVJEQCM30k-pfpv6f9-GbQma-CJhBxeTbWM3J1T49K6rlBrFFHZ8lyUXQWMuX6tCJhJMCljwCjJy2_vVYCwVmmHa6J8C4OGp_5jkHBvMSqJ_6Vk48esqzcW",
    quote: "매물 분석부터 현장 안내, 조건 협의, 계약 체결 및 잔금까지 모든 실무를 직접 전담합니다. 국토교통부 실거래가와 KB시세를 바탕으로 매수·매도인 모두가 안심하는 책임 중개를 약속드립니다."
  },
  {
    name: "조승관 총괄 매니저",
    role: "노원구 대표 부동산종합플랫폼 현장 리포터",
    roleClass: "text-purple-600",
    borderClass: "border-purple-600",
    cardClass: "bg-white border-2 border-purple-600/40 shadow-md",
    badgeText: "현장 리포터",
    badgeClass: "bg-purple-600",
    imgClass: "object-contain object-center bg-white",
    photo: "총괄매니저.jpg",
    fallbackPhoto: "https://lh3.googleusercontent.com/aida-public/AB6AXuBBvvZ-XJzjcS3UN8vg6xRAbawJWBotI9CyaZwLE4JVo2GYlHs5oJ094OTJLHBcv_bEIAalJJuPaks86wrfPc_i4TQY36-JrEmgBdMfb8syhnJGRljaQT0z6AWv8-t1DEJdr-HYQ-GrqrujqsONBztCGa6oqRIZxYVcZEeDY-jmwqAgDTFgzx1I5xAV58NP_CwOisAp7lAO_AZy9ISIhdj31wbtgrVqsaZW_YYfF_hRQT0ZfHolBLPgy2s05wQvpKlQ3XTccvbj4z3M",
    quote: "신속·정확한 현장 안내로 처음 방문하시는 고객님도 편안하게 매물을 보실 수 있도록 최선을 다하겠습니다."
  }
];

// 6. 고객 후기 / 최근 거래 요약 (추후 실제 후기 확보 시 추가)
const REVIEWS = [];

window.SITE_CONFIG = {
  PHONE_NUMBER,
  SMS_NUMBER,
  KAKAO_CHAT_URL,
  BUSINESS_HOURS,
  OPENING_HOURS_SCHEMA,
  BROKERAGE_REGISTRATION_NO,
  LISTINGS_AS_OF,
  OFFICE_LOCATION,
  LISTINGS,
  EXPERTS,
  REVIEWS
};

