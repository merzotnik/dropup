import { useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { createFlakes, flakeCount, moveFlake } from './flakes';
import './Snowfall.scss';

const STORAGE_KEY = 'dropup-snow';
const CRYSTAL_SIZE = 4; // bigger flakes are drawn as six-arm crystals

// Without a saved choice, people who ask for less motion get no snow
function initialEnabled() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved === 'on';
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function draw(context, { x, y, size }) {
  context.beginPath();
  if (size < CRYSTAL_SIZE) {
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
    return;
  }
  for (let arm = 0; arm < 3; arm += 1) {
    const angle = (arm * Math.PI) / 3;
    const dx = Math.cos(angle) * size;
    const dy = Math.sin(angle) * size;
    context.moveTo(x - dx, y - dy);
    context.lineTo(x + dx, y + dy);
  }
  context.stroke();
}

export default function Snowfall() {
  const [enabled, setEnabled] = useState(initialEnabled);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let flakes = [];
    let color = '';
    let frame = 0;
    let previous = performance.now();

    // The colour lives in CSS and differs between themes
    const readColor = () => {
      color = getComputedStyle(canvas).color;
    };
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      flakes = createFlakes(flakeCount(canvas.width), canvas.width, canvas.height);
    };
    const tick = (now) => {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = color;
      context.strokeStyle = color;
      context.lineWidth = 1.2;
      flakes = flakes.map((flake) => moveFlake(flake, seconds, canvas.width, canvas.height));
      flakes.forEach((flake) => draw(context, flake));
      frame = requestAnimationFrame(tick);
    };

    const themeObserver = new MutationObserver(readColor);
    themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    window.addEventListener('resize', resize);
    readColor();
    resize();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, enabled ? 'off' : 'on');
    setEnabled(!enabled);
  };
  const label = enabled ? 'Вимкнути сніг' : 'Увімкнути сніг';

  return (
    <>
      {enabled && <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />}
      <button
        type="button"
        className={`snow-toggle ${enabled ? 'snow-toggle--on' : ''}`}
        onClick={toggle}
        aria-pressed={enabled}
        aria-label={label}
        title={label}
      >
        <Snowflake size={18} aria-hidden="true" />
      </button>
    </>
  );
}
