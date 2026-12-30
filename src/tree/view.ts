export const MIN_SCALE = 0.02;
export const MAX_SCALE = 2.4;
export const FIT_MIN_SCALE = 0.15;
export const OPEN_SCALE = 0.35;
export const FOCUS_MIN_SCALE = 0.3;

export interface View {
  scale: number;
  x: number;
  y: number;
}

export interface ViewBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function fitView(viewW: number, viewH: number, layoutW: number, layoutH: number): View {
  const raw = Math.min(viewW / Math.max(layoutW, 1), viewH / Math.max(layoutH, 1));
  const scale = clamp(Math.max(raw, FIT_MIN_SCALE), MIN_SCALE, MAX_SCALE);
  return {
    scale,
    x: (viewW - layoutW * scale) / 2,
    y: (viewH - layoutH * scale) / 2,
  };
}

export function openView(
  viewW: number,
  viewH: number,
  layoutW: number,
  layoutH: number,
  home: { x: number; y: number; w: number; h: number },
): View {
  const fitted = fitView(viewW, viewH, layoutW, layoutH);
  if (fitted.scale >= OPEN_SCALE) return fitted;
  const scale = clamp(OPEN_SCALE, MIN_SCALE, MAX_SCALE);
  return {
    scale,
    x: viewW / 2 - (home.x + home.w / 2) * scale,
    y: viewH / 2 - (home.y + home.h / 2) * scale,
  };
}

export function focusView(viewW: number, viewH: number, box: ViewBox, pad = 36): View {
  const width = Math.max(box.right - box.left, 1) + pad * 2;
  const height = Math.max(box.bottom - box.top, 1) + pad * 2;
  const raw = Math.min(viewW / width, viewH / height);
  const scale = clamp(raw, MIN_SCALE, MAX_SCALE);
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  return {
    scale,
    x: viewW / 2 - cx * scale,
    y: viewH / 2 - cy * scale,
  };
}

export function familyFocusView(
  viewW: number,
  viewH: number,
  anchor: { x: number; y: number; w: number; h: number },
): View {
  const scale = clamp(Math.max(OPEN_SCALE, FOCUS_MIN_SCALE), MIN_SCALE, MAX_SCALE);
  return {
    scale,
    x: viewW / 2 - (anchor.x + anchor.w / 2) * scale,
    y: viewH / 2 - (anchor.y + anchor.h / 2) * scale,
  };
}

export function viewContainsCard(
  view: View,
  viewW: number,
  viewH: number,
  card: { x: number; y: number; w: number; h: number },
): boolean {
  const left = -view.x / view.scale;
  const top = -view.y / view.scale;
  const right = left + viewW / view.scale;
  const bottom = top + viewH / view.scale;
  return card.x >= left && card.x + card.w <= right && card.y >= top && card.y + card.h <= bottom;
}

export function viewShowsCard(
  view: View,
  viewW: number,
  viewH: number,
  cards: { x: number; y: number; w: number; h: number }[],
): boolean {
  const left = -view.x / view.scale;
  const top = -view.y / view.scale;
  const right = left + viewW / view.scale;
  const bottom = top + viewH / view.scale;
  return cards.some((card) => card.x < right && card.x + card.w > left && card.y < bottom && card.y + card.h > top);
}
