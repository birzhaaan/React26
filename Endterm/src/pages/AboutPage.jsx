import { Link } from "react-router-dom";
import { RECIPE_COUNT } from "../api/recipesApi";

const FEATURES = [
  ["Recipes API", `${RECIPE_COUNT} records with server-side search, six filters, two-field sorting and pagination — all driven by query parameters.`],
  ["Meal plans", "A second entity with full create, read, update and delete, stored per user and persisted between sessions."],
  ["The planner", "The operation that connects the two: a recipe is booked into a day and a meal slot, scaled to your servings, and merged into one shopping list."],
  ["Dashboard", "Six calculated statistics and three breakdowns, each one computed from your own plans and linking back into the catalogue."],
  ["Offline", "A service worker caches the application shell and every recipe page you open, so the app keeps working with no connection."],
];

const STACK = [
  ["React 19", "Function components and hooks throughout."],
  ["React Router 7", "Nested layouts, dynamic routes, protected routes, lazy-loaded pages."],
  ["Redux Toolkit", "Global state for auth, plans, saved recipes and notifications."],
  ["Firebase", "Authentication and Cloud Firestore for per-user data."],
  ["Vite", "Build tooling and code splitting."],
];

export default function AboutPage() {
  return (
    <div className="page narrow">
      <header className="page-head">
        <h1>About Dastarkhan</h1>
        <p className="lead">
          A dastarkhan is the spread a table is laid with for guests. This app is about the part
          that happens before that — deciding what the week will actually be.
        </p>
      </header>

      <section className="prose">
        <h2>The problem</h2>
        <p>
          Recipe sites are good at one question: “what can I cook with chicken?” They are bad at
          the question that follows: “so what am I cooking all week, and what do I need to buy?”
          A recipe is a single evening. A week is twenty-one meals, a budget, and one trip to the
          shop.
        </p>

        <h2>What this app does differently</h2>
        <p>
          Dastarkhan treats the plan as the real object, not the recipe. You schedule recipes into
          concrete slots — Tuesday lunch, Saturday dinner — and the app does the arithmetic:
          quantities scale to the number of people you are feeding, duplicated ingredients merge
          across recipes, and the result is one list grouped by supermarket aisle.
        </p>

        <h2>What is inside</h2>
        <dl className="definition-list">
          {FEATURES.map(([term, description]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>

        <h2>Technology</h2>
        <dl className="definition-list">
          {STACK.map(([term, description]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>

        <h2>About the data</h2>
        <p>
          The recipe catalogue ships with the app and is served through a Fake API module that
          behaves like a real REST endpoint: asynchronous, abortable, and driven entirely by query
          parameters. Keeping it local is deliberate — it is what lets the catalogue stay fully
          browsable offline, which a remote API could not do.
        </p>
        <p>
          Every dish illustration is generated from the recipe's own id rather than downloaded, for
          the same reason.
        </p>
      </section>

      <div className="cta-row">
        <Link className="btn btn-primary" to="/recipes">
          Browse the catalogue
        </Link>
        <Link className="btn btn-soft" to="/signup">
          Create an account
        </Link>
      </div>
    </div>
  );
}
