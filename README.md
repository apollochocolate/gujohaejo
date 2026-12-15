# 🐾 구조해조 (GUJOHAEJO)
> **공고기한 마감 임박 유기동물 긴급 구조 & 입양 연계 웹 애플리케이션**

공공데이터포털의 **국가동물보호정보시스템 구조동물 조회 서비스**와 **카카오맵**, **Firebase**를 연동하여, 보호소 공고 마감 기한이 임박한 유기동물들을 최상단에 노출하고 사용자가 관심 있는 아이들을 북마크 및 한줄 메모로 관리할 수 있는 정적 웹 애플리케이션입니다.

- **배포 URL:** `https://apollochocolate.github.io/gujohaejo/`

---

## ✨ 주요 기능

1. **골든타임(공고기한 마감 임박) 긴급 구조 필터**
   - 공고종료일(`noticeEdt`)과 오늘 날짜의 차이를 실시간으로 계산해 **오늘 마감(D-Day), 긴급 D-1, 마감 D-3** 배지를 부여합니다.
   - 마감 D-3 이내의 위기 동물을 최상단에 우선 배치하고, 골든타임 전용 토글 필터로 긴급 입양 대상만 모아볼 수 있습니다.
2. **다중 조건 필터링**
   - **축종(개·고양이·기타) / 시·도 / 시·군·구 / 품종 / 보호소** 조건별 검색 및 필터 초기화를 지원합니다.
3. **회원 인증 (Firebase Authentication)**
   - 이메일 형식 유효성 검증, 비밀번호, 사용자 표시명(`displayName`) 저장 및 상단 헤더 반영 기능을 제공합니다.
4. **나만의 북마크 보관함 & 항목별 한줄 메모 (Cloud Firestore)**
   - 로그인한 계정(`users/{uid}/bookmarks`)별로 구조동물을 저장·조회·삭제할 수 있습니다.
   - 각 구조동물 카드에서 입양 상담 내용이나 특징 등 한줄 메모를 직접 작성하고 실시간 동기화합니다.
5. **카카오맵 보호소 위치 조회 (Kakao Maps SDK)**
   - 보호장소 주소(`careAddr`)를 좌표로 변환해 개별 보호소 위치 및 조회된 전체 보호소 마커를 지도에서 확인할 수 있습니다.

---

## 🛠️ 기술 스택

- **Frontend:** React, Vite, CSS3 (Clean & Warm Minimalism)
- **Backend / Auth / DB:** Firebase Authentication, Cloud Firestore
- **External APIs:** 농림축산검역본부 국가동물보호정보시스템 Open API, Kakao Maps JavaScript SDK
- **Deployment:** GitHub Pages (`gh-pages`)