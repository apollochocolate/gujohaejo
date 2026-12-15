let kakaoPromise = null;

export function loadKakaoMapSdk() {
  if (window.kakao && window.kakao.maps && window.kakao.maps.services) {
    return Promise.resolve(window.kakao);
  }
  if (kakaoPromise) return kakaoPromise;

  const jsKey = import.meta.env.VITE_KAKAO_JS_KEY;
  kakaoPromise = new Promise((resolve, reject) => {
    if (!jsKey || jsKey.includes('발급받은')) {
      reject(new Error('VITE_KAKAO_JS_KEY가 .env에 설정되지 않았습니다.'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&libraries=services&autoload=false`;
    script.async = true;

    script.onload = () => {
      window.kakao.maps.load(() => {
        resolve(window.kakao);
      });
    };

    script.onerror = () => {
      kakaoPromise = null;
      reject(new Error('카카오맵 SDK 로드 실패: JavaScript 키와 도메인 등록 상태를 확인해주세요.'));
    };

    document.head.appendChild(script);
  });

  return kakaoPromise;
}