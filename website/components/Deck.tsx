import { withBase } from "@/lib/site";

export function Deck({ path, title }: { path: string; title: string }) {
  const src = withBase(`/content/${path}`);
  return (
    <figure className="deck">
      <iframe src={`${src}?embed`} title={`Slides: ${title}`} loading="lazy" />
      <figcaption>
        <span>Click or tap a slide to move forward.</span>
        <a href={src}>Open the slides full size</a>
      </figcaption>
    </figure>
  );
}
