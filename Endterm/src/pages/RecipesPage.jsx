import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import FilterBar from "../components/FilterBar";
import Pagination from "../components/Pagination";
import RecipeCard from "../components/RecipeCard";
import AddToPlanDialog from "../components/AddToPlanDialog";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";
import { useFacets, useRecipes } from "../hooks/useRecipes";
import useRecipeQuery from "../hooks/useRecipeQuery";
import useFavorites from "../hooks/useFavorites";
import useMealPlans from "../hooks/useMealPlans";
import { selectIsAuthenticated } from "../store/authSlice";

export default function RecipesPage() {
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const {
    query,
    searchInput,
    setSearchInput,
    setFilter,
    setSort,
    setPage,
    setPageSize,
    resetAll,
    activeFilters,
    isFiltered,
  } = useRecipeQuery();

  const facets = useFacets();
  const result = useRecipes(query);
  const { isFavorite, toggle } = useFavorites();
  const { plans, schedule, isBusy } = useMealPlans({ autoLoad: isAuthenticated });

  const [planningFor, setPlanningFor] = useState(null);

  const openPlanner = (recipe) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: "/recipes" } } });
      return;
    }
    setPlanningFor(recipe);
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Recipes</h1>
        <p className="lead">
          {facets.total} dishes from 23 cuisines. Filter them down, then schedule what you like
          into a week.
        </p>
      </header>

      <FilterBar
        facets={facets}
        query={query}
        searchInput={searchInput}
        onSearch={setSearchInput}
        onFilter={setFilter}
        onSort={setSort}
        onPageSize={setPageSize}
        onReset={resetAll}
        isFiltered={isFiltered}
        activeFilters={activeFilters}
        total={result.total}
      />

      {result.status === "loading" && <SkeletonGrid count={Number(query.pageSize)} />}

      {result.status === "failed" && (
        <ErrorState
          title="Could not load recipes"
          message={result.error}
          onRetry={() => setPage(query.page)}
        />
      )}

      {result.status === "empty" && (
        <EmptyState
          icon="⌕"
          title="No recipes match those filters"
          message="Try widening the time or calorie limit, or clear the filters and start again."
          actionLabel="Reset filters"
          onAction={resetAll}
        />
      )}

      {result.status === "succeeded" && (
        <>
          <div className="recipe-grid">
            {result.items.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={isFavorite(recipe.id)}
                onToggleFavorite={(item) => toggle(item.id, item.title)}
                onAddToPlan={openPlanner}
              />
            ))}
          </div>

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            pageSize={result.pageSize}
            onPage={setPage}
          />
        </>
      )}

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
