import { useEffect, useRef, useState } from "react";
import { docKind, renderMarkdown, renderPlainText } from "../doc-view";

const MAX_UPSCALE = 1.5;

interface DocViewerProps {
  title: string;
  src: string;
  onClose: () => void;
}

export function DocViewer({ title, src, onClose }: DocViewerProps) {
  const kind = docKind(src);
  const image = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [naturalWidth, setNaturalWidth] = useState(0);
  const [naturalHeight, setNaturalHeight] = useState(0);
  const [baseWidth, setBaseWidth] = useState(0);
  const [textHtml, setTextHtml] = useState("");
  const [textError, setTextError] = useState("");
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const smallScan = naturalWidth > 0 && naturalWidth <= 500;
  const maxRendered = naturalWidth * MAX_UPSCALE;
  const maxScale = smallScan ? Math.max(1, maxRendered / Math.max(baseWidth, 1)) : 5;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  useEffect(() => {
    if (kind !== "text" && kind !== "markdown") return;
    let cancelled = false;
    setTextHtml("");
    setTextError("");
    fetch(src)
      .then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.text();
      })
      .then((body) => {
        if (cancelled) return;
        setTextHtml(kind === "markdown" ? renderMarkdown(body) : renderPlainText(body));
      })
      .catch(() => {
        if (!cancelled) setTextError("This document could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [kind, src]);

  const clampScale = (value: number) => Math.min(maxScale, Math.max(1, value));

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={title}>
      <div className="viewer-bar">
        <p>{title}</p>
        <div className="viewer-actions">
          {kind === "image" ? (
            <>
              <button type="button" onClick={() => setScale((value) => clampScale(value - 0.4))}>
                Zoom out
              </button>
              <button type="button" onClick={() => setScale((value) => clampScale(value + 0.4))}>
                Zoom in
              </button>
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setOffset({ x: 0, y: 0 });
                }}
              >
                Reset
              </button>
            </>
          ) : null}
          {kind === "pdf" ? (
            <a className="viewer-link" href={src} target="_blank" rel="noreferrer">
              Open in new tab
            </a>
          ) : null}
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
      {kind === "image" ? (
        <div
          className="viewer-stage"
          onWheel={(event) => {
            event.preventDefault();
            setScale((value) => clampScale(value + (event.deltaY < 0 ? 0.2 : -0.2)));
          }}
          onPointerDown={(event) => {
            (event.currentTarget as HTMLDivElement).setPointerCapture(event.pointerId);
            pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (pointers.current.size === 2) {
              const [a, b] = [...pointers.current.values()];
              pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
              drag.current = null;
            } else {
              drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
            }
          }}
          onPointerMove={(event) => {
            if (!pointers.current.has(event.pointerId)) return;
            pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (pointers.current.size === 2 && pinch.current) {
              const [a, b] = [...pointers.current.values()];
              const dist = Math.hypot(a.x - b.x, a.y - b.y);
              if (pinch.current.dist > 0) {
                setScale(clampScale((pinch.current.scale * dist) / pinch.current.dist));
              }
              return;
            }
            if (drag.current && scale > 1) {
              setOffset({
                x: drag.current.ox + (event.clientX - drag.current.x),
                y: drag.current.oy + (event.clientY - drag.current.y),
              });
            }
          }}
          onPointerUp={(event) => {
            pointers.current.delete(event.pointerId);
            if (pointers.current.size < 2) pinch.current = null;
            if (pointers.current.size === 0) drag.current = null;
          }}
          onPointerCancel={(event) => {
            pointers.current.delete(event.pointerId);
            pinch.current = null;
            drag.current = null;
          }}
        >
          <img
            ref={image}
            src={src}
            alt={title}
            draggable={false}
            width={naturalWidth || undefined}
            height={naturalHeight || undefined}
            onLoad={(event) => {
              setNaturalWidth(event.currentTarget.naturalWidth);
              setNaturalHeight(event.currentTarget.naturalHeight);
              setBaseWidth(event.currentTarget.clientWidth || event.currentTarget.naturalWidth);
            }}
            style={{
              maxWidth: naturalWidth ? `min(96vw, ${naturalWidth}px)` : "96vw",
              maxHeight: naturalHeight ? `min(78vh, ${naturalHeight}px)` : "78vh",
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            }}
          />
        </div>
      ) : null}
      {kind === "pdf" ? (
        <div className="viewer-doc">
          <embed src={src} type="application/pdf" title={title} />
          <p>
            If the PDF does not appear,{" "}
            <a href={src} target="_blank" rel="noreferrer">
              open it in a new tab
            </a>
            .
          </p>
        </div>
      ) : null}
      {kind === "html" ? (
        <iframe className="viewer-frame" title={title} src={src} sandbox="allow-same-origin" />
      ) : null}
      {kind === "text" || kind === "markdown" ? (
        <div className="viewer-doc viewer-text">
          {textError ? <p>{textError}</p> : <div dangerouslySetInnerHTML={{ __html: textHtml }} />}
        </div>
      ) : null}
      <p className="viewer-hint">
        {kind === "image" ? "Pinch or use the buttons to zoom. Drag to move a zoomed page." : "Press Escape or Close to return."}
      </p>
    </div>
  );
}
