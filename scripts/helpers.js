// Paste what you need into a use_figma script.
// Text helpers need the font loaded first:
//   const FONT = { family: "Noto Sans KR", style: "Bold" };
//   await figma.loadFontAsync(FONT);

const solid = (color) => [{ type: "SOLID", color }];

function label(parent, text, cx, cy, { font, size = 12, color }) {
  const t = figma.createText();
  t.fontName = font;
  t.fontSize = size;
  t.characters = String(text);
  t.fills = solid(color);
  parent.appendChild(t);
  t.x = cx - t.width / 2;
  t.y = cy - t.height / 2;
  return t;
}

// Numbered badge. radius = d / 2 gives a circle, a smaller value a rounded square.
function badge(parent, n, cx, cy, { font, d = 22, radius = 7, fill, stroke, color, size = 12 }) {
  const box = figma.createRectangle();
  box.resize(d, d);
  box.cornerRadius = radius;
  box.fills = solid(fill);
  if (stroke) {
    box.strokes = solid(stroke);
    box.strokeWeight = 1.5;
  }
  parent.appendChild(box);
  box.x = cx - d / 2;
  box.y = cy - d / 2;
  return [box, label(parent, n, cx, cy, { font, size, color })];
}

// Triangle centered on (cx, cy). deg is clockwise from "pointing up".
function arrowHead(parent, cx, cy, deg, color, w = 10, h = 9) {
  const p = figma.createPolygon();
  p.pointCount = 3;
  p.resize(w, h);
  p.fills = solid(color);
  parent.appendChild(p);
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  p.relativeTransform = [
    [c, -s, cx - (c * w / 2 - s * h / 2)],
    [s, c, cy - (s * w / 2 + c * h / 2)],
  ];
  return p;
}

// Connector through points [[x, y], ...] with a head on the last segment.
function connector(parent, points, color, weight = 1.5) {
  const v = figma.createVector();
  parent.appendChild(v);
  v.vectorPaths = [{
    windingRule: "NONE",
    data: points.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" "),
  }];
  v.strokes = solid(color);
  v.strokeWeight = weight;
  v.fills = [];
  const [x0, y0] = points[points.length - 2];
  const [x1, y1] = points[points.length - 1];
  const deg = (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const head = arrowHead(parent, x1 - ((x1 - x0) / len) * 4.5, y1 - ((y1 - y0) / len) * 4.5, deg, color);
  return [v, head];
}

// Segmented donut, clockwise from 12 o'clock, one segment per color.
function donut(parent, cx, cy, radius, colors, { inner = 0.58, gap = 3 } = {}) {
  const step = 360 / colors.length;
  return colors.map((color, i) => {
    const e = figma.createEllipse();
    e.resize(radius * 2, radius * 2);
    parent.appendChild(e);
    e.x = cx - radius;
    e.y = cy - radius;
    e.fills = solid(color);
    e.arcData = {
      startingAngle: ((-90 + step * i + gap / 2) * Math.PI) / 180,
      endingAngle: ((-90 + step * (i + 1) - gap / 2) * Math.PI) / 180,
      innerRadius: inner, // 0 draws a pie wedge, so keep it above 0 for a ring
    };
    return e;
  });
}
