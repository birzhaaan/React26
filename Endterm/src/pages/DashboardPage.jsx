import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Breakdown, StatCard, WeekChart } from "../components/Stats";
import PageLoader from "../components/PageLoader";
import { EmptyState, ErrorState } from "../components/States";
import useMealPlans from "../hooks/useMealPlans";
import useFavorites from "../hooks/useFavorites";
import { selectPlanTotals } from "../store/plansSlice";
import { selectUser } from "../store/authSlice";
import { getPlanInsights, DAYS } from "../api/plannerApi";

/**
 * Six calculated statistics and three breakdowns, all derived from the user's
 * own plans. The plan selector filters every figure on the page, and each
 * breakdown row navigates into the catalogue filtered by that value.
 */
export default function DashboardPage() {
  const user = useSelector(selectUser);
  const { plans, status, error, reload } = useMealPlans();
  const totals = useSelector(selectPlanTotals);
  const { count: savedCount } = useFavorites();

  const [scope, setScope] = useState("all");

  const view = useMemo(() => {
    if (scope === "all") {
      const byDay = DAYS.map((name, day) => {
        const entries = plans.flatMap((plan) => plan.entries ?? []).filter((entry) => entry.day === day);
        return {
          day: name,
          short: name.slice(0, 3),
          meals: entries.length,
          calories: entries.reduce((sum, entry) => sum + entry.calories * entry.servings, 0),
          minutes: entries.reduce((sum, entry) => sum + entry.minutes, 0),
        };
      });

      return {
        label: `All plans (${plans.length})`,
        meals: totals.mealCount,
        uniqueRecipes: totals.uniqueRecipes,
        avgCalories: totals.avgCaloriesPerMeal,
        avgMinutes: totals.avgMinutesPerMeal,
        vegetarianShare: totals.vegetarianShare,
        coverage: plans.length ? Math.round((totals.mealCount / (plans.length * 21)) * 100) : 0,
        byCuisine: totals.byCuisine,
        byCategory: totals.byCategory,
        byDay,
      };
    }

    const plan = plans.find((item) => item.id === scope);
    if (!plan) return null;

    const insights = getPlanInsights(plan);
    return {
      label: plan.title,
      meals: insights.totalMeals,
      uniqueRecipes: new Set(plan.entries.map((entry) => entry.recipeId)).size,
      avgCalories: insights.totalMeals
        ? Math.round(insights.totalCalories / insights.totalMeals)
        : 0,
      avgMinutes: insights.avgMinutes,
      vegetarianShare: insights.vegetarianShare,
      coverage: insights.coverage,
      byCuisine: insights.byCuisine,
      byCategory: insights.byCategory,
      byDay: insights.byDay,
    };
  }, [plans, scope, totals]);

  if (status === "loading" && !plans.length) return <PageLoader label="Crunching your numbers…" />;

  if (status === "failed") {
    return (
      <div className="page">
        <ErrorState title="Could not load your dashboard" message={error} onRetry={reload} />
      </div>
    );
  }

  if (!plans.length) {
    return (
      <div className="page">
        <header className="page-head">
          <h1>Dashboard</h1>
        </header>
        <EmptyState
          icon="◔"
          title={`Nothing to measure yet, ${user?.displayName ?? "cook"}`}
          message="Create a meal plan and schedule a few recipes — the statistics here are computed from your own plans."
          actionLabel="Create a plan"
          actionTo="/plans"
        />
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head row">
        <div>
          <h1>Dashboard</h1>
          <p className="lead">
            Everything below is calculated from <strong>{view?.label}</strong>.
          </p>
        </div>

        <label className="inline-field">
          <span>Showing</span>
          <select value={scope} onChange={(event) => setScope(event.target.value)}>
            <option value="all">All plans ({plans.length})</option>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.title}
              </option>
            ))}
          </select>
        </label>
      </header>

      <section className="stat-row six">
        <StatCard label="Plans" value={scope === "all" ? plans.length : 1} hint="meal plans you own" />
        <StatCard label="Meals scheduled" value={view.meals} hint={`${view.coverage}% of available slots`} />
        <StatCard label="Unique recipes" value={view.uniqueRecipes} hint="distinct dishes used" />
        <StatCard label="Calories / meal" value={view.avgCalories || "—"} hint="average per serving set" />
        <StatCard label="Cooking time" value={view.avgMinutes || "—"} unit=" min" hint="average per meal" />
        <StatCard label="Saved recipes" value={savedCount} hint="in your favourites" />
      </section>

      <div className="dashboard-grid">
        <Breakdown
          title="Meals by cuisine"
          items={view.byCuisine}
          linkKey="cuisine"
          emptyMessage="Schedule a few recipes to see the split."
        />
        <Breakdown
          title="Meals by category"
          items={view.byCategory}
          linkKey="category"
          emptyMessage="Schedule a few recipes to see the split."
        />
      </div>

      <WeekChart byDay={view.byDay} />

      <section className="panel">
        <header className="panel-head">
          <h2>Diet balance</h2>
          <span className="muted">vegetarian share of scheduled meals</span>
        </header>

        <div className="balance">
          <div className="balance-bar">
            <span className="balance-veg" style={{ width: `${view.vegetarianShare}%` }}>
              {view.vegetarianShare > 12 && `${view.vegetarianShare}% vegetarian`}
            </span>
            <span className="balance-rest">
              {100 - view.vegetarianShare > 12 && `${100 - view.vegetarianShare}% meat or fish`}
            </span>
          </div>
          <p className="muted small">
            Looking to shift the balance?{" "}
            <Link to="/recipes?vegetarian=true">Browse vegetarian recipes →</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
