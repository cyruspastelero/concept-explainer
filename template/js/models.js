// Chapter: the data. An entity-relationship diagram (same interaction as the
// architecture map) plus a roomy field table for the selected entity.
const CARDINALITY = {
  'has many': ['1', 'N'],
  'has one': ['1', '1'],
  'belongs to': ['N', '1'],
  'many to many': ['N', 'M'],
};

// One edge per pair: "Team has many User" and "User belongs to Team" are the
// same line, so keep the first and drop its mirror.
function relationEdges(models) {
  const names = new Set(models.map((m) => m.name));
  const seen = new Set();
  return models.flatMap((model) => list(model.relations)
    .filter((rel) => names.has(rel.to) && rel.to !== model.name)
    .map((rel) => {
      const key = [model.name, rel.to].sort().join('|');
      if (seen.has(key)) return null;
      seen.add(key);
      const kind = text(rel.kind, 'relates to').toLowerCase();
      return { from: model.name, to: rel.to, kind, ends: CARDINALITY[kind] || ['', ''] };
    })
    .filter(Boolean));
}

// Zig-zag order: start at the most connected entity, then walk neighbours so
// related boxes sit next to each other.
function entityOrder(models, edges) {
  const degree = (name) => edges.filter((e) => e.from === name || e.to === name).length;
  const byDegree = [...models].sort((a, b) => degree(b.name) - degree(a.name));
  const order = [];
  const visit = (model) => {
    if (!model || order.includes(model)) return;
    order.push(model);
    edges.filter((e) => e.from === model.name || e.to === model.name)
      .map((e) => models.find((m) => m.name === (e.from === model.name ? e.to : e.from)))
      .forEach(visit);
  };
  byDegree.forEach(visit);
  return order;
}

// PK: named "id" or noted as primary. FK: explicit `ref`, or "<model>Id" / "<model>_id".
// Ids of outside systems (stripeCustomerId) are not FKs, so no suffix guessing.
function fieldBadges(field, modelNames) {
  const name = text(field.name);
  const lower = name.toLowerCase();
  const isPk = name === 'id' || /\bprimary\b/i.test(text(field.note));
  const named = [...modelNames].find((m) => lower === `${m.toLowerCase()}id` || lower === `${m.toLowerCase()}_id`);
  const fkTarget = modelNames.has(field.ref) ? field.ref : named;
  return { isPk, fkTarget, isFk: Boolean(fkTarget) };
}

function renderModels(data, mount) {
  const models = list(data.dataModel);
  const edges = relationEdges(models);
  const ordered = entityOrder(models, edges);
  const modelNames = new Set(models.map((m) => m.name));
  const svg = s('svg', { class: 'map-edges', 'aria-hidden': 'true' });
  const grid = h('div', { class: 'er-grid', style: `--er-cols:${ordered.length + 1}` },
    ordered.map((model, i) => entityBox(model, i, modelNames, () => pick(model.name))));
  const canvas = h('div', { class: 'map-canvas er-canvas', style: `--er-cols:${ordered.length + 1}` }, svg, grid);
  const detail = h('div', { class: 'panel er-detail', 'aria-live': 'polite' });
  let selected = ordered[0] ? ordered[0].name : null;

  function select(name) {
    selected = name;
    paint();
    fill(detail, ...modelDetail(models.find((m) => m.name === name)));
  }

  function pick(name) {
    select(name);
    setDeepLink(`data/${linkPart(name)}`);
  }

  const paint = () => paintEntities(canvas, grid, svg, edges, selected);
  const modelDetail = (model) => entityDetail(model, edges, modelNames, pick);

  function drawEdges() {
    const box = canvas.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    fill(svg, s('defs', null, arrowMarker('relation-tip', 'is-rest')), edges.map((edge) => relationShape(edge, grid, box)).filter(Boolean));
    paint();
  }

  if (!models.length) return null;
  mount.append(h('div', { class: 'panel map-panel' }, h('div', { class: 'map-scroll' }, canvas),
    h('p', { class: 'er-legend' }, 'PK = Primary key. FK = Foreign key. Select a table to see all its fields.')), detail);
  select(selected);
  const redraw = () => window.requestAnimationFrame(drawEdges);
  new ResizeObserver(redraw).observe(canvas);
  if (document.fonts) document.fonts.ready.then(redraw);
  return {
    open([name] = []) {
      if (name === undefined || !modelNames.has(name)) return null;
      select(name);
      return grid.querySelector(`[data-entity="${CSS.escape(name)}"]`);
    },
  };
}

// Highlight the selected entity, its neighbours and their relation lines.
function paintEntities(canvas, grid, svg, edges, selected) {
  const related = new Set(edges.filter((e) => e.from === selected || e.to === selected).flatMap((e) => [e.from, e.to]));
  canvas.classList.add('has-selection');
  grid.querySelectorAll('.entity').forEach((el) => {
    el.classList.toggle('is-selected', el.dataset.entity === selected);
    el.classList.toggle('is-related', related.has(el.dataset.entity));
    el.setAttribute('aria-pressed', String(el.dataset.entity === selected));
  });
  svg.querySelectorAll('[data-edge]').forEach((g) => {
    const [from, to] = g.dataset.edge.split('→');
    const active = from === selected || to === selected;
    g.querySelectorAll('path, text').forEach((part) => part.classList.toggle('is-active', active));
  });
}

function entityRelation(model, edge, pick) {
  const other = edge.from === model.name ? edge.to : edge.from;
  const forward = edge.from === model.name;
  const [a, b] = forward ? edge.ends : [...edge.ends].reverse();
  const reverse = list(model.relations).find((relation) => relation.to === other);
  const verb = forward ? edge.kind : reverse && reverse.kind;
  const link = h('button', { class: 'link', type: 'button', onclick: () => pick(other) }, softBreaks(other));
  return h('li', null, a && b && tag(`${a} : ${b}`),
    verb ? [h('span', null, softBreaks(`${model.name} ${verb} `)), link]
      : [link, h('span', null, softBreaks(` ${edge.kind} ${model.name}`))]);
}

// The detail panel: fields as a table, then the relationships.
function entityDetail(model, edges, modelNames, pick) {
  if (!model) return [];
  const rels = edges.filter((e) => e.from === model.name || e.to === model.name);
  return [
    h('div', { class: 'er-detail-head' },
      h('h3', null, h('span', { class: 'detail-icon' }, sketchIcon('db')), h('span', null, softBreaks(model.name))),
      model.summary && h('p', null, softBreaks(model.summary))),
    h('div', { class: 'er-fields', role: 'table', 'aria-label': `${model.name} fields` },
      h('div', { class: 'er-row er-row-head', role: 'row' },
        h('span', { role: 'columnheader' }, 'Field'), h('span', { role: 'columnheader' }, 'Type'), h('span', { role: 'columnheader' }, 'Meaning')),
      list(model.fields).map((field) => fieldRow(field, modelNames, pick))),
    rels.length > 0 && h('div', { class: 'er-rels' },
      h('p', { class: 'eyebrow quiet' }, 'Relationships'),
      h('ul', { class: 'rel' }, rels.map((edge) => entityRelation(model, edge, pick)))),
  ];
}

function entityBox(model, index, modelNames, onSelect) {
  // Zig-zag: each box spans two tracks and steps one track right, alternating rows.
  const row = index % 2;
  const col = index + 1;
  const fields = list(model.fields);
  const preview = fields.slice(0, 5);
  return h('button', {
    class: 'entity', type: 'button', 'data-entity': model.name, 'aria-pressed': 'false',
    style: `grid-column:${col} / span 2;grid-row:${row + 1}`, onclick: onSelect,
  },
  sketchFrame('entity-frame'),
  h('span', { class: 'entity-head' }, h('span', { class: 'node-icon' }, sketchIcon('db')),
    h('span', { class: 'entity-name' }, softBreaks(model.name)),
    h('span', { class: 'entity-count' }, plural(fields.length, 'field'))),
  preview.length > 0 && h('span', { class: 'entity-keys' }, preview.map((field) => {
    const { isPk, isFk } = fieldBadges(field, modelNames);
    return h('span', { class: 'entity-key' }, h('span', null, softBreaks(field.name)),
      isPk && h('span', { class: 'key-badge is-pk' }, 'PK'),
      isFk && h('span', { class: 'key-badge is-fk' }, 'FK'));
  }), fields.length > preview.length && h('span', { class: 'entity-count' }, `+${fields.length - preview.length} more`)));
}

function fieldRow(field, modelNames, select) {
  const b = fieldBadges(field, modelNames);
  return h('div', { class: 'er-row', role: 'row' },
    h('span', { class: 'er-name', role: 'cell' },
      h('code', null, field.name),
      b.isPk && h('span', { class: 'key-badge is-pk' }, 'PK'),
      b.isFk && h('span', { class: 'key-badge is-fk' }, 'FK'),
      b.fkTarget && h('button', { class: 'link er-fk', type: 'button', onclick: () => select(b.fkTarget) }, `→ ${b.fkTarget}`)),
    h('span', { class: 'er-type', role: 'cell' }, h('code', null, text(field.type, 'any'))),
    h('span', { class: 'er-note', role: 'cell' }, softBreaks(text(field.note, ''))));
}

function relationShape(edge, grid, box) {
  const fromEl = grid.querySelector(`[data-entity="${CSS.escape(edge.from)}"]`);
  const toEl = grid.querySelector(`[data-entity="${CSS.escape(edge.to)}"]`);
  if (!fromEl || !toEl) return null;
  const a = relativeRect(fromEl, box);
  const b = relativeRect(toEl, box);
  const vertical = Math.abs(a.cy - b.cy) > (a.bottom - a.top + b.bottom - b.top) / 2;
  const stacked = Math.abs(a.cx - b.cx) < 1;
  const bypass = stacked && Math.max(b.top - a.bottom, a.top - b.bottom) > 90;
  const start = vertical ? [a.cx, a.cy < b.cy ? a.bottom : a.top] : [a.cx < b.cx ? a.right : a.left, a.cy];
  const end = vertical ? [b.cx, a.cy < b.cy ? b.top : b.bottom] : [a.cx < b.cx ? b.left : b.right, b.cy];
  // Offset diagonal endpoints so two links into the same entity stay distinct.
  if (vertical && !stacked) {
    const direction = Math.sign(b.cx - a.cx);
    start[0] += direction * (a.right - a.left) / 4;
    end[0] -= direction * (b.right - b.left) / 4;
  }
  const x = (start[0] + end[0]) / 2;
  const y = (start[1] + end[1]) / 2;
  const d = bypass ? connectorPath(a, b) : sketch.line(start, end);
  const room = vertical ? 120 : Math.abs(end[0] - start[0]) - 20;
  return s('g', { 'data-edge': `${edge.from}→${edge.to}` },
    s('path', { class: 'edge', d, 'marker-end': 'url(#relation-tip)' }),
    !bypass && room > 50 && s('text', { class: 'er-card', x, y: y + 4, 'text-anchor': 'middle' },
      truncate(edge.kind, Math.floor(room / 7))));
}
