import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { stepIndex, stepZoom, ZOOMS } from './gallery';
import '../styles/Lightbox.scss';

const SWIPE_PX = 50;

// Full-screen photo viewer. A native <dialog> gives Esc and keeps the focus inside.
export default function Lightbox({ images, index, alt, onChange, onClose }) {
  const dialog = useRef(null);
  const stage = useRef(null);
  const drag = useRef(null);
  const [zoom, setZoom] = useState(0);
  // Which point of the photo stays in the middle after zooming, as a share of its size
  const focus = useRef({ x: 0.5, y: 0.5 });
  const many = images.length > 1;

  const show = (delta) => {
    setZoom(0);
    onChange(stepIndex(index, delta, images.length));
  };
  const zoomBy = (delta) => setZoom((level) => stepZoom(level, delta));

  useEffect(() => {
    dialog.current.showModal();
    // The page behind must not scroll
    document.body.classList.add('is-locked');
    return () => document.body.classList.remove('is-locked');
  }, []);

  useEffect(() => {
    // React's onWheel cannot stop the scrolling, so the listener is added by hand
    const node = stage.current;
    const onWheel = (event) => {
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? 1 : -1);
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    node.scrollLeft = focus.current.x * node.scrollWidth - node.clientWidth / 2;
    node.scrollTop = focus.current.y * node.scrollHeight - node.clientHeight / 2;
    focus.current = { x: 0.5, y: 0.5 };
  }, [zoom, index]);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && many) show(-1);
    if (event.key === 'ArrowRight' && many) show(1);
    if (event.key === '+' || event.key === '=') zoomBy(1);
    if (event.key === '-') zoomBy(-1);
  };

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    const node = stage.current;
    drag.current = { x: event.clientX, y: event.clientY, left: node.scrollLeft, top: node.scrollTop, moved: false };
  };
  // A finger scrolls the zoomed photo by itself; the mouse has to drag it
  const onPointerMove = (event) => {
    const start = drag.current;
    if (!start) return;
    const [dx, dy] = [event.clientX - start.x, event.clientY - start.y];
    if (Math.abs(dx) + Math.abs(dy) > 5) start.moved = true;
    if (zoom && event.pointerType === 'mouse') {
      stage.current.scrollLeft = start.left - dx;
      stage.current.scrollTop = start.top - dy;
    }
  };
  const onPointerUp = (event) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (!zoom && many && Math.abs(dx) > SWIPE_PX) {
      show(dx < 0 ? 1 : -1);
      return;
    }
    if (start.moved) return;
    // A click zooms in around that point, the next one returns to the whole photo
    const box = stage.current.getBoundingClientRect();
    focus.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    setZoom(zoom ? 0 : 2);
  };

  return (
    <dialog ref={dialog} className="lightbox" aria-label={alt} onClose={onClose} onKeyDown={onKeyDown}>
      <div className="lightbox__bar">
        <span className="lightbox__counter">{many && `${index + 1}/${images.length}`}</span>
        <button type="button" className="lightbox__button" onClick={() => zoomBy(-1)} disabled={zoom === 0} aria-label="Зменшити">
          <ZoomOut size={20} aria-hidden="true" />
        </button>
        <button type="button" className="lightbox__button" onClick={() => zoomBy(1)} disabled={zoom === ZOOMS.length - 1} aria-label="Збільшити">
          <ZoomIn size={20} aria-hidden="true" />
        </button>
        <button type="button" className="lightbox__button" onClick={onClose} aria-label="Закрити">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={stage}
        className={`lightbox__stage lightbox__stage--zoom-${zoom}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        <img className="lightbox__image" src={images[index]} alt={alt} draggable="false" />
      </div>

      {many && (
        <>
          <button type="button" className="lightbox__button lightbox__arrow lightbox__arrow--prev" onClick={() => show(-1)} aria-label="Попереднє фото">
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <button type="button" className="lightbox__button lightbox__arrow lightbox__arrow--next" onClick={() => show(1)} aria-label="Наступне фото">
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </>
      )}
    </dialog>
  );
}
