import { Link } from "react-router-dom";
import { RECIPE_COUNT } from "../api/recipesApi";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong>Dastarkhan</strong>
          <p>
            A meal plan studio built on {RECIPE_COUNT} recipes from 23 cuisines. React end-term
            project, KBTU.
          </p>
        </div>

        <nav aria-label="Footer">
          <Link to="/recipes">Browse recipes</Link>
          <Link to="/about">How it works</Link>
          <Link to="/plans">My plans</Link>
        </nav>
      </div>
    </footer>
  );
}
