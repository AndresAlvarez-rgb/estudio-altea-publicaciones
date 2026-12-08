import { useEffect, useState } from "react";
import { asset } from "../lib/asset";
import { RED_LABEL, aspectRatio, truncate } from "../lib/format";
import type { Piece } from "../types";

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]|#[\p{L}\p{N}_]+)/gu);
  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;
        if (part.startsWith("[")) return <mark key={index}>{part}</mark>;
        if (part.startsWith("#")) {
          return (
            <span className="hash" key={index}>
              {part}
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d={direction === "left" ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PreviewCard({
  piece,
  slideIndex,
  onSlide,
}: {
  piece: Piece;
  slideIndex: number;
  onSlide: (index: number) => void;
}) {
  const index = Math.min(Math.max(slideIndex, 0), piece.slides.length - 1);
  const slide = piece.slides[index];
  const [expanded, setExpanded] = useState(false);
  const [broken, setBroken] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const clipped = truncate(piece.caption);
  const shown = expanded || !clipped.truncated ? piece.caption : clipped.text;
  const overlay =
    piece.aspecto === "9:16" && slide.enImagen !== false && !slide.compuesta && Boolean(slide.text);
  const band =
    piece.aspecto !== "9:16" && slide.enImagen !== false && !slide.compuesta && Boolean(slide.text);
  const reel = piece.formato.toLowerCase().includes("reel");

  useEffect(() => {
    setExpanded(false);
  }, [piece.id]);

  useEffect(() => {
    setBroken(false);
  }, [slide.image]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "ArrowRight" && index < piece.slides.length - 1) onSlide(index + 1);
      if (event.key === "ArrowLeft" && index > 0) onSlide(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onSlide, piece.slides.length]);

  return (
    <article className="card" data-testid="preview-card" data-piece={piece.id} aria-label={piece.label}>
      <header className="card-head">
        <div className="avatar" aria-hidden="true">
          EA
        </div>
        <div>
          <div className="account">Estudio Altea</div>
          <div className="network">
            {RED_LABEL[piece.red]} · {piece.aspecto}
          </div>
        </div>
      </header>

      <div
        className="frame"
        style={{ aspectRatio: aspectRatio(piece.aspecto) }}
        onTouchStart={(event) => setTouchX(event.changedTouches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchX === null) return;
          const nextX = event.changedTouches[0]?.clientX ?? touchX;
          const delta = nextX - touchX;
          if (delta <= -48 && index < piece.slides.length - 1) onSlide(index + 1);
          if (delta >= 48 && index > 0) onSlide(index - 1);
          setTouchX(null);
        }}
      >
        {broken ? (
          <div className="frame-fallback">
            <p>No se pudo cargar la imagen</p>
            <p>{slide.imageName}</p>
          </div>
        ) : (
          <img
            src={asset(slide.image)}
            alt={slide.text || piece.label}
            draggable={false}
            onError={() => setBroken(true)}
          />
        )}
        {reel ? <span className="badge">Reel</span> : null}
        {piece.red === "historias" ? <span className="badge">Historia</span> : null}
        {piece.slides.length > 1 ? (
          <span className="counter" aria-live="polite">
            {index + 1} / {piece.slides.length}
          </span>
        ) : null}
        {piece.slides.length > 1 ? (
          <>
            <button
              type="button"
              className="arrow prev"
              aria-label="Lámina anterior"
              disabled={index === 0}
              onClick={() => onSlide(index - 1)}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              className="arrow next"
              aria-label="Lámina siguiente"
              disabled={index === piece.slides.length - 1}
              onClick={() => onSlide(index + 1)}
            >
              <Chevron direction="right" />
            </button>
          </>
        ) : null}
        {overlay ? (
          <div className="overlay">
            <p>{slide.text}</p>
          </div>
        ) : null}
      </div>

      {piece.slides.length > 1 ? (
        <div className="dots" role="tablist" aria-label="Láminas">
          {piece.slides.map((item, dot) => (
            <button
              key={`${piece.id}-${item.imageName}-${dot}`}
              type="button"
              role="tab"
              aria-label={`Lámina ${dot + 1}`}
              aria-selected={dot === index}
              className={dot === index ? "on" : undefined}
              onClick={() => onSlide(dot)}
            />
          ))}
        </div>
      ) : null}

      {band ? <p className="slide-line">{slide.text}</p> : null}

      <div className="caption-block">
        <p className="caption">
          <RichText text={shown} />
        </p>
        {clipped.truncated ? (
          <button type="button" className="more" onClick={() => setExpanded((value) => !value)}>
            {expanded ? "ver menos" : "ver más"}
          </button>
        ) : null}
      </div>
    </article>
  );
}
