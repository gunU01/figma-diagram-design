// Read-only audit for one frame. Set ROOT_ID (and MIN_SIZE, MAX_BOTTOM if the page has a limit), then run with use_figma.
const ROOT_ID = "0:0";
const MAX_BOTTOM = null; // lowest allowed y inside the root, for example 1385
const MIN_SIZE = 10; // smallest font size you accept, in frame units
const LIMIT = 15; // findings returned per check
const TOL = 1;

const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return { error: "ROOT_ID not found" };

const shown = (n) => {
  for (let p = n; p && p !== root; p = p.parent) if (!p.visible || p.opacity === 0) return false;
  return true;
};
const nodes = root.findAll(() => true).filter((n) => shown(n) && n.absoluteBoundingBox);
const R = root.absoluteBoundingBox;
const box = (n) => n.absoluteBoundingBox;
const outside = (a, b) =>
  a.x < b.x - TOL || a.y < b.y - TOL ||
  a.x + a.width > b.x + b.width + TOL || a.y + a.height > b.y + b.height + TOL;
const tag = (n) => ({ id: n.id, name: (n.type === "TEXT" ? n.characters : n.name).slice(0, 30) });

const outOfFrame = nodes.filter((n) => outside(box(n), R)).map(tag);

const clipped = [];
for (const n of nodes) {
  for (let p = n.parent; p && p !== root; p = p.parent) {
    if (p.clipsContent && outside(box(n), box(p))) {
      clipped.push({ ...tag(n), by: p.id });
      break;
    }
  }
}

// Text boxes can be wider than their glyphs, so prefer render bounds.
const ink = (n) => n.absoluteRenderBounds || box(n);
const texts = nodes.filter((n) => n.type === "TEXT");
const overlaps = [];
for (let i = 0; i < texts.length; i++) {
  for (let j = i + 1; j < texts.length; j++) {
    const a = ink(texts[i]);
    const b = ink(texts[j]);
    const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
    if (w > TOL && h > TOL) overlaps.push([tag(texts[i]), tag(texts[j])]);
  }
}

const lowest = nodes.reduce((m, n) => Math.max(m, box(n).y + box(n).height - R.y), 0);

const smallText = texts
  .map((t) => ({ ...tag(t), size: Math.min(...t.getStyledTextSegments(["fontSize"]).map((s) => s.fontSize)) }))
  .filter((t) => t.size < MIN_SIZE);

// Contrast: composite every solid fill painted under the text's center, in paint order.
const order = [root, ...root.findAll(() => true)];
const lum = ({ r, g, b }) => {
  const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const topSolid = (n) =>
  "fills" in n && n.fills !== figma.mixed
    ? [...n.fills].reverse().find((p) => p.type === "SOLID" && p.visible !== false)
    : null;
const mix = (under, over, a) => ({
  r: over.r * a + under.r * (1 - a),
  g: over.g * a + under.g * (1 - a),
  b: over.b * a + under.b * (1 - a),
});
const covers = (n, x, y) => {
  const b = box(n);
  if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) return false;
  if (n.type !== "ELLIPSE") return true;
  const rx = b.width / 2;
  const ry = b.height / 2;
  const dx = x - b.x - rx;
  const dy = y - b.y - ry;
  const d = Math.hypot(dx / rx, dy / ry);
  const arc = n.arcData;
  if (d > 1 || d < arc.innerRadius) return false;
  const full = Math.PI * 2;
  const sweep = arc.endingAngle - arc.startingAngle;
  if (Math.abs(sweep) >= full - 0.01) return true;
  const rel = (((Math.atan2(dy, dx) - arc.startingAngle) % full) + full) % full;
  return rel <= ((sweep % full) + full) % full;
};

const lowContrast = [];
const unchecked = []; // text over a filled vector, or with a stroke
for (const t of texts) {
  const fg = topSolid(t);
  if (!fg) continue;
  const c = ink(t);
  const x = c.x + c.width / 2;
  const y = c.y + c.height / 2;
  let bg = { r: 1, g: 1, b: 1 };
  let unknown = t.strokes.length > 0;
  for (const n of order.slice(0, order.indexOf(t))) {
    if (n.type === "TEXT" || !box(n) || !(n === root || shown(n))) continue;
    const p = topSolid(n);
    if (!p || !covers(n, x, y)) continue;
    // A vector's bounding box says nothing about its shape.
    if (n.type === "VECTOR") { unknown = true; continue; }
    const a = (p.opacity ?? 1) * (n.opacity ?? 1);
    if (a >= 0.99) unknown = t.strokes.length > 0;
    bg = mix(bg, p.color, a);
  }
  if (unknown) { unchecked.push(tag(t)); continue; }
  const ink2 = mix(bg, fg.color, (fg.opacity ?? 1) * t.opacity);
  const [hi, lo] = [lum(ink2), lum(bg)].sort((a, b) => b - a);
  const ratio = (hi + 0.05) / (lo + 0.05);
  const size = t.fontSize === figma.mixed ? 12 : t.fontSize;
  const need = size >= 24 ? 3 : 4.5;
  if (ratio < need) lowContrast.push({ ...tag(t), size, ratio: +ratio.toFixed(2), need });
}

const pack = (list) => ({ count: list.length, items: list.slice(0, LIMIT) });
return {
  root: tag(root),
  textOverlaps: pack(overlaps),
  outOfFrame: pack(outOfFrame),
  clipped: pack(clipped),
  lowestEdge: Math.round(lowest),
  overBottomLimit: MAX_BOTTOM === null ? null : lowest > MAX_BOTTOM,
  smallText: pack(smallText),
  lowContrast: pack(lowContrast),
  contrastUnchecked: pack(unchecked),
};
