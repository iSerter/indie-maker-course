/** The course mark: a dashed guess, and the real thing on top of it. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect className="m-draft" x="1.5" y="1.5" width="17" height="17" rx="5" />
      <rect className="m-real" x="9" y="9" width="18" height="18" rx="5.5" />
    </svg>
  );
}

const GUESSES = [[72, 22], [272, 22], [72, 222], [272, 222], [272, 422], [472, 422]];

/** Nine small bets. Most stay guesses, some ship and one gets paid for. */
export function BetsDiagram() {
  return (
    <svg
      className="bets"
      viewBox="50 0 620 620"
      role="img"
      aria-label="Nine app icons. Six are dashed outlines, ideas that are not proven yet. Two are solid blue, products that shipped. One is green, a product somebody paid for."
    >
      {GUESSES.map(([x, y]) => (
        <rect key={`${x}-${y}`} className="b-draft" x={x} y={y} width="176" height="176" rx="44" />
      ))}
      <rect className="b-real" x="472" y="22" width="176" height="176" rx="44" />
      <path className="b-glyph" d="M526 92h68M526 128h40" />
      <rect className="b-paid" x="460" y="210" width="200" height="200" rx="50" />
      <path className="b-glyph" d="M560 258a52 52 0 1 1-52 52M560 310V280" />
      <rect className="b-real" x="72" y="422" width="176" height="176" rx="44" />
      <path className="b-glyph" d="M128 512l24 24 42-50" />
    </svg>
  );
}
