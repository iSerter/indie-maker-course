import { withBase } from "@/lib/site";

/** An app icon from packages/icons/. Decoration unless it has a label. */
export function Icon({ name, size, label = "" }: { name: string; size: number; label?: string }) {
  return (
    <img
      className="icon"
      src={withBase(`/content/packages/icons/${name}.svg`)}
      width={size}
      height={size}
      alt={label}
    />
  );
}
