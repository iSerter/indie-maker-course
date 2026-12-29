/** The course mark: a dashed guess, and the real thing on top of it. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect className="m-draft" x="1.5" y="1.5" width="17" height="17" rx="5" />
      <rect className="m-real" x="9" y="9" width="18" height="18" rx="5.5" />
    </svg>
  );
}
