import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import ProtectedLayout from "./layouts/ProtectedLayout";
import GuestOnlyLayout from "./layouts/GuestOnlyLayout";
import PlansLayout from "./layouts/PlansLayout";
import HomePage from "./pages/HomePage";
import RecipesPage from "./pages/RecipesPage";
import LoginPage from "./pages/LoginPage";
import PageLoader from "./components/PageLoader";

/**
 * Route map.
 *
 * - RootLayout is the shared shell (navbar, offline banner, toasts, footer).
 * - ProtectedLayout, GuestOnlyLayout and PlansLayout are nested layout routes.
 * - /recipes/:id and /plans/:planId are dynamic routes.
 * - Eight pages are code-split with React.lazy and rendered inside Suspense.
 */

const AboutPage = lazy(() => import("./pages/AboutPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const RecipeDetailsPage = lazy(() => import("./pages/RecipeDetailsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const PlansPage = lazy(() => import("./pages/PlansPage"));
const PlanDetailsPage = lazy(() => import("./pages/PlanDetailsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const OfflinePage = lazy(() => import("./pages/OfflinePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />

          <Route path="recipes">
            <Route index element={<RecipesPage />} />
            <Route path=":id" element={<RecipeDetailsPage />} />
          </Route>

          {/* Signed-out only: an authenticated user landing here goes to the dashboard. */}
          <Route element={<GuestOnlyLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
          </Route>

          {/* Everything below requires a session. */}
          <Route element={<ProtectedLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />

            <Route path="plans" element={<PlansLayout />}>
              <Route index element={<PlansPage />} />
              <Route path=":planId" element={<PlanDetailsPage />} />
            </Route>
          </Route>

          <Route path="offline" element={<OfflinePage />} />
          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/index.html" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
