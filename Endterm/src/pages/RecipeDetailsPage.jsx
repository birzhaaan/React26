import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import RecipeArt from "../components/RecipeArt";
import AddToPlanDialog from "../components/AddToPlanDialog";
import PageLoader from "../components/PageLoader";
import { EmptyState, ErrorState } from "../components/States";
import { useRecipe } from "../hooks/useRecipes";
import useFavorites from "../hooks/useFavorites";
import useMealPlans from "../hooks/useMealPlans";
import { selectIsAuthenticated } from "../store/authSlice";

const SPICE_LABELS = ["none", "mild", "medium", "hot"];

export default function RecipeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const { recipe, status, error, reload } = useRecipe(id);
  const { isFavorite, toggle } = useFavorites();
  const { plans, schedule, isBusy } = useMealPlans({ autoLoad: isAuthenticated });

  const [planning, setPlanning] = useState(false);
  const [servings, setServings] = useState(null);

  if (status === "loading") return <PageLoader label="Loading recipe…" />;

  if (status === "not_found") {
    return (
      <div className="page">
        <EmptyState
          icon="?"
          title="That recipe does not exist"
          message={`No recipe with id "${id}" is in the catalogue.`}
          actionLabel="Back to recipes"
          actionTo="/recipes"
        />
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="page">
        <ErrorState title="Could not load this recipe" message={error} onRetry={reload} />
      </div>
    );
  }

  const scale = (servings ?? recipe.servings) / recipe.servings;
  const saved = isFavorite(recipe.id);

  const openPlanner = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/recipes/${id}` } } });
      return;
    }
    setPlanning(true);
  };

  return (
    <div className="page recipe-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/recipes">Recipes</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/recipes?cuisine=${encodeURIComponent(recipe.cuisine)}`}>{recipe.cuisine}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{recipe.title}</span>
      </nav>

      <header className="recipe-hero">
        <div className="recipe-hero-art">
          <RecipeArt recipe={recipe} ratio="4 / 3" />
        </div>

        <div className="recipe-hero-copy">
          <span className="eyebrow">{recipe.category}</span>
          <h1>{recipe.title}</h1>
          <p className="lead">{recipe.summary}</p>

          <ul className="fact-grid">
            <li>
              <span>Cuisine</span>
              <strong>{recipe.cuisine}</strong>
            </li>
            <li>
              <span>Time</span>
              <strong>{recipe.minutes} min</strong>
            </li>
            <li>
              <span>Difficulty</span>
              <strong>{recipe.difficulty}</strong>
            </li>
            <li>
              <span>Calories</span>
              <strong>{recipe.calories} kcal</strong>
            </li>
            <li>
              <span>Rating</span>
              <strong>
                {recipe.rating} ★ <small>({recipe.reviews})</small>
              </strong>
            </li>
            <li>
              <span>Spice</span>
              <strong>{SPICE_LABELS[recipe.spiceLevel]}</strong>
            </li>
            <li>
              <span>Diet</span>
              <strong>{recipe.isVegetarian ? "vegetarian" : "contains meat or fish"}</strong>
            </li>
            <li>
              <span>Added</span>
              <strong>{new Date(recipe.addedAt).toLocaleDateString()}</strong>
            </li>
          </ul>

          <div className="recipe-actions">
            <button type="button" className="btn btn-primary" onClick={openPlanner}>
              Add to a plan
            </button>
            <button
              type="button"
              className={`btn btn-soft ${saved ? "is-on" : ""}`}
              onClick={() => toggle(recipe.id, recipe.title)}
              aria-pressed={saved}
            >
              {saved ? "★ Saved" : "☆ Save recipe"}
            </button>
          </div>

          <div className="recipe-card-tags">
            {recipe.tags.map((tag) => (
              <Link key={tag} className="chip chip-button" to={`/recipes?tag=${tag}`}>
                {tag}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <div className="recipe-body">
        <section className="panel">
          <header className="panel-head">
            <h2>Ingredients</h2>
            <label className="inline-field">
              <span>Servings</span>
              <input
                type="number"
                min={1}
                max={12}
                value={servings ?? recipe.servings}
                onChange={(event) => setServings(Math.max(1, Number(event.target.value) || 1))}
              />
            </label>
          </header>

          <ul className="ingredients">
            {recipe.ingredients.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <b>
                  {item.unit === "pcs" ? Math.ceil(item.amount * scale) : Math.round(item.amount * scale)}{" "}
                  {item.unit}
                </b>
              </li>
            ))}
          </ul>

          <p className="muted small">
            Quantities scale with the serving count — the same arithmetic the shopping list uses.
          </p>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Method</h2>
            <span className="muted">{recipe.steps.length} steps</span>
          </header>

          <ol className="steps-list">
            {recipe.steps.map((step, index) => (
              <li key={index}>
                <span className="step-index">{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {planning && (
        <AddToPlanDialog
          recipe={recipe}
          plans={plans}
          isBusy={isBusy}
          onClose={() => setPlanning(false)}
          onSubmit={schedule}
        />
      )}
    </div>
  );
}
