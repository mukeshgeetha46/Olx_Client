import { useRef, useState } from 'react';
import { mediaUrl } from '../api/http.js';

const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

export default function AdGallery({ images, title }) {
  const viewport = useRef(null);
  const [current, setCurrent] = useState(0);
  const count = images.length;

  if (!count) {
    return <div className="stitch-detail-gallery stitch-gallery-empty">No photos</div>;
  }

  function show(index) {
    const panel = viewport.current;
    const next = Math.min(Math.max(0, index), count - 1);
    panel.scrollTo({ left: next * panel.clientWidth });
  }

  function trackScroll(event) {
    const { clientWidth, scrollLeft } = event.currentTarget;
    if (clientWidth === 0) return;
    setCurrent(Math.min(Math.max(0, Math.round(scrollLeft / clientWidth)), count - 1));
  }

  function handleKeys(event) {
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: count - 1 }[event.key];
    show(index);
  }

  const showControls = count > 1;

  return (
    <section className="stitch-detail-gallery" aria-label="Ad photos" aria-roledescription={showControls ? 'carousel' : undefined}>
      <div className="stitch-gallery-viewport">
        <div
          ref={viewport} className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto focus-visible:-outline-offset-2 motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Photo slides" tabIndex={showControls ? 0 : undefined}
          onScroll={showControls ? trackScroll : undefined} onKeyDown={showControls ? handleKeys : undefined}
        >
          {images.map((image, index) => (
            <div key={image.id} className="h-full w-full flex-none snap-start snap-always" aria-hidden={index !== current}>
              <img
                className="h-full w-full select-none object-contain" alt={`${title}, photo ${index + 1}`}
                src={mediaUrl(image.url)} draggable={false}
              />
            </div>
          ))}
        </div>
        {showControls && (
          <>
            <button
              type="button" aria-label="Previous photo" disabled={current === 0} onClick={() => show(current - 1)}
              className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-slate-900/80 text-white hover:bg-slate-900 disabled:opacity-40 sm:left-3"
            >
              <span className="ml-1 h-2.5 w-2.5 rotate-45 border-b-2 border-l-2 border-current" aria-hidden="true" />
            </button>
            <button
              type="button" aria-label="Next photo" disabled={current === count - 1} onClick={() => show(current + 1)}
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-slate-900/80 text-white hover:bg-slate-900 disabled:opacity-40 sm:right-3"
            >
              <span className="mr-1 h-2.5 w-2.5 rotate-45 border-r-2 border-t-2 border-current" aria-hidden="true" />
            </button>
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold tabular-nums text-white">
              <span aria-hidden="true">{current + 1} / {count}</span>
              <span className="sr-only" aria-live="polite">Photo {current + 1} of {count}</span>
            </div>
          </>
        )}
      </div>
      <div role={showControls ? 'group' : undefined} aria-label={showControls ? 'Choose a photo' : undefined} className="stitch-gallery-thumbs">
          {images.map((image, index) => (
            <button
              key={image.id} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={index === current} disabled={!showControls}
              className="stitch-gallery-thumb"
              onClick={() => show(index)}
            >
              <img src={mediaUrl(image.url)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
      </div>
    </section>
  );
}
