import { Link } from "react-router-dom";
import RecipeArt from "./RecipeArt";

const SPICE = ["", "mild", "medium", "hot"];

export default function RecipeCard({ recipe, isFavorite, onToggleFavorite, onAddToPlan }) {
  return (
    <article className="recipe-card">
      <Link to={`/recipes/${recipe.id}`} className="recipe-card-art" aria-label={recipe.title}>
        <RecipeArt recipe={recipe} />
        <span className="art-badge">{recipe.category}</span>
      </Link>

      <div className="recipe-card-body">
        <div className="recipe-card-head">
          <h3>
            <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
          </h3>
          <button
            type="button"
            className={`icon-btn ${isFavorite ? "is-on" : ""}`}
            onClick={() => onToggleFavorite?.(recipe)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${recipe.title} from saved` : `Save ${recipe.title}`}
            title={isFavorite ? "Remove from saved" : "Save recipe"}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>

        <p className="recipe-card-meta">
          {recipe.cuisine} · {recipe.difficulty}
        </p>

        <ul className="recipe-card-stats">
          <li>
            <span>{recipe.minutes}</span> min
          </li>
          <li>
            <span>{recipe.calories}</span> kcal
          </li>
          <li>
            <span>{recipe.rating}</span> ★
          </li>
        </ul>

        <div className="recipe-card-tags">
          {recipe.isVegetarian && <span className="chip chip-veg">vegetarian</span>}
          {recipe.spiceLevel > 0 && <span className="chip">{SPICE[recipe.spiceLevel]}</span>}
          {recipe.tags
            ?.filter((tag) => tag !== "vegetarian")
            .slice(0, 2)
            .map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
        </div>

        {onAddToPlan && (
          <button type="button" className="btn btn-soft full" onClick={() => onAddToPlan(recipe)}>
            Add to a plan
          </button>
        )}
      </div>
    </article>
  );
}
