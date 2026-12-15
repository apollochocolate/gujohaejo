const API_TARGETS = [
  {
    baseUrl: 'https://apis.data.go.kr/1543061/abandonmentPublicService_v2',
    listOp: 'abandonmentPublic_v2',
    sigunguOp: 'sigungu_v2',
  },
  {
    baseUrl: 'https://apis.data.go.kr/1543061/abandonmentPublicSrvc',
    listOp: 'abandonmentPublic',
    sigunguOp: 'sigungu',
  },
];

const RAW_KEY = (import.meta.env.VITE_PUBLIC_DATA_KEY || '').trim();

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

/**
 * Encoding / Decoding 인증키 자동 판별 및 쿼리 URL 생성
 */
function buildApiUrl(baseUrl, operation, params = {}) {
  if (!RAW_KEY || RAW_KEY.includes('발급받은')) {
    throw new Error('.env 파일에 VITE_PUBLIC_DATA_KEY가 설정되지 않았습니다.');
  }

  const encodedKey = RAW_KEY.includes('%') ? RAW_KEY : encodeURIComponent(RAW_KEY);

  const queryParts = [`serviceKey=${encodedKey}`];
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    }
  });

  return `${baseUrl}/${operation}?${queryParts.join('&')}`;
}

/**
 * 응답 본문(JSON 및 XML 오류 메시지) 파싱
 */
function parseGatewayBody(text, status) {
  const trimmed = text.trim();

  // 공공데이터포털 게이트웨이 XML 오류 응답 처리
  if (trimmed.startsWith('<')) {
    const authMsg = trimmed.match(/<returnAuthMsg>(.*?)<\/returnAuthMsg>/)?.[1];
    const errMsg = trimmed.match(/<errMsg>(.*?)<\/errMsg>/)?.[1];
    const reasonCode = trimmed.match(/<returnReasonCode>(.*?)<\/returnReasonCode>/)?.[1] || '';
    const detail = authMsg || errMsg || trimmed.slice(0, 120);
    const error = new Error(`공공데이터 API 오류 [${reasonCode || status}]: ${detail}`);
    error.reasonCode = reasonCode;
    throw error;
  }

  let data;
  try {
    data = JSON.parse(trimmed);
  } catch {
    throw new Error(`HTTP 오류 (${status}): ${trimmed.slice(0, 120)}`);
  }

  const header = data?.response?.header;
  if (header && header.resultCode !== '00') {
    throw new Error(`API 응답 오류 [${header.resultCode}]: ${header.resultMsg}`);
  }

  return data?.response?.body?.items?.item || [];
}

/**
 * v2 우선 호출 및 실패 시 폴백 처리
 */
async function requestPublicData(opType, params) {
  let lastError = null;

  for (const target of API_TARGETS) {
    const operation = target[opType];
    try {
      const requestUrl = buildApiUrl(target.baseUrl, operation, params);
      const res = await fetch(requestUrl);
      const text = await res.text();
      return parseGatewayBody(text, res.status);
    } catch (err) {
      lastError = err;
      // 잘못된 URL/폐기 서비스(400, 404, reasonCode 12)인 경우 다음 후보 경로 시도
      if (
        err.reasonCode === '12' ||
        err.message.includes('400') ||
        err.message.includes('404')
      ) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('국가동물보호정보시스템 API 호출에 실패했습니다.');
}

/**
 * 시·도 코드 기반 시·군·구 목록 조회 (sigungu_v2)
 */
export async function fetchSigunguList(uprCd) {
  if (!uprCd) return [];
  try {
    const rawItems = await requestPublicData('sigunguOp', {
      upr_cd: uprCd,
      _type: 'json',
    });
    const list = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];
    return list.map((item) => ({
      code: String(item.orgCd),
      name: item.orgdownNm,
    }));
  } catch (err) {
    console.error('시군구 목록 조회 실패:', err);
    return [];
  }
}

/**
 * 국가동물보호정보시스템 구조동물 공고 실시간 조회 (abandonmentPublic_v2)
 */
export async function fetchRescueAnimals({ uprCd = '', orgCd = '', upkind = '' } = {}) {
  const rawItems = await requestPublicData('listOp', {
    numOfRows: '100',
    pageNo: '1',
    upr_cd: uprCd,
    org_cd: orgCd,
    upkind: upkind,
    _type: 'json',
  });

  const list = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

  return list.map((item) => {
    // v2 응답(popfile1, kindFullNm 등)과 v1 응답(popfile, kindCd) 모두 호환되도록 정규화
    const rawImg = item.popfile1 || item.popfile || item.filename || '';
    const normalizedKind =
      item.kindFullNm ||
      item.kindCd ||
      (item.upKindNm && item.kindNm
        ? `[${item.upKindNm}] ${item.kindNm}`
        : item.kindNm || '품종 미상');

    return {
      ...item,
      desertionNo: String(item.desertionNo),
      kindCd: normalizedKind,
      popfile: rawImg ? String(rawImg).replace(/^http:\/\//i, 'https://') : '',
    };
  });
}