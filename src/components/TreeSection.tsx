import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createChart, type Chart, type LayoutResult } from "topola/core";
import { createModelGraph } from "topola/model";
import { createSimpleNodePlugin } from "topola/presets";
import { families, familyOf, people, peopleById, site, unions } from "../data";
import { toJsonGedcomData } from "../tree/topola-data";
import { MAX_SCALE, MIN_SCALE, fitView, openView, type View } from "../tree/view";
import { FilterBar } from "./FilterBar";

interface TreeSectionProps {
  onPick: (id: string) => void;
}

const DRAG_PX = 5;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function nodeBox(layout: LayoutResult, personId: string) {
  const node = layout.nodes.find((item) => item.indiId === personId || item.spouseId === personId);
  if (!node) return null;
  return {
    x: layout.origin[0] + node.x + node.bounds.x,
    y: layout.origin[1] + node.y + node.bounds.y,
    w: node.bounds.width,
    h: node.bounds.height,
  };
}

export function TreeSection({ onPick }: TreeSectionProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const layoutRef = useRef<LayoutResult | null>(null);
  const viewRef = useRef<View>({ scale: 1, x: 0, y: 0 });
  const fitMode = useRef(false);
  const openMode = useRef(true);
  const dragged = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number; x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<View>({ scale: 1, x: 0, y: 0 });
  const [animateView, setAnimateView] = useState(false);
  const [familyFor, setFamilyFor] = useState<string | null>(null);
  const [familyFilter, setFamilyFilter] = useState("all");
  const familyFilterRef = useRef("all");

  const applyView = (next: View, fitted = false, animated = false, opening = false) => {
    viewRef.current = next;
    fitMode.current = fitted;
    openMode.current = opening;
    setAnimateView(animated);
    setView(next);
  };

  const fitNow = (animated = false) => {
    const node = viewport.current;
    const layout = layoutRef.current;
    if (!node || !layout) return;
    applyView(fitView(node.clientWidth, node.clientHeight, layout.size[0], layout.size[1]), true, animated);
  };

  const openNow = () => {
    const node = viewport.current;
    const layout = layoutRef.current;
    const home = layout ? nodeBox(layout, site.homePersonId) : null;
    if (!node || !layout || !home) {
      fitNow();
      return;
    }
    const next = openView(node.clientWidth, node.clientHeight, layout.size[0], layout.size[1], home);
    const fitted = fitView(node.clientWidth, node.clientHeight, layout.size[0], layout.size[1]);
    const fittedOpen = next.scale === fitted.scale && next.x === fitted.x && next.y === fitted.y;
    applyView(next, fittedOpen, false, !fittedOpen);
  };

  const focusFamily = (familyId: string, animated = false) => {
    const node = viewport.current;
    const layout = layoutRef.current;
    if (!node || !layout) return;
    if (familyId === "all") {
      fitNow(animated);
      return;
    }
    const member = families.find((family) => family.id === familyId)?.memberIds.find((id) => nodeBox(layout, id));
    const box = member ? nodeBox(layout, member) : null;
    if (!box) {
      fitNow(animated);
      return;
    }
    const scale = clamp(Math.max(viewRef.current.scale, 0.35), MIN_SCALE, MAX_SCALE);
    applyView(
      {
        scale,
        x: node.clientWidth / 2 - (box.x + box.w / 2) * scale,
        y: node.clientHeight / 2 - (box.y + box.h / 2) * scale,
      },
      false,
      animated,
    );
  };

  const paintFamily = (familyId: string) => {
    const svg = svgRef.current;
    const layout = layoutRef.current;
    if (!svg || !layout) return;
    const members = new Set(families.find((family) => family.id === familyId)?.memberIds ?? []);
    for (const group of svg.querySelectorAll<SVGGElement>("g.node")) {
      const node = layout.nodes.find((item) => item.id === group.getAttribute("data-node-id"));
      const ids = [node?.indiId, node?.spouseId].filter((id): id is string => Boolean(id));
      const match = familyId === "all" || ids.some((id) => members.has(id));
      group.style.opacity = match ? "1" : "0.28";
    }
  };

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const data = toJsonGedcomData(people, unions);
    const graph = createModelGraph(data);
    const chart = createChart({
      svg,
      config: {
        graph,
        chart: "relatives",
        animate: false,
        nodePlugin: createSimpleNodePlugin({ model: graph }),
        onPersonClick: ({ id }) => {
          if (!dragged.current) onPick(id);
        },
        onLayout: (layout) => {
          layoutRef.current = layout;
          setSize({ width: Math.max(layout.size[0], 1), height: Math.max(layout.size[1], 1) });
          setReady(true);
        },
      },
    });
    chartRef.current = chart;
    chart.update({ startIndi: site.homePersonId });
    return () => {
      chart.dispose();
      chartRef.current = null;
    };
  }, [onPick]);

  useLayoutEffect(() => {
    if (!ready) return;
    openNow();
    paintFamily(familyFilterRef.current);
  }, [ready, size.width, size.height]);

  useEffect(() => {
    paintFamily(familyFilter);
  }, [familyFilter, ready]);

  useEffect(() => {
    const node = viewport.current;
    if (!node || !ready) return;
    const onResize = () => {
      if (familyFilterRef.current !== "all") focusFamily(familyFilterRef.current);
      else if (fitMode.current) fitNow();
      else if (openMode.current) openNow();
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(node);
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      const current = viewRef.current;
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      const scale = clamp(current.scale * factor, MIN_SCALE, MAX_SCALE);
      const cx = event.clientX - rect.left;
      const cy = event.clientY - rect.top;
      const wx = (cx - current.x) / current.scale;
      const wy = (cy - current.y) / current.scale;
      applyView({ scale, x: cx - wx * scale, y: cy - wy * scale });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      node.removeEventListener("wheel", onWheel);
    };
  }, [ready]);

  const zoomBy = (factor: number) => {
    const node = viewport.current;
    if (!node || !ready) return;
    const current = viewRef.current;
    const scale = clamp(current.scale * factor, MIN_SCALE, MAX_SCALE);
    const cx = node.clientWidth / 2;
    const cy = node.clientHeight / 2;
    const wx = (cx - current.x) / current.scale;
    const wy = (cy - current.y) / current.scale;
    applyView({ scale, x: cx - wx * scale, y: cy - wy * scale });
  };

  const family = familyFor ? familyOf(familyFor) : [];
  const owner = familyFor ? peopleById.get(familyFor) : undefined;

  return (
    <section id="tree" className="section">
      <div className="section-head">
        <h2>Family tree</h2>
        <p>{site.treeIntro}</p>
      </div>
      <div className="tree-toolbar">
        <FilterBar
          filter={familyFilter}
          onFilter={(next) => {
            familyFilterRef.current = next;
            setFamilyFilter(next);
            focusFamily(next, true);
          }}
        />
        <button type="button" onClick={() => zoomBy(1.2)} aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out">
          −
        </button>
        <button
          type="button"
          onClick={() => {
            familyFilterRef.current = "all";
            setFamilyFilter("all");
            fitNow(true);
          }}
        >
          Fit
        </button>
      </div>
      <ul className="tree-legend">
        <li>
          <i className="line-sample confirmed-line" /> Confirmed
        </li>
        <li>
          <i className="line-sample likely-line" /> Likely
        </li>
        <li>
          <i className="line-sample lead-line" /> Lead
        </li>
      </ul>
      <div
        ref={viewport}
        className="tree-viewport"
        tabIndex={0}
        aria-label="Family tree. Drag to pan, pinch or use the buttons to zoom."
        onPointerDown={(event) => {
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          dragged.current = false;
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            const current = viewRef.current;
            pinch.current = {
              dist: Math.hypot(a.x - b.x, a.y - b.y),
              scale: current.scale,
              x: current.x,
              y: current.y,
            };
            drag.current = null;
          } else {
            const current = viewRef.current;
            drag.current = { x: event.clientX, y: event.clientY, vx: current.x, vy: current.y };
          }
        }}
        onPointerMove={(event) => {
          if (!pointers.current.has(event.pointerId)) return;
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          const node = viewport.current;
          if (!node) return;

          if (pointers.current.size === 2 && pinch.current) {
            const [a, b] = [...pointers.current.values()];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (pinch.current.dist <= 0) return;
            const rect = node.getBoundingClientRect();
            const cx = (a.x + b.x) / 2 - rect.left;
            const cy = (a.y + b.y) / 2 - rect.top;
            const scale = clamp((pinch.current.scale * dist) / pinch.current.dist, MIN_SCALE, MAX_SCALE);
            const wx = (cx - pinch.current.x) / pinch.current.scale;
            const wy = (cy - pinch.current.y) / pinch.current.scale;
            dragged.current = true;
            applyView({ scale, x: cx - wx * scale, y: cy - wy * scale });
            return;
          }

          if (!drag.current) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          if (Math.hypot(dx, dy) > DRAG_PX) {
            dragged.current = true;
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          }
          if (!dragged.current) return;
          applyView({
            scale: viewRef.current.scale,
            x: drag.current.vx + dx,
            y: drag.current.vy + dy,
          });
        }}
        onPointerUp={(event) => {
          pointers.current.delete(event.pointerId);
          if (pointers.current.size < 2) pinch.current = null;
          if (pointers.current.size === 0) drag.current = null;
        }}
        onPointerCancel={() => {
          pointers.current.clear();
          pinch.current = null;
          drag.current = null;
        }}
      >
        <div
          className={animateView ? "tree-stage tree-stage-animate" : "tree-stage"}
          style={{
            width: size.width,
            height: size.height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        >
          <svg ref={svgRef} className="tree-chart" width={size.width} height={size.height} />
        </div>
      </div>
      {!ready ? <p>Drawing the family tree.</p> : null}
      {owner ? (
        <div className="family-strip">
          <div className="family-strip-head">
            <h3>Family of {owner.name}</h3>
            <button type="button" className="text-btn" onClick={() => setFamilyFor(null)}>
              Hide
            </button>
          </div>
          <div className="chip-row">
            {family.map((id) => {
              const person = peopleById.get(id)!;
              return (
                <button key={id} type="button" className="chip" onClick={() => onPick(id)}>
                  {person.name}
                  <span>{person.relation}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <p className="tree-family-note">{families.map((familyItem) => familyItem.label).join(" · ")}</p>
    </section>
  );
}
