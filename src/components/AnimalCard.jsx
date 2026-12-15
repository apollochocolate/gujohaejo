import { useState, useEffect } from 'react';
import { getGoldenTimeInfo, formatDateStr } from '../utils/goldenTime';
import { Bookmark, MapPin, Phone, Calendar, MessageSquarePlus, Check } from 'lucide-react';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80';

export default function AnimalCard({
  animal,
  isBookmarked,
  savedMemo = '',
  onToggleBookmark,
  onSaveMemo,
  onOpenMap,
}) {
  const [memoInput, setMemoInput] = useState(savedMemo);
  const [memoSavedNotice, setMemoSavedNotice] = useState(false);

  useEffect(() => {
    setMemoInput(savedMemo || '');
  }, [savedMemo]);

  const golden = getGoldenTimeInfo(animal.noticeEdt);

  const sexLabel =
    animal.sexCd === 'M' ? '수컷' : animal.sexCd === 'F' ? '암컷' : '미상';
  const neuterLabel =
    animal.neuterYn === 'Y' ? '중성화 완료' : animal.neuterYn === 'N' ? '중성화 안됨' : '미상';

  const handleMemoSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSaveMemo(animal, memoInput.trim());
    if (ok) {
      setMemoSavedNotice(true);
      setTimeout(() => setMemoSavedNotice(false), 2000);
    }
  };

  return (
    <article className={`animal-card ${golden.isUrgent ? `urgent-${golden.level}` : ''}`}>
      <div className="card-image-box">
        <img
          src={animal.popfile || FALLBACK_IMG}
          alt={animal.kindCd}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />

        <span className={`dday-badge ${golden.level}`}>
          {golden.label}
        </span>

        <button
          type="button"
          className={`bookmark-fab ${isBookmarked ? 'saved' : ''}`}
          onClick={() => onToggleBookmark(animal)}
          title={isBookmarked ? '북마크 해제' : '북마크에 저장'}
        >
          <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-tags">
          <span className="tag-pill">{sexLabel}</span>
          <span className="tag-pill">{neuterLabel}</span>
          {animal.weight && <span className="tag-pill">{animal.weight}</span>}
        </div>

        <h3 className="animal-title">{animal.kindCd || '품종 미상'}</h3>
        <p className="animal-meta">
          {animal.age || '연령 미상'} · {animal.colorCd || '모색 미상'}
        </p>

        {animal.specialMark && (
          <p className="animal-feature">“{animal.specialMark}”</p>
        )}

        <div className="info-list">
          <div className="info-row">
            <Calendar size={14} />
            <span>
              공고기한: {formatDateStr(animal.noticeSdt)} ~{' '}
              <strong>{formatDateStr(animal.noticeEdt)}</strong>
            </span>
          </div>
          <div className="info-row">
            <MapPin size={14} />
            <span>{animal.careNm} ({animal.orgNm})</span>
          </div>
          {animal.careTel && (
            <div className="info-row">
              <Phone size={14} />
              <span>{animal.careTel}</span>
            </div>
          )}
        </div>

        {/* 항목별 한줄 메모 작성 영역 */}
        <form onSubmit={handleMemoSubmit} className="memo-box">
          <input
            type="text"
            placeholder="이 아이에 대한 한줄 메모를 남겨보세요..."
            value={memoInput}
            onChange={(e) => setMemoInput(e.target.value)}
            maxLength={80}
          />
          <button type="submit" className="memo-save-btn" title="메모 저장">
            {memoSavedNotice ? <Check size={15} /> : <MessageSquarePlus size={15} />}
            <span>{memoSavedNotice ? '저장됨' : '메모'}</span>
          </button>
        </form>

        <button
          type="button"
          className="map-action-btn"
          onClick={() => onOpenMap(animal)}
        >
          <MapPin size={15} />
          <span>보호소 위치 카카오맵으로 보기</span>
        </button>
      </div>
    </article>
  );
}