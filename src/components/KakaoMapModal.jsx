import { useEffect, useRef, useState } from 'react';
import { loadKakaoMapSdk } from '../utils/loadKakaoMap';
import { X, MapPin, Phone, Building2 } from 'lucide-react';

export default function KakaoMapModal({ targetAnimal, animals = [], onClose }) {
  const mapRef = useRef(null);
  const [statusMsg, setStatusMsg] = useState('카카오맵을 불러오는 중입니다...');

  const targets = targetAnimal ? [targetAnimal] : animals.slice(0, 20);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      try {
        const kakao = await loadKakaoMapSdk();
        if (!isMounted || !mapRef.current) return;

        const map = new kakao.maps.Map(mapRef.current, {
          center: new kakao.maps.LatLng(37.5665, 126.978),
          level: 6,
        });

        const geocoder = new kakao.maps.services.Geocoder();
        const bounds = new kakao.maps.LatLngBounds();
        let activeInfo = null;
        let plotted = 0;

        // 중복 보호소 주소 제거
        const uniqueShelters = [];
        const seen = new Set();
        targets.forEach((item) => {
          const key = `${item.careNm}_${item.careAddr}`;
          if (item.careAddr && !seen.has(key)) {
            seen.add(key);
            uniqueShelters.push(item);
          }
        });

        if (uniqueShelters.length === 0) {
          setStatusMsg('표시할 보호소 주소 정보가 없습니다.');
          return;
        }

        uniqueShelters.forEach((shelter) => {
          geocoder.addressSearch(shelter.careAddr, (result, status) => {
            if (!isMounted) return;
            if (status === kakao.maps.services.Status.OK && result[0]) {
              const coords = new kakao.maps.LatLng(result[0].y, result[0].x);
              const marker = new kakao.maps.Marker({ map, position: coords });

              const iwContent = `
                <div style="padding:10px 12px; font-size:12px; line-height:1.5; max-width:240px; color:#2D2926;">
                  <strong style="display:block; font-size:13px; color:#D97757; margin-bottom:3px;">${shelter.careNm}</strong>
                  <div>${shelter.careAddr}</div>
                  <div style="color:#6E655F; margin-top:2px;">📞 ${shelter.careTel || '연락처 미상'}</div>
                </div>
              `;
              const infowindow = new kakao.maps.InfoWindow({
                content: iwContent,
                removable: true,
              });

              kakao.maps.event.addListener(marker, 'click', () => {
                if (activeInfo) activeInfo.close();
                infowindow.open(map, marker);
                activeInfo = infowindow;
              });

              bounds.extend(coords);
              plotted += 1;

              if (plotted === 1) {
                map.setCenter(coords);
                infowindow.open(map, marker);
                activeInfo = infowindow;
              } else {
                map.setBounds(bounds);
              }
              setStatusMsg('');
            }
          });
        });
      } catch (err) {
        if (isMounted) setStatusMsg(err.message);
      }
    }

    initMap();
    return () => {
      isMounted = false;
    };
  }, [targetAnimal]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card map-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{targetAnimal ? `${targetAnimal.careNm} 위치` : '구조동물 보호소 지도'}</h2>
            <p className="modal-subtitle">
              {targetAnimal
                ? targetAnimal.careAddr
                : '조회된 구조동물들의 보호소 위치를 마커로 확인합니다.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={20} />
          </button>
        </div>

        {statusMsg && <div className="map-status-banner">{statusMsg}</div>}
        <div ref={mapRef} className="kakao-map-canvas" />

        {targetAnimal && (
          <div className="shelter-detail-footer">
            <span><Building2 size={15} /> {targetAnimal.careNm}</span>
            <span><MapPin size={15} /> {targetAnimal.careAddr}</span>
            <span><Phone size={15} /> {targetAnimal.careTel || '연락처 미상'}</span>
          </div>
        )}
      </div>
    </div>
  );
}