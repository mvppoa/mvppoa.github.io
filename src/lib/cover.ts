/**
 * The inside of a post's cover: a commit graph drawn from the post's slug, so every post gets its own
 * and both languages share the same one.
 */
export function drawCover(seed: string): string {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const random = () => {
    // mulberry32
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  const between = (min: number, max: number) => min + random() * (max - min);

  const colors = ['#1d3fbb', '#ffc531', '#e5482d', '#2f7d4f'];
  const [background] = colors.splice(Math.floor(random() * colors.length), 1);
  const step = 80;
  const main = 220;

  // Each branch leaves the main line, carries a few commits and merges back.
  const branches = [
    { y: main - 100, from: Math.floor(between(0, 2)), length: Math.floor(between(4, 6)) },
    { y: main + 80, from: Math.floor(between(2, 4)), length: Math.floor(between(3, 5)) },
  ].map((branch, index) => {
    const start = branch.from * step + 40;
    const end = start + branch.length * step;
    return {
      color: colors[index],
      path: `M${start} ${main}C${start + 50} ${main} ${start + 30} ${branch.y} ${start + step} ${branch.y}H${end - step}C${end - 30} ${branch.y} ${end - 50} ${main} ${end} ${main}`,
      commits: Array.from({ length: branch.length - 1 }, (_, i) => start + (i + 1) * step),
      y: branch.y,
    };
  });
  const latest = Math.floor(between(6, 8)) * step + 40;
  const columns = Array.from({ length: 8 }, (_, i) => i * step + 40);
  const rows = Array.from({ length: 4 }, (_, i) => i * step + 60);
  const commit = (x: number, y: number, fill: string, stroke: string) =>
    `<circle cx="${x}" cy="${y}" r="15" fill="${fill}" stroke="${stroke}" stroke-width="10"/>`;

  return [
    `<rect width="640" height="360" fill="${background}"/>`,
    '<g stroke="#fff" stroke-opacity=".14" stroke-width="2">',
    ...columns.map((x) => `<path d="M${x} 0V360"/>`),
    ...rows.map((y) => `<path d="M0 ${y}H640"/>`),
    '</g><g fill="none" stroke-width="12" stroke-linecap="round">',
    ...branches.map((branch) => `<path d="${branch.path}" stroke="${branch.color}"/>`),
    `<path d="M-20 ${main}H${latest}" stroke="#fff"/></g>`,
    ...branches.flatMap((branch) => branch.commits.map((x) => commit(x, branch.y, '#fff', branch.color))),
    ...columns.filter((x) => x < latest).map((x) => commit(x, main, background, '#fff')),
    `<circle cx="${latest}" cy="${main}" r="27" fill="#14181f" stroke="#fff" stroke-width="12"/>`,
  ].join('');
}
