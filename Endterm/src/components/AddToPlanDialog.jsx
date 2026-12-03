import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "./Modal";
import { Spinner } from "./PageLoader";
import { DAYS, SLOTS } from "../api/plansApi";

/**
 * The entry point of the custom business operation: choose a plan, a day and a
 * meal slot, and book the recipe into it. Slots already taken are disabled, so
 * the clash is visible before the request is sent.
 */
export default function AddToPlanDialog({ recipe, plans, onClose, onSubmit, isBusy }) {
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState("dinner");
  const [servings, setServings] = useState(plans[0]?.servings ?? 2);
  const [error, setError] = useState("");

  const plan = useMemo(() => plans.find((item) => item.id === planId), [planId, plans]);

  const taken = useMemo(() => {
    const map = new Set();
    (plan?.entries ?? []).forEach((entry) => map.add(`${entry.day}:${entry.slot}`));
    return map;
  }, [plan]);

  const isTaken = taken.has(`${day}:${slot}`);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!planId) {
      setError("Choose a plan first.");
      return;
    }

    const result = await onSubmit({
      planId,
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      day,
      slot,
      servings: Number(servings),
    });

    if (result?.ok) onClose();
    else if (result?.error) setError(result.error);
  };

  if (!plans.length) {
    return (
      <Modal title="Add to a plan" onClose={onClose}>
        <p className="muted">
          You do not have a meal plan yet. Create one first — then you can schedule recipes into
          its days.
        </p>
        <Link className="btn btn-primary" to="/plans" onClick={onClose}>
          Create a plan
        </Link>
      </Modal>
    );
  }

  return (
    <Modal
      title={`Schedule “${recipe.title}”`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="add-to-plan"
            className="btn btn-primary"
            disabled={isBusy || isTaken}
          >
            {isBusy ? <Spinner size={14} /> : null}
            {isBusy ? "Adding…" : "Add to plan"}
          </button>
        </>
      }
    >
      <form id="add-to-plan" onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Plan</span>
          <select
            value={planId}
            onChange={(event) => {
              setPlanId(event.target.value);
              const next = plans.find((item) => item.id === event.target.value);
              if (next) setServings(next.servings);
            }}
          >
            {plans.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} ({item.entries?.length ?? 0} meals)
              </option>
            ))}
          </select>
        </label>

        <fieldset className="field">
          <legend>Day</legend>
          <div className="choice-row">
            {DAYS.map((name, index) => (
              <button
                key={name}
                type="button"
                className={`choice ${day === index ? "is-on" : ""}`}
                onClick={() => setDay(index)}
                aria-pressed={day === index}
              >
                {name.slice(0, 3)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Meal</legend>
          <div className="choice-row">
            {SLOTS.map((name) => {
              const busy = taken.has(`${day}:${name}`);
              return (
                <button
                  key={name}
                  type="button"
                  className={`choice wide ${slot === name ? "is-on" : ""} ${busy ? "is-busy" : ""}`}
                  onClick={() => setSlot(name)}
                  aria-pressed={slot === name}
                  title={busy ? "This slot is already filled" : undefined}
                >
                  {name}
                  {busy && <small> · taken</small>}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="field">
          <span>Servings</span>
          <input
            type="number"
            min={1}
            max={12}
            value={servings}
            onChange={(event) => setServings(event.target.value)}
          />
          <small className="hint">
            Ingredient quantities in the shopping list are scaled to this number.
          </small>
        </label>

        {isTaken && (
          <p className="form-error" role="alert">
            {DAYS[day]} {slot} is already filled in this plan. Pick another slot.
          </p>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
