import { PAGE_SIZES, SORT_FIELDS } from "../api/recipesApi";

/**
 * Search + six filters + sorting + page size.
 * Every control is a controlled input whose value comes from the URL, so the
 * toolbar always reflects the address bar.
 */
export default function FilterBar({
  facets,
  query,
  searchInput,
  onSearch,
  onFilter,
  onSort,
  onPageSize,
  onReset,
  isFiltered,
  activeFilters,
  total,
}) {
  return (
    <section className="filter-bar" aria-label="Search and filters">
      <div className="filter-search">
        <label className="sr-only" htmlFor="recipe-search">
          Search recipes
        </label>
        <span className="search-icon" aria-hidden="true">⌕</span>
        <input
          id="recipe-search"
          type="search"
          placeholder="Search recipes, cuisines or ingredients…"
          value={searchInput}
          onChange={(event) => onSearch(event.target.value)}
          autoComplete="off"
        />
        {searchInput && (
          <button type="button" className="clear-search" onClick={() => onSearch("")} aria-label="Clear search">
            ✕
          </button>
        )}
      </div>

      <div className="filter-grid">
        <label className="field">
          <span>Cuisine</span>
          <select value={query.cuisine} onChange={(event) => onFilter("cuisine", event.target.value)}>
            <option value="">All cuisines</option>
            {facets.cuisines.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Category</span>
          <select value={query.category} onChange={(event) => onFilter("category", event.target.value)}>
            <option value="">All categories</option>
            {facets.categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Difficulty</span>
          <select value={query.difficulty} onChange={(event) => onFilter("difficulty", event.target.value)}>
            <option value="">Any level</option>
            {facets.difficulties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Diet</span>
          <select value={query.vegetarian} onChange={(event) => onFilter("vegetarian", event.target.value)}>
            <option value="">Everything</option>
            <option value="true">Vegetarian only</option>
            <option value="false">With meat or fish</option>
          </select>
        </label>

        <label className="field">
          <span>
            Max time {query.maxMinutes ? <b>{query.maxMinutes} min</b> : <i>any</i>}
          </span>
          <input
            type="range"
            min={15}
            max={240}
            step={15}
            value={query.maxMinutes || 240}
            onChange={(event) =>
              onFilter("maxMinutes", Number(event.target.value) >= 240 ? "" : event.target.value)
            }
          />
        </label>

        <label className="field">
          <span>
            Max calories {query.maxCalories ? <b>{query.maxCalories} kcal</b> : <i>any</i>}
          </span>
          <input
            type="range"
            min={200}
            max={700}
            step={25}
            value={query.maxCalories || 700}
            onChange={(event) =>
              onFilter("maxCalories", Number(event.target.value) >= 700 ? "" : event.target.value)
            }
          />
        </label>
      </div>

      <div className="filter-tags">
        <span className="filter-tags-label">Quick tags</span>
        {facets.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`chip chip-button ${query.tag === tag ? "is-on" : ""}`}
            aria-pressed={query.tag === tag}
            onClick={() => onFilter("tag", query.tag === tag ? "" : tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="filter-foot">
        <p className="result-count">
          <strong>{total}</strong> {total === 1 ? "recipe" : "recipes"}
          {isFiltered && (
            <>
              {" "}
              · {activeFilters.length} {activeFilters.length === 1 ? "filter" : "filters"} active
            </>
          )}
        </p>

        <div className="filter-foot-controls">
          <label className="inline-field">
            <span>Sort</span>
            <select
              value={`${query.sort}:${query.order}`}
              onChange={(event) => {
                const [sort, order] = event.target.value.split(":");
                onSort(sort, order);
              }}
            >
              {Object.entries(SORT_FIELDS).map(([field, label]) => (
                <optgroup key={field} label={label}>
                  <option value={`${field}:desc`}>{label} — high to low</option>
                  <option value={`${field}:asc`}>{label} — low to high</option>
                </optgroup>
              ))}
            </select>
          </label>

          <label className="inline-field">
            <span>Per page</span>
            <select value={query.pageSize} onChange={(event) => onPageSize(event.target.value)}>
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          {isFiltered && (
            <button type="button" className="btn btn-ghost" onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
