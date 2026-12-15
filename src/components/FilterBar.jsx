import { SIDO_LIST, UPKIND_LIST } from '../utils/animalApi';
import { Flame, RotateCcw, Map } from 'lucide-react';

export default function FilterBar({
  filters,
  onFilterChange,
  onReset,
  sigunguOptions,
  breedOptions,
  shelterOptions,
  goldenTimeOnly,
  onToggleGoldenTime,
  urgentCount,
  onOpenAllMap,
}) {
  return (
    <section className="filter-panel">
      <div className="filter-top-row">
        <button
          type="button"
          className={`golden-toggle-btn ${goldenTimeOnly ? 'active' : ''}`}
          onClick={onToggleGoldenTime}
        >
          <Flame size={18} />
          <span>골든타임 긴급 구조 (마감 D-3 이내)</span>
          <span className="urgent-pill">{urgentCount}마리</span>
        </button>

        <div className="filter-top-actions">
          <button type="button" className="btn-outline" onClick={onOpenAllMap}>
            <span>보호소 지도 모아보기</span>
          </button>
          <button type="button" className="btn-ghost" onClick={onReset}>
            <RotateCcw size={15} />
            <span>필터 초기화</span>
          </button>
        </div>
      </div>

      <div className="filter-grid">
        <div className="filter-item">
          <label>구조동물 (축종)</label>
          <select
            value={filters.upkind}
            onChange={(e) => onFilterChange('upkind', e.target.value)}
          >
            {UPKIND_LIST.map((u) => (
              <option key={u.code} value={u.code}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>시·도</label>
          <select
            value={filters.uprCd}
            onChange={(e) => onFilterChange('uprCd', e.target.value)}
          >
            {SIDO_LIST.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>시·군·구</label>
          <select
            value={filters.orgCd}
            onChange={(e) => onFilterChange('orgCd', e.target.value)}
            disabled={!filters.uprCd && sigunguOptions.length === 0}
          >
            <option value="">전체 시/군/구</option>
            {sigunguOptions.map((sg) => (
              <option key={sg.code || sg.name} value={sg.code || sg.name}>
                {sg.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>품종</label>
          <select
            value={filters.breed}
            onChange={(e) => onFilterChange('breed', e.target.value)}
          >
            <option value="">전체 품종</option>
            {breedOptions.map((breed) => (
              <option key={breed} value={breed}>
                {breed}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>보호소</label>
          <select
            value={filters.shelter}
            onChange={(e) => onFilterChange('shelter', e.target.value)}
          >
            <option value="">전체 보호소</option>
            {shelterOptions.map((shelter) => (
              <option key={shelter} value={shelter}>
                {shelter}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}