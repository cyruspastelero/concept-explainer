// Adapted from Galley src/sketch/pen.ts (aaca7d4), Apache-2.0.
// Keep the seeded Fineliner geometry. The page supplies ink and selection via CSS.
function sketchFrame(className) {
  return s('svg', { class: className, viewBox: '0 0 200 64', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
    s('path', { d: sketch.box(1, 1, 198, 62), 'vector-effect': 'non-scaling-stroke' }));
}

const sketch = (() => {
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const subtract = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const scale = (a, factor) => [a[0] * factor, a[1] * factor];
  const coordinates = (point) => point.map((value) => Number(value.toFixed(2))).join(' ');

  function pen(seed) {
    let state = 2166136261;
    for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
    function random(low, high) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return low + (high - low) * state / 4294967296;
    }
    function pull(start, end) {
      const delta = subtract(end, start);
      const length = Math.hypot(...delta);
      const lift = scale([-delta[1], delta[0]], random(-1.15, 1.15) / Math.max(length, 55));
      const control = (fraction) => coordinates(add(add(start, scale(delta, fraction)), lift));
      return `C${control(0.29)} ${control(0.72)} ${coordinates(end)}`;
    }
    return { random, pull };
  }

  function line(start, end) {
    return `M${coordinates(start)}${pen([start, end].join()).pull(start, end)}`;
  }

  function box(x, y, width, height) {
    const { random, pull } = pen([x, y, width, height].join());
    const lean = () => random(-1.15, 1.15) * Math.min(1, width / 35, height / 32);
    const corners = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]]
      .map(([left, top]) => [left + lean(), top + lean()]);
    const edges = corners.map((start, index) => {
      const end = corners[(index + 1) % 4];
      const delta = subtract(end, start);
      const direction = scale(delta, 1 / (Math.hypot(...delta) || 1));
      const a = subtract(start, scale(direction, random(-1, 3.7)));
      const b = add(end, scale(direction, random(-1, 3.7)));
      return coordinates(a) + pull(a, b);
    });
    return 'M' + edges.join('L') + 'Z';
  }
  return { box, line };
})();
