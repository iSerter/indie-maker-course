import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page-head">
      <h1>This page doesn’t exist</h1>
      <p className="lead">The lesson may have moved, or it isn’t published yet.</p>
      <p className="actions"><Link className="button" href="/#courses">See the courses</Link></p>
    </div>
  );
}
