import { useEffect, useRef } from 'react';

export default function LoadingScreen() {
  const logoRef = useRef(null);

  useEffect(() => {
    const logo = logoRef.current;
    if (!logo) return;

    let animId;
    let x = Math.max(16, window.innerWidth * 0.06);
    let y = Math.max(16, window.innerHeight * 0.22);
    let vx = 3.6;
    let vy = 2.8;

    const step = () => {
      const maxX = Math.max(0, window.innerWidth - logo.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - logo.offsetHeight);

      x += vx;
      y += vy;

      if (x <= 0) {
        x = 0;
        vx = Math.abs(vx);
      } else if (x >= maxX) {
        x = maxX;
        vx = -Math.abs(vx);
      }

      if (y <= 0) {
        y = 0;
        vy = Math.abs(vy);
      } else if (y >= maxY) {
        y = maxY;
        vy = -Math.abs(vy);
      }

      logo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="dvd-fullscreen-layer" aria-hidden="true">
      <div className="apple-hero-typo" ref={logoRef}>
        <span className="typo-word">구조해조</span>
        <span className="typo-dot">.</span>
      </div>
    </div>
  );
}