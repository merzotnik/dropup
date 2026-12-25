export const ZOOMS = [1, 1.5, 2, 3];

export const stepIndex = (index, delta, total) => (index + delta + total) % total;

export const stepZoom = (level, delta) => Math.min(ZOOMS.length - 1, Math.max(0, level + delta));
