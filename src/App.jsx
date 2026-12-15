import LoadingScreen from './components/LoadingScreen';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { fetchRescueAnimals, fetchSigunguList } from './utils/animalApi';
import { getGoldenTimeInfo } from './utils/goldenTime';
import AuthModal from './components/AuthModal';
import FilterBar from './components/FilterBar';
import AnimalCard from './components/AnimalCard';
import KakaoMapModal from './components/KakaoMapModal';
import {
  HeartHandshake,
  Bookmark,
  LogIn,
  LogOut,
  UserCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export default function App() {
  // 1. 회원 인증 상태
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // 2. 탭 상태 ('explore' | 'bookmarks')
  const [activeTab, setActiveTab] = useState('explore');

  // 3. 구조동물 데이터 및 필터 상태
  const [animals, setAnimals] = useState([]);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sigunguOptions, setSigunguOptions] = useState([]);
  const [goldenTimeOnly, setGoldenTimeOnly] = useState(false);

  const [filters, setFilters] = useState({
    upkind: '',
    uprCd: '',
    orgCd: '',
    breed: '',
    shelter: '',
  });

  // 4. 사용자별 Firebase 북마크 & 한줄 메모 상태
  const [bookmarks, setBookmarks] = useState([]);

  // 5. 카카오맵 모달 상태
  const [mapModalState, setMapModalState] = useState({
    open: false,
    targetAnimal: null,
  });

  // Firebase Auth 리스너
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 로그인한 사용자별 Firestore 북마크 & 메모 실시간 구독
  useEffect(() => {
    if (!user) {
      setBookmarks([]);
      return;
    }

    const bookmarksRef = collection(db, 'users', user.uid, 'bookmarks');
    const unsubscribe = onSnapshot(bookmarksRef, (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setBookmarks(list);
    });

    return () => unsubscribe();
  }, [user]);

  // 시·도 변경 시 시·군·구 목록 갱신
  useEffect(() => {
    if (!filters.uprCd) {
      setSigunguOptions([]);
      return;
    }
    fetchSigunguList(filters.uprCd).then(setSigunguOptions);
  }, [filters.uprCd]);

  // 국가동물보호정보시스템 실시간 API 호출
  const loadAnimals = useCallback(async () => {
    setLoading(true);
    setApiError('');
    const startTime = Date.now();
    const MIN_ANIMATION_MS = 5000; // 기본 5초

    try {
      const items = await fetchRescueAnimals({
        uprCd: filters.uprCd,
        orgCd: filters.orgCd,
        upkind: filters.upkind,
      });

      const elapsed = Date.now() - startTime;
      if (elapsed < MIN_ANIMATION_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_ANIMATION_MS - elapsed));
      }

      setAnimals(items);
    } catch (err) {
      console.error('국가동물보호정보시스템 API 연동 오류:', err);
      const elapsed = Date.now() - startTime;
      if (elapsed < MIN_ANIMATION_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_ANIMATION_MS - elapsed));
      }
      setAnimals([]);
      setApiError(err.message || '구조동물 데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [filters.uprCd, filters.orgCd, filters.upkind]);

  useEffect(() => {
    loadAnimals();
  }, [loadAnimals]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'uprCd' ? { orgCd: '' } : {}),
    }));
  };

  const handleResetFilters = () => {
    setFilters({ upkind: '', uprCd: '', orgCd: '', breed: '', shelter: '' });
    setGoldenTimeOnly(false);
  };

  // 조회된 데이터에서 품종/보호소 동적 옵션 추출
  const breedOptions = useMemo(() => {
    const set = new Set(animals.map((a) => a.kindCd).filter(Boolean));
    return Array.from(set).sort();
  }, [animals]);

  const shelterOptions = useMemo(() => {
    const set = new Set(animals.map((a) => a.careNm).filter(Boolean));
    return Array.from(set).sort();
  }, [animals]);

  // 마감 임박(D-3 이내) 위기 동물 수 계산
  const urgentCount = useMemo(() => {
    return animals.filter((a) => getGoldenTimeInfo(a.noticeEdt).isUrgent).length;
  }, [animals]);

  // 조건 필터 + 골든타임(D-3 이내 최상단 정렬) 적용 결과
  const filteredAnimals = useMemo(() => {
    let list = [...animals];

    if (filters.breed) {
      list = list.filter((a) => a.kindCd === filters.breed);
    }
    if (filters.shelter) {
      list = list.filter((a) => a.careNm === filters.shelter);
    }

    if (goldenTimeOnly) {
      list = list
        .filter((a) => getGoldenTimeInfo(a.noticeEdt).isUrgent)
        .sort(
          (a, b) =>
            getGoldenTimeInfo(a.noticeEdt).diffDays -
            getGoldenTimeInfo(b.noticeEdt).diffDays
        );
    } else {
      // 기본 보기에서도 마감 임박(D-3 이내) 위기 아이들을 최상단에 우선 노출
      list.sort((a, b) => {
        const infoA = getGoldenTimeInfo(a.noticeEdt);
        const infoB = getGoldenTimeInfo(b.noticeEdt);
        if (infoA.isUrgent && !infoB.isUrgent) return -1;
        if (!infoA.isUrgent && infoB.isUrgent) return 1;
        if (infoA.isUrgent && infoB.isUrgent) return infoA.diffDays - infoB.diffDays;
        return 0;
      });
    }

    return list;
  }, [animals, filters.breed, filters.shelter, goldenTimeOnly]);

  // 북마크 Map
  const bookmarkMap = useMemo(() => {
    const map = new Map();
    bookmarks.forEach((b) => map.set(String(b.desertionNo), b));
    return map;
  }, [bookmarks]);

  // 북마크 추가 / 삭제
  const handleToggleBookmark = async (animal) => {
    if (!user) {
      alert('로그인 후 나만의 북마크 보관함을 이용할 수 있습니다.');
      setShowAuthModal(true);
      return;
    }

    const docId = String(animal.desertionNo);
    const docRef = doc(db, 'users', user.uid, 'bookmarks', docId);

    try {
      if (bookmarkMap.has(docId)) {
        await deleteDoc(docRef);
      } else {
        await setDoc(docRef, {
          ...animal,
          desertionNo: docId,
          memo: '',
          savedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('북마크 처리 오류:', err);
      alert('북마크 저장 중 오류가 발생했습니다.');
    }
  };

  // 항목별 한줄 메모 저장
  const handleSaveMemo = async (animal, memoText) => {
    if (!user) {
      alert('로그인 후 한줄 메모를 저장할 수 있습니다.');
      setShowAuthModal(true);
      return false;
    }

    const docId = String(animal.desertionNo);
    const docRef = doc(db, 'users', user.uid, 'bookmarks', docId);

    try {
      await setDoc(
        docRef,
        {
          ...animal,
          desertionNo: docId,
          memo: memoText,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      return true;
    } catch (err) {
      console.error('메모 저장 오류:', err);
      alert('메모 저장 중 오류가 발생했습니다.');
      return false;
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab('explore');
  };

  const displayList = activeTab === 'explore' ? filteredAnimals : bookmarks;

  return (
    <div className="app-shell">
      {/* 상단 내비게이션 헤더 */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-area" onClick={() => setActiveTab('explore')}>
            <div className="brand-logo">
              <HeartHandshake size={22} />
            </div>
            <div>
              <h1>구조해조</h1>
              <p>국가동물보호정보시스템 실시간 유기동물 긴급 구조 플랫폼</p>
            </div>
          </div>

          <nav className="nav-tabs">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'explore' ? 'active' : ''}`}
              onClick={() => setActiveTab('explore')}
            >
              구조동물 조회
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
              onClick={() => {
                if (!user) {
                  setShowAuthModal(true);
                  return;
                }
                setActiveTab('bookmarks');
              }}
            >
              <Bookmark size={15} />
              <span>나만의 보관함</span>
              <span className="count-badge">{bookmarks.length}</span>
            </button>
          </nav>

          <div className="user-area">
            {user ? (
              <>
                <span className="user-greeting">
                  <UserCheck size={16} />
                  <strong>{user.displayName || user.email}</strong>님
                </span>
                <button type="button" className="btn-ghost" onClick={handleLogout}>
                  <LogOut size={15} />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowAuthModal(true)}
              >
                <LogIn size={15} />
                <span>로그인 / 회원가입</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 컨테이너 */}
      <main className="main-container">
        {activeTab === 'explore' ? (
          <>
            <FilterBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              sigunguOptions={sigunguOptions}
              breedOptions={breedOptions}
              shelterOptions={shelterOptions}
              goldenTimeOnly={goldenTimeOnly}
              onToggleGoldenTime={() => setGoldenTimeOnly((prev) => !prev)}
              urgentCount={urgentCount}
              onOpenAllMap={() =>
                setMapModalState({ open: true, targetAnimal: null })
              }
            />

            {apiError && (
              <div className="error-banner" style={{ marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={16} />
                  <span>{apiError}</span>
                </span>
                <button type="button" className="btn-outline" onClick={loadAnimals}>
                  <RefreshCw size={14} />
                  <span>다시 시도</span>
                </button>
              </div>
            )}

            <div className="list-summary-bar">
              <h2>
                {goldenTimeOnly
                  ? '🚨 골든타임 긴급 보호 동물 (공고 마감 D-3 이내)'
                  : '실시간 구조동물 공고 목록'}
              </h2>
              <span>총 {displayList.length}마리</span>
            </div>
          </>
        ) : (
          <div className="list-summary-bar">
            <h2>
              💛 {user?.displayName || '회원'}님의 나만의 북마크 보관함
            </h2>
            <span>저장된 아이들 {bookmarks.length}마리</span>
          </div>
        )}

{/* 3) 기존 loading 삼항 연산자 부분을 아래 코드로 교체 */}
{loading && activeTab === 'explore' ? null : displayList.length === 0 ? (
          <div className="empty-state">
            {activeTab === 'explore'
              ? apiError
                ? 'API 연동 상태를 확인한 뒤 [다시 시도] 버튼을 눌러주세요.'
                : '선택한 조건에 해당하는 구조동물이 없습니다. 필터를 초기화해 보세요.'
              : '아직 북마크한 구조동물이 없습니다. 목록에서 북마크 버튼이나 한줄 메모를 남겨 저장해 보세요.'}
          </div>
        ) : (
          <section className="animal-grid">
            {displayList.map((animal) => {
              const savedItem = bookmarkMap.get(String(animal.desertionNo));
              return (
                <AnimalCard
                  key={animal.desertionNo}
                  animal={animal}
                  isBookmarked={Boolean(savedItem)}
                  savedMemo={savedItem?.memo || ''}
                  onToggleBookmark={handleToggleBookmark}
                  onSaveMemo={handleSaveMemo}
                  onOpenMap={(target) =>
                    setMapModalState({ open: true, targetAnimal: target })
                  }
                />
              );
            })}
          </section>
        )}
      </main>

      {/* 전체 화면 초대형 대담한 타이포그래피 DVD 바운싱 (로딩 시에만 전면 오버레이) */}
      {loading && activeTab === 'explore' && <LoadingScreen />}

      {/* 회원 인증 모달 */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
        />
      )}

      {/* 카카오맵 모달 */}
      {mapModalState.open && (
        <KakaoMapModal
          targetAnimal={mapModalState.targetAnimal}
          animals={displayList}
          onClose={() => setMapModalState({ open: false, targetAnimal: null })}
        />
      )}
    </div>
  );
}