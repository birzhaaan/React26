import { Link, useLocation } from "react-router-dom";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <div className="page narrow center">
      <p className="code-404" aria-hidden="true">404</p>
      <h1>This page is not on the menu</h1>
      <p className="lead">
        Nothing is served at <code>{pathname}</code>. It may have moved, or the link may be wrong.
      </p>

      <div className="cta-row center">
        <Link className="btn btn-primary" to="/">
          Back home
        </Link>
        <Link className="btn btn-soft" to="/recipes">
          Browse recipes
        </Link>
      </div>
    </div>
  );
}
