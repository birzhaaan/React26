import { Outlet } from "react-router-dom";
import useMealPlans from "../hooks/useMealPlans";

/**
 * Nested layout for the /plans branch. Loading the collection here means the
 * list page and the detail page share one fetch instead of each doing its own.
 */
export default function PlansLayout() {
  const { status, error, reload } = useMealPlans();

  return (
    <div className="plans-branch">
      <Outlet context={{ status, error, reload }} />
    </div>
  );
}
