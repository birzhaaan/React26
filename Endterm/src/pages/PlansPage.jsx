import { useState } from "react";
import { Link } from "react-router-dom";
import PlanForm from "../components/PlanForm";
import Modal from "../components/Modal";
import PageLoader from "../components/PageLoader";
import { EmptyState, ErrorState } from "../components/States";
import useMealPlans from "../hooks/useMealPlans";
import { PLAN_GOALS } from "../api/plansApi";
import { getPlanInsights } from "../api/plannerApi";

export default function PlansPage() {
  const { plans, status, error, create, update, destroy, isBusy, reload } = useMealPlans();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  if (status === "loading" && !plans.length) return <PageLoader label="Loading your plans…" />;

  if (status === "failed") {
    return (
      <div className="page">
        <ErrorState title="Could not load your plans" message={error} onRetry={reload} />
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head row">
        <div>
          <h1>My meal plans</h1>
          <p className="lead">
            Each plan is one week — twenty-one slots waiting to be filled with recipes.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
          New plan
        </button>
      </header>

      {plans.length === 0 ? (
        <EmptyState
          icon="▦"
          title="No plans yet"
          message="Create your first week, then schedule recipes into it from the catalogue."
          actionLabel="Create a plan"
          onAction={() => setCreating(true)}
        />
      ) : (
        <div className="plan-grid">
          {plans.map((plan) => {
            const insights = getPlanInsights(plan);

            return (
              <article key={plan.id} className="plan-card">
                <header>
                  <span className="chip">{PLAN_GOALS[plan.goal]}</span>
                  <h2>
                    <Link to={`/plans/${plan.id}`}>{plan.title}</Link>
                  </h2>
                  <p className="muted small">
                    Week of {new Date(plan.startDate).toLocaleDateString()} · {plan.servings}{" "}
                    {plan.servings === 1 ? "serving" : "servings"}
                  </p>
                </header>

                <div className="plan-progress" title={`${insights.coverage}% of the week planned`}>
                  <div className="plan-progress-bar" style={{ width: `${insights.coverage}%` }} />
                </div>

                <ul className="plan-card-stats">
                  <li>
                    <b>{insights.totalMeals}</b> meals
                  </li>
                  <li>
                    <b>{insights.plannedDays}</b>/7 days
                  </li>
                  <li>
                    <b>{insights.avgCaloriesPerDay || "—"}</b> kcal/day
                  </li>
                </ul>

                {plan.notes && <p className="plan-notes">{plan.notes}</p>}

                <footer className="plan-card-actions">
                  <Link className="btn btn-soft" to={`/plans/${plan.id}`}>
                    Open
                  </Link>
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(plan)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger-ghost" onClick={() => setDeleting(plan)}>
                    Delete
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {creating && (
        <PlanForm onClose={() => setCreating(false)} onSubmit={create} isBusy={isBusy} />
      )}

      {editing && (
        <PlanForm
          plan={editing}
          onClose={() => setEditing(null)}
          onSubmit={(draft) => update(editing.id, draft)}
          isBusy={isBusy}
        />
      )}

      {deleting && (
        <Modal
          title="Delete this plan?"
          size="sm"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setDeleting(null)}>
                Keep it
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isBusy}
                onClick={async () => {
                  const result = await destroy(deleting.id);
                  if (result.ok) setDeleting(null);
                }}
              >
                {isBusy ? "Deleting…" : "Delete plan"}
              </button>
            </>
          }
        >
          <p>
            <strong>{deleting.title}</strong> and its {deleting.entries?.length ?? 0} scheduled
            meals will be removed. This cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}
