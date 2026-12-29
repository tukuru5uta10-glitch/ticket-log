// 損益の積み上げグラフ。rows = [日付, 決済済み, 含み損益込み, 積んだ, 飛んだ]
window.drawGraph = (svg, rows, W, H, f, bg) => {
  const T = rows.map(r => Date.parse(r[0] + 'T00:00:00Z')), L = f * 3.6, R = f * .7, P = f * 1.9, B = f * 1.8, n = rows.length;
  const vals = rows.flatMap(r => [r[1], r[2] ?? r[1]]), hi = Math.max(5e4, ...vals), lo = Math.min(0, ...vals);
  const span = hi - lo, unit = [2e4, 5e4, 1e5, 2e5, 5e5, 1e6].find(u => span / u <= 4) || 2e6;
  const top = Math.ceil(hi / unit) * unit, bot = Math.floor(lo / unit) * unit;
  const X = t => L + (W - L - R) * (t - T[0]) / Math.max(1, T[n - 1] - T[0]), Y = v => P + (H - P - B) * (top - v) / (top - bot);
  const text = (x, y, s, a, w = 700) => `<text x="${x}" y="${y}" font-size="${f}" font-weight="${w}" text-anchor="${a}" fill="var(--g-ink)" stroke="${bg}" stroke-width="${f * .35}" paint-order="stroke">${s}</text>`;
  const md = i => rows[i][0].slice(5).split('-').map(Number).join('/');
  let grid = '', line = '', marks = '', last = 0;
  for (let v = bot; v <= top; v += unit) grid += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--g-ink)" stroke-width="${v ? 1 : 2.5}" stroke-opacity="${v ? .25 : .7}"/>` + text(L - f * .5, Y(v) + f * .35, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v / 1e4) + (v ? '万' : ''), 'end', 500);
  rows.forEach((r, i) => {
    line += i ? `H${X(T[i])}V${Y(r[1])}` : `M${X(T[0])} ${Y(r[1])}`;
    if (!i) return;
    const s = r[3] - rows[i - 1][3], b = r[4] - rows[i - 1][4], x = X(T[i]), y = Y(r[1]);
    if (s <= 0 && b <= 0) return;
    marks += `<circle cx="${x}" cy="${y}" r="${f * .42}" fill="${b > 0 ? '#c9241c' : '#f4c22b'}" stroke="#1b1608" stroke-width="2.5"/>`;
    if (last && x - last < f * 6) return;
    last = x;
    marks += text(x + (x > W * .6 ? -f * .8 : f * .8), b > 0 ? y + f * 1.5 : y - f * .55, b > 0 ? `${b}枚飛んだ` : `${s}枚積んだ`, x > W * .6 ? 'end' : 'start');
  });
  const e = rows.map((r, i) => r[2] == null ? null : [X(T[i]), Y(r[2])]).filter(Boolean);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = grid + text(L, H - f * .3, md(0), 'start', 500) + text(W - R, H - f * .3, md(n - 1), 'end', 500)
    + `<polyline points="${e.map(p => p.join()).join(' ')}" fill="none" stroke="var(--g-eq)" stroke-width="${f * .12}" stroke-linejoin="round"/>`
    + `<path d="${line}" fill="none" stroke="var(--g-ink)" stroke-width="${f * .28}" stroke-linejoin="round"/>`
    + `<circle cx="${e.length ? e.at(-1)[0] : -99}" cy="${e.length ? e.at(-1)[1] : -99}" r="${f * .28}" fill="var(--g-eq)"/>` + marks;
};
