const BASE_URL = 'https://apis.data.go.kr/1543061/abandonmentPublicSrvc';
const SERVICE_KEY = import.meta.env.VITE_PUBLIC_DATA_KEY;

export const SIDO_LIST = [
  { code: '', name: '전체 시/도' },
  { code: '6110000', name: '서울특별시' },
  { code: '6260000', name: '부산광역시' },
  { code: '6270000', name: '대구광역시' },
  { code: '6280000', name: '인천광역시' },
  { code: '6290000', name: '광주광역시' },
  { code: '6300000', name: '대전광역시' },
  { code: '6310000', name: '울산광역시' },
  { code: '5690000', name: '세종특별자치시' },
  { code: '6410000', name: '경기도' },
  { code: '6530000', name: '강원특별자치도' },
  { code: '6430000', name: '충청북도' },
  { code: '6440000', name: '충청남도' },
  { code: '6540000', name: '전북특별자치도' },
  { code: '6460000', name: '전라남도' },
  { code: '6470000', name: '경상북도' },
  { code: '6480000', name: '경상남도' },
  { code: '6500000', name: '제주특별자치도' },
];

export const UPKIND_LIST = [
  { code: '', name: '전체 축종' },
  { code: '417000', name: '개' },
  { code: '422400', name: '고양이' },
  { code: '429900', name: '기타 동물' },
];

function getOffsetDateStr(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function getFallbackAnimals() {
  return [
    {
      desertionNo: '411303202600101',
      kindCd: '[개] 진도믹스',
      colorCd: '백구',
      age: '2024(년생)',
      weight: '16.5(Kg)',
      sexCd: 'M',
      neuterYn: 'N',
      happenDt: getOffsetDateStr(-9),
      happenPlace: '서울특별시 성동구 왕십리로 222 인근',
      noticeNo: '서울-성동-2026-00101',
      noticeSdt: getOffsetDateStr(-9),
      noticeEdt: getOffsetDateStr(1), // D-1 긴급
      processState: '공고중',
      specialMark: '사람을 매우 좋아하고 꼬리를 흔들며 반겨줌. 온순함.',
      careNm: '한국동물구조관리협회',
      careTel: '031-867-9119',
      careAddr: '경기도 양주시 남면 감악산로 63-37',
      orgNm: '서울특별시 성동구',
      popfile: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
    },
    {
      desertionNo: '411321202600202',
      kindCd: '[고양이] 코리안 숏헤어',
      colorCd: '치즈태비',
      age: '2026(년생)',
      weight: '1.8(Kg)',
      sexCd: 'F',
      neuterYn: 'N',
      happenDt: getOffsetDateStr(-7),
      happenPlace: '서울특별시 마포구 연남동 경의선숲길 부근',
      noticeNo: '서울-마포-2026-00202',
      noticeSdt: getOffsetDateStr(-7),
      noticeEdt: getOffsetDateStr(3), // D-3 임박
      processState: '공고중',
      specialMark: '무릎냥이 기질이 있고 애교가 많음. 건강 양호.',
      careNm: '리버티동물보호센터',
      careTel: '02-312-7582',
      careAddr: '서울특별시 마포구 토정로 128',
      orgNm: '서울특별시 마포구',
      popfile: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
    },
    {
      desertionNo: '441378202600303',
      kindCd: '[개] 푸들',
      colorCd: '갈색',
      age: '2022(년생)',
      weight: '4.3(Kg)',
      sexCd: 'F',
      neuterYn: 'Y',
      happenDt: getOffsetDateStr(-10),
      happenPlace: '경기도 성남시 분당구 정자동 탄천 산책로',
      noticeNo: '경기-성남-2026-00303',
      noticeSdt: getOffsetDateStr(-10),
      noticeEdt: getOffsetDateStr(0), // 오늘 마감
      processState: '공고중',
      specialMark: '미용된 상태였으며 배변 훈련이 되어 있는 것으로 보임.',
      careNm: '성남시유기동물보호소',
      careTel: '031-729-2611',
      careAddr: '경기도 성남시 중원구 둔촌대로 557',
      orgNm: '경기도 성남시',
      popfile: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80',
    },
    {
      desertionNo: '426329202600404',
      kindCd: '[개] 말티즈',
      colorCd: '흰색',
      age: '2023(년생)',
      weight: '3.4(Kg)',
      sexCd: 'M',
      neuterYn: 'Y',
      happenDt: getOffsetDateStr(-4),
      happenPlace: '부산광역시 해운대구 좌동 대천공원 입구',
      noticeNo: '부산-해운대-2026-00404',
      noticeSdt: getOffsetDateStr(-4),
      noticeEdt: getOffsetDateStr(6),
      processState: '공고중',
      specialMark: '활발하고 산책을 좋아함. 다른 강아지들과도 잘 지냄.',
      careNm: '부산동물보호센터',
      careTel: '051-832-7119',
      careAddr: '부산광역시 강서구 대저동 2350',
      orgNm: '부산광역시 해운대구',
      popfile: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80',
    },
    {
      desertionNo: '441409202600505',
      kindCd: '[고양이] 러시안 블루',
      colorCd: '회색',
      age: '2025(년생)',
      weight: '3.6(Kg)',
      sexCd: 'M',
      neuterYn: 'Y',
      happenDt: getOffsetDateStr(-8),
      happenPlace: '경기도 수원시 영통구 광교호수공원 인근',
      noticeNo: '경기-수원-2026-00505',
      noticeSdt: getOffsetDateStr(-8),
      noticeEdt: getOffsetDateStr(2), // D-2 임박
      processState: '공고중',
      specialMark: '조용하고 차분한 성격. 캔 간식을 잘 먹음.',
      careNm: '수원시동물보호센터',
      careTel: '031-228-3328',
      careAddr: '경기도 수원시 영통구 광교호수로 140',
      orgNm: '경기도 수원시',
      popfile: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=80',
    },
  ];
}

export async function fetchSigunguList(uprCd) {
  if (!uprCd || !SERVICE_KEY || SERVICE_KEY.includes('발급받은')) return [];
  try {
    const url = new URL(`${BASE_URL}/sigungu`);
    url.searchParams.set('serviceKey', SERVICE_KEY);
    url.searchParams.set('upr_cd', uprCd);
    url.searchParams.set('_type', 'json');

    const res = await fetch(url.toString());
    const data = await res.json();
    const items = data?.response?.body?.items?.item || [];
    const list = Array.isArray(items) ? items : [items];
    return list.map((item) => ({
      code: String(item.orgCd),
      name: item.orgdownNm,
    }));
  } catch (err) {
    console.warn('시군구 조회 실패:', err);
    return [];
  }
}

export async function fetchRescueAnimals({ uprCd = '', orgCd = '', upkind = '' } = {}) {
  if (!SERVICE_KEY || SERVICE_KEY.includes('발급받은')) {
    return { items: getFallbackAnimals(), isMock: true };
  }

  try {
    const url = new URL(`${BASE_URL}/abandonmentPublic`);
    url.searchParams.set('serviceKey', SERVICE_KEY);
    url.searchParams.set('numOfRows', '60');
    url.searchParams.set('pageNo', '1');
    url.searchParams.set('state', 'notice'); // 공고중 우선 조회
    url.searchParams.set('_type', 'json');

    if (uprCd) url.searchParams.set('upr_cd', uprCd);
    if (orgCd) url.searchParams.set('org_cd', orgCd);
    if (upkind) url.searchParams.set('upkind', upkind);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const rawItems = data?.response?.body?.items?.item;
    if (!rawItems) {
      return { items: [], isMock: false };
    }

    const list = (Array.isArray(rawItems) ? rawItems : [rawItems]).map((item) => ({
      ...item,
      desertionNo: String(item.desertionNo),
      popfile: item.popfile ? item.popfile.replace(/^http:\/\//i, 'https://') : '',
    }));

    return { items: list, isMock: false };
  } catch (error) {
    console.warn('공공데이터 API 호출 오류 (샘플 데이터 전환):', error);
    return { items: getFallbackAnimals(), isMock: true };
  }
}