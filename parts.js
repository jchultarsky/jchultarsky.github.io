// Draws the bracket family as extruded outlines and filters it by similarity.
{
  const L = (w, h, t) => [[0, 0], [t, 0], [t, h - t], [w, h - t], [w, h], [0, h]];
  const parts = [
    { name: 'bracket-v2', score: 100, outline: L(86, 92, 24), holes: [[12, 18, 6], [12, 44, 6], [68, 80, 6]] },
    { name: 'bracket-v1', score: 96, outline: L(86, 92, 24), holes: [[12, 30, 6], [68, 80, 6]] },
    { name: 'mount-left', score: 91, outline: [[0, 0], [24, 0], [24, 54], [38, 68], [86, 68], [86, 92], [0, 92]], holes: [[12, 18, 6], [68, 80, 6]] },
    { name: 'shelf-angle', score: 87, outline: L(92, 72, 20), holes: [[10, 16, 5], [50, 62, 5], [78, 62, 5]] },
    { name: 'gusset', score: 76, outline: [[0, 0], [22, 0], [86, 70], [86, 92], [0, 92]], holes: [[14, 20, 6], [70, 80, 6], [28, 62, 12]] },
    { name: 'flat-plate', score: 64, outline: [[0, 44], [90, 44], [90, 92], [0, 92]], holes: [[14, 68, 6], [76, 68, 6]] }
  ];
  const dx = 24, dy = -16;

  const draw = ({ outline, holes }) => {
    const poly = pts => 'M' + pts.map(p => p.join(' ')).join('L') + 'Z';
    const shift = ([x, y]) => [x + dx, y + dy];
    const sides = outline.map((a, i) => {
      const b = outline[(i + 1) % outline.length];
      return { a, b, facing: (b[1] - a[1]) * dx - (b[0] - a[0]) * dy };
    }).filter(s => s.facing > 0)
      .sort((s, t) => (t.a[0] + t.b[0] - t.a[1] - t.b[1]) - (s.a[0] + s.b[0] - s.a[1] - s.b[1]))
      .map(({ a, b }) => `<path d="${poly([a, b, shift(b), shift(a)])}"/>`).join('');
    const rings = holes.map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
    return `<svg viewBox="-3 -20 126 116" aria-hidden="true">${sides}<path class="face" fill-rule="evenodd" d="${poly(outline)}${rings}"/></svg>`;
  };

  const list = document.getElementById('parts');
  const cut = document.getElementById('cut');
  list.innerHTML = parts.map(p => `<li>${draw(p)}<b>${p.score}%</b>${p.name}</li>`).join('');

  // 26 of 100 brackets are marked: the share of exact duplicates.
  document.getElementById('copies').innerHTML = Array.from({ length: 100 }, (_, i) =>
    `<svg viewBox="0 0 10 10"${i < 26 ? ' class="copy"' : ''}><path d="M0 0H3.4V6.6H10V10H0Z"/></svg>`).join('');

  const update = () => {
    const min = Number(cut.value);
    let found = 0;
    parts.forEach((p, i) => {
      const match = p.score >= min;
      if (match) found++;
      list.children[i].classList.toggle('out', !match);
    });
    document.getElementById('pct').textContent = min + '%';
    document.getElementById('count').textContent = `${found} of ${parts.length} parts match.`;
  };
  cut.addEventListener('input', update);
  update();
}
