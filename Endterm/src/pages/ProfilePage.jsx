import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import RecipeCard from "../components/RecipeCard";
import AddToPlanDialog from "../components/AddToPlanDialog";
import { EmptyState, SkeletonGrid } from "../components/States";
import { Spinner } from "../components/PageLoader";
import useFavorites from "../hooks/useFavorites";
import useRecipeCollection from "../hooks/useRecipeCollection";
import useMealPlans from "../hooks/useMealPlans";
import { renameUser, selectUser } from "../store/authSlice";
import { pushToast } from "../store/uiSlice";
import { getDriver } from "../api/plansApi";

/** Account information plus the user's personalised data (saved recipes). */
export default function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { ids, isFavorite, toggle } = useFavorites();
  const { recipes, status } = useRecipeCollection(ids);
  const { plans, schedule, isBusy } = useMealPlans();

  const [name, setName] = useState(user?.displayName ?? "");
  const [saving, setSaving] = useState(false);
  const [planningFor, setPlanningFor] = useState(null);

  const mealsPlanned = plans.reduce((sum, plan) => sum + (plan.entries?.length ?? 0), 0);

  const saveName = async (event) => {
    event.preventDefault();
    if (!name.trim() || name.trim() === user.displayName) return;

    setSaving(true);
    const action = await dispatch(renameUser(name));
    setSaving(false);

    dispatch(
      action.meta.requestStatus === "fulfilled"
        ? pushToast("Name updated.", "success")
        : pushToast(action.payload ?? "Could not update your name.", "error")
    );
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Profile</h1>
        <p className="lead">Your account, your plans and the recipes you have saved.</p>
      </header>

      <div className="profile-grid">
        <section className="panel">
          <header className="panel-head">
            <h2>Account</h2>
          </header>

          <div className="account">
            <div className="avatar" aria-hidden="true">
              {(user?.displayName ?? "?").slice(0, 1).toUpperCase()}
            </div>

            <dl className="definition-list tight">
              <div>
                <dt>Email</dt>
                <dd>{user?.email}</dd>
              </div>
              <div>
                <dt>Member since</dt>
                <dd>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</dd>
              </div>
              <div>
                <dt>Last sign-in</dt>
                <dd>{user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "—"}</dd>
              </div>
              <div>
                <dt>Data storage</dt>
                <dd>{getDriver() === "firestore" ? "Cloud Firestore" : "This device"}</dd>
              </div>
            </dl>
          </div>

          <form className="form inline-form" onSubmit={saveName}>
            <label className="field">
              <span>Display name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} />
            </label>
            <button
              type="submit"
              className="btn btn-soft"
              disabled={saving || !name.trim() || name.trim() === user?.displayName}
            >
              {saving ? <Spinner size={14} /> : null}
              {saving ? "Saving…" : "Save"}
            </button>
          </form>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Activity</h2>
          </header>

          <ul className="activity">
            <li>
              <b>{plans.length}</b> <span>meal {plans.length === 1 ? "plan" : "plans"}</span>
            </li>
            <li>
              <b>{mealsPlanned}</b> <span>meals scheduled</span>
            </li>
            <li>
              <b>{ids.length}</b> <span>recipes saved</span>
            </li>
          </ul>

          <div className="cta-row">
            <Link className="btn btn-soft" to="/plans">
              My plans
            </Link>
            <Link className="btn btn-ghost" to="/dashboard">
              Dashboard
            </Link>
          </div>
        </section>
      </div>

      <section className="section">
        <header className="section-head">
          <h2>Saved recipes</h2>
          <span className="muted">{ids.length} saved</span>
        </header>

        {status === "loading" && <SkeletonGrid count={3} />}

        {status !== "loading" && recipes.length === 0 && (
          <EmptyState
            icon="☆"
            title="Nothing saved yet"
            message="Use the star on any recipe to keep it here. Saved recipes follow your account, not this device."
            actionLabel="Browse recipes"
            actionTo="/recipes"
          />
        )}

        {recipes.length > 0 && (
          <div className="recipe-grid">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={isFavorite(recipe.id)}
                onToggleFavorite={(item) => toggle(item.id, item.title)}
                onAddToPlan={setPlanningFor}
              />
            ))}
          </div>
        )}
      </section>

      {planningFor && (
        <AddToPlanDialog
          recipe={planningFor}
          plans={plans}
          isBusy={isBusy}
          onClose={() => setPlanningFor(null)}
          onSubmit={schedule}
        />
      )}
    </div>
  );
}
