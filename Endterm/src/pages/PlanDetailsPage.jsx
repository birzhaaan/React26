import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import PlanForm from "../components/PlanForm";
import Modal from "../components/Modal";
import PageLoader, { Spinner } from "../components/PageLoader";
import { EmptyState } from "../components/States";
import { StatCard } from "../components/Stats";
import useMealPlans, { usePlanInsights } from "../hooks/useMealPlans";
import useShoppingList from "../hooks/useShoppingList";
import { selectPlansStatus } from "../store/plansSlice";
import { DAYS, PLAN_GOALS, SLOTS } from "../api/plansApi";

export default function PlanDetailsPage() {
  const { planId } = useParams();
  const navigate = useNavigate();

  const { plans, update, destroy, unschedule, changeEntry, isBusy } = useMealPlans();
  const status = useSelector(selectPlansStatus);
  const plan = plans.find((item) => item.id === planId);

  const insights = usePlanInsights(plan);
  const { list, status: listStatus } = useShoppingList(plan);

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showList, setShowList] = useState(false);

  if (!plan) {
    if (status === "loading" || status === "idle") return <PageLoader label="Loading plan…" />;

    return (
      <div className="page">
        <EmptyState
          icon="?"
          title="Plan not found"
          message="This plan may have been deleted, or it belongs to another account."
          actionLabel="Back to my plans"
          actionTo="/plans"
        />
      </div>
    );
  }

  const entryAt = (day, slot) =>
    plan.entries.find((entry) => entry.day === day && entry.slot === slot);

  return (
    <div className="page plan-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/plans">My plans</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{plan.title}</span>
      </nav>

      <header className="page-head row">
        <div>
          <span className="chip">{PLAN_GOALS[plan.goal]}</span>
          <h1>{plan.title}</h1>
          <p className="muted">
            Week of {new Date(plan.startDate).toLocaleDateString()} · {plan.servings}{" "}
            {plan.servings === 1 ? "serving" : "servings"} per meal
          </p>
          {plan.notes && <p className="plan-notes">{plan.notes}</p>}
        </div>

        <div className="head-actions">
          <Link className="btn btn-primary" to="/recipes">
            Add recipes
          </Link>
          <button type="button" className="btn btn-soft" onClick={() => setShowList(true)}>
            Shopping list
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>
            Edit
          </button>
          <button type="button" className="btn btn-danger-ghost" onClick={() => setDeleting(true)}>
            Delete
          </button>
        </div>
      </header>

      <section className="stat-row">
        <StatCard label="Meals planned" value={insights.totalMeals} hint={`of 21 slots`} />
        <StatCard label="Week covered" value={insights.coverage} unit="%" hint={`${insights.plannedDays}/7 days`} />
        <StatCard
          label="Calories per day"
          value={insights.avgCaloriesPerDay || "—"}
          hint="average over planned days"
        />
        <StatCard label="Cooking time" value={insights.totalMinutes} unit=" min" hint={`${insights.avgMinutes} min average`} />
        <StatCard label="Vegetarian" value={insights.vegetarianShare} unit="%" hint="of scheduled meals" />
      </section>

      <section className="panel">
        <header className="panel-head">
          <h2>The week</h2>
          <span className="muted">Tap an empty slot to fill it from the catalogue</span>
        </header>

        <div className="week-grid" role="table" aria-label="Weekly meal plan">
          <div className="week-row week-header" role="row">
            <span role="columnheader" className="week-corner" />
            {SLOTS.map((slot) => (
              <span key={slot} role="columnheader" className="week-slot-head">
                {slot}
              </span>
            ))}
          </div>

          {DAYS.map((dayName, day) => (
            <div key={dayName} className="week-row" role="row">
              <span role="rowheader" className="week-day-head">
                <b>{dayName.slice(0, 3)}</b>
                <small>{insights.byDay[day].meals}/3</small>
              </span>

              {SLOTS.map((slot) => {
                const entry = entryAt(day, slot);

                if (!entry) {
                  return (
                    <Link
                      key={slot}
                      to="/recipes"
                      className="week-cell week-cell-empty"
                      role="cell"
                      aria-label={`${dayName} ${slot}: empty, add a recipe`}
                    >
                      <span aria-hidden="true">+</span>
                    </Link>
                  );
                }

                return (
                  <div key={slot} className="week-cell" role="cell">
                    <Link to={`/recipes/${entry.recipeId}`} className="week-cell-title">
                      {entry.recipeTitle}
                    </Link>
                    <p className="week-cell-meta">
                      {entry.minutes} min · {entry.calories * entry.servings} kcal
                    </p>

                    <div className="week-cell-actions">
                      <label className="sr-only" htmlFor={`servings-${entry.id}`}>
                        Servings for {entry.recipeTitle}
                      </label>
                      <input
                        id={`servings-${entry.id}`}
                        type="number"
                        min={1}
                        max={12}
                        value={entry.servings}
                        onChange={(event) =>
                          changeEntry(plan.id, entry.id, { servings: Number(event.target.value) })
                        }
                        title="Servings"
                      />
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => unschedule(plan.id, entry.id)}
                        aria-label={`Remove ${entry.recipeTitle} from ${dayName} ${slot}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {insights.totalMeals === 0 && (
        <EmptyState
          icon="▦"
          title="This week is empty"
          message="Open the catalogue and use “Add to a plan” on any recipe to fill a slot."
          actionLabel="Browse recipes"
          actionTo="/recipes"
        />
      )}

      {editing && (
        <PlanForm
          plan={plan}
          onClose={() => setEditing(false)}
          onSubmit={(draft) => update(plan.id, draft)}
          isBusy={isBusy}
        />
      )}

      {deleting && (
        <Modal
          title="Delete this plan?"
          size="sm"
          onClose={() => setDeleting(false)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setDeleting(false)}>
                Keep it
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isBusy}
                onClick={async () => {
                  const result = await destroy(plan.id);
                  if (result.ok) navigate("/plans");
                }}
              >
                {isBusy ? "Deleting…" : "Delete plan"}
              </button>
            </>
          }
        >
          <p>
            <strong>{plan.title}</strong> and its {plan.entries.length} scheduled meals will be
            removed.
          </p>
        </Modal>
      )}

      {showList && (
        <Modal title="Shopping list" onClose={() => setShowList(false)} size="lg">
          {listStatus === "loading" && (
            <p className="muted">
              <Spinner size={14} /> Building the list…
            </p>
          )}

          {listStatus === "succeeded" && list && list.lines === 0 && (
            <p className="muted">Nothing scheduled yet — the list fills itself as you add meals.</p>
          )}

          {listStatus === "succeeded" && list && list.lines > 0 && (
            <>
              <p className="muted">
                <strong>{list.lines}</strong> items from <strong>{list.recipes}</strong> recipes
                across <strong>{list.totalItems}</strong> meals — duplicates already merged and
                scaled to your servings.
              </p>

              {list.aisles.map((group) => (
                <section key={group.aisle} className="aisle">
                  <h3>{group.aisle}</h3>
                  <ul className="shopping-list">
                    {group.items.map((item) => (
                      <li key={`${item.name}-${item.unit}`}>
                        <label>
                          <input type="checkbox" />
                          <span>{item.name}</span>
                        </label>
                        <b>
                          {item.amount} {item.unit}
                        </b>
                        <small title={item.usedIn.join(", ")}>
                          {item.usedIn.length} {item.usedIn.length === 1 ? "recipe" : "recipes"}
                        </small>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
