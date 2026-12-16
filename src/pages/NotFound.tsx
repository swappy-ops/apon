import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <main className="state-page" id="main-content" tabIndex={-1}>
      <p className="intro-kicker">Not found</p>
      <h1>Page not found.</h1>
      <p className="state-page-note">
        The link may be old, or the page may have moved. The collection is still where you left it.
      </p>
      <Link className="text-link" to="/">Back to Apon</Link>
    </main>
  );
}
