import { useState } from "react";
import Modal from "./Modal";
import { Spinner } from "./PageLoader";
import { PLAN_GOALS, validatePlan } from "../api/plansApi";

const mondayOfThisWeek = () => {
  const today = new Date();
  const offset = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - offset);
  return monday.toISOString().slice(0, 10);
};

/** Create / edit form for the secondary entity, with field-level validation. */
export default function PlanForm({ plan, onClose, onSubmit, isBusy }) {
  const [draft, setDraft] = useState({
    title: plan?.title ?? "",
    goal: plan?.goal ?? "balanced",
    startDate: plan?.startDate ?? mondayOfThisWeek(),
    servings: plan?.servings ?? 2,
    notes: plan?.notes ?? "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const set = (field) => (event) => {
    const { value } = event.target;
    setDraft((current) => ({ ...current, [field]: value }));
    if (touched[field]) {
      setErrors(validatePlan({ ...draft, [field]: value }));
    }
  };

  const blur = (field) => () => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validatePlan(draft));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const found = validatePlan(draft);
    setErrors(found);
    setTouched({ title: true, goal: true, startDate: true, servings: true, notes: true });

    if (Object.keys(found).length) return;

    const result = await onSubmit(draft);
    if (result?.ok) onClose();
  };

  const fieldError = (field) => (touched[field] ? errors[field] : "");

  return (
    <Modal
      title={plan ? "Edit plan" : "New meal plan"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="plan-form" className="btn btn-primary" disabled={isBusy}>
            {isBusy ? <Spinner size={14} /> : null}
            {isBusy ? "Saving…" : plan ? "Save changes" : "Create plan"}
          </button>
        </>
      }
    >
      <form id="plan-form" className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>Plan name *</span>
          <input
            value={draft.title}
            onChange={set("title")}
            onBlur={blur("title")}
            placeholder="Week of steppe comfort food"
            aria-invalid={Boolean(fieldError("title"))}
            maxLength={60}
          />
          {fieldError("title") && <small className="form-error">{fieldError("title")}</small>}
        </label>

        <div className="field-row">
          <label className="field">
            <span>Goal *</span>
            <select value={draft.goal} onChange={set("goal")} onBlur={blur("goal")}>
              {Object.entries(PLAN_GOALS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {fieldError("goal") && <small className="form-error">{fieldError("goal")}</small>}
          </label>

          <label className="field">
            <span>Week starts *</span>
            <input type="date" value={draft.startDate} onChange={set("startDate")} onBlur={blur("startDate")} />
            {fieldError("startDate") && <small className="form-error">{fieldError("startDate")}</small>}
          </label>

          <label className="field">
            <span>Servings *</span>
            <input
              type="number"
              min={1}
              max={12}
              value={draft.servings}
              onChange={set("servings")}
              onBlur={blur("servings")}
            />
            {fieldError("servings") && <small className="form-error">{fieldError("servings")}</small>}
          </label>
        </div>

        <label className="field">
          <span>Notes</span>
          <textarea
            rows={3}
            value={draft.notes}
            onChange={set("notes")}
            onBlur={blur("notes")}
            maxLength={280}
            placeholder="Anything to remember — guests on Saturday, no fish this week…"
          />
          <small className="hint">{draft.notes.length}/280</small>
          {fieldError("notes") && <small className="form-error">{fieldError("notes")}</small>}
        </label>
      </form>
    </Modal>
  );
}
