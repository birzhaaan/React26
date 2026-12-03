import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { listRecipes, RECIPE_COUNT } from "../api/recipesApi";
import { selectUser } from "../store/authSlice";
import RecipeArt from "../components/RecipeArt";
import { SkeletonGrid } from "../components/States";
import useInstallPrompt from "../hooks/useInstallPrompt";

const STEPS = [
  {
    title: "Browse the catalogue",
    body: `Search ${RECIPE_COUNT} recipes across 23 cuisines, then narrow by cuisine, category, difficulty, diet, cooking time and calories.`,
  },
  {
    title: "Build a week",
    body: "Create a meal plan, then schedule recipes into concrete days and meal slots. A slot can only hold one dish, so the week stays honest.",
  },
  {
    title: "Get the shopping list",
    body: "Every scheduled recipe is scaled to your serving size and merged into one list, grouped by aisle. Three recipes using onion become one line.",
  },
];

export default function HomePage() {
  const user = useSelector(selectUser);
  const { canInstall, installed, install } = useInstallPrompt();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const abort = new AbortController();

    listRecipes({ sort: "rating", order: "desc", pageSize: 6 }, { signal: abort.signal })
      .then((result) => {
        setFeatured(result.items);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => abort.abort();
  }, []);

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Meal plan studio</span>
          <h1>
            Stop deciding what to cook <em>every single evening.</em>
          </h1>
          <p>
            Dastarkhan turns a catalogue of {RECIPE_COUNT} recipes into a planned week and a
            consolidated shopping list — so the thinking happens once, on Sunday, instead of
            seven times.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to="/recipes">
              Browse recipes
            </Link>
            <Link className="btn btn-soft btn-lg" to={user ? "/plans" : "/signup"}>
              {user ? "Open my plans" : "Start planning free"}
            </Link>
          </div>

          <dl className="hero-stats">
            <div>
              <dt>Recipes</dt>
              <dd>{RECIPE_COUNT}</dd>
            </div>
            <div>
              <dt>Cuisines</dt>
              <dd>23</dd>
            </div>
            <div>
              <dt>Meal slots a week</dt>
              <dd>21</dd>
            </div>
          </dl>
        </div>

        <div className="hero-art" aria-hidden="true">
          {[3, 42, 77, 108].map((id, index) => (
            <div key={id} className={`hero-tile tile-${index}`}>
              <RecipeArt recipe={{ id, category: ["Beef", "Seafood", "Dessert", "Vegetarian"][index] }} ratio="1 / 1" />
            </div>
          ))}
        </div>
      </section>

      <section className="steps">
        {STEPS.map((step, index) => (
          <article key={step.title} className="step">
            <span className="step-number">{index + 1}</span>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
          </article>
        ))}
      </section>

      <section className="section">
        <header className="section-head">
          <h2>Top rated right now</h2>
          <Link to="/recipes?sort=rating&order=desc" className="link">
            See all →
          </Link>
        </header>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : (
          <div className="featured-grid">
            {featured.map((recipe) => (
              <Link key={recipe.id} to={`/recipes/${recipe.id}`} className="featured-card">
                <RecipeArt recipe={recipe} ratio="3 / 2" />
                <div>
                  <h3>{recipe.title}</h3>
                  <p>
                    {recipe.cuisine} · {recipe.minutes} min · {recipe.rating} ★
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {!installed && (
        <section className="install-strip">
          <div>
            <h2>Works offline, installs like an app</h2>
            <p>
              Dastarkhan is a progressive web app. Install it and your plans, saved recipes and
              every page you have opened stay available with no connection at all.
            </p>
          </div>
          {canInstall ? (
            <button type="button" className="btn btn-primary" onClick={install}>
              Install app
            </button>
          ) : (
            <p className="muted small">
              On iPhone: Share → <strong>Add to Home Screen</strong>. On desktop Chrome: the
              install icon in the address bar.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
