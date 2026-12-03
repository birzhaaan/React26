import RECIPES from "../data/recipes.json";
import TAXONOMY from "../data/taxonomy.json";
import { ApiError, request, withCache } from "./http";

/**
 * RESOURCE 1 — Recipes (primary entity, read-only catalogue of 159 records).
 *
 * Data model (Recipe):
 *   id              number    unique identifier
 *   slug            string    url-friendly title
 *   title           string
 *   cuisine         string    one of 23 cuisines
 *   category        string    one of 13 categories
 *   minutes         number    total cooking time
 *   difficulty      string    "easy" | "medium" | "hard"
 *   difficultyLevel number    1 | 2 | 3
 *   servings        number
 *   calories        number    per serving
 *   rating          number    3.6 – 4.9
 *   reviews         number
 *   isVegetarian    boolean
 *   spiceLevel      number    0 – 3
 *   ingredients     Array<{ name: string, amount: number, unit: string }>
 *   steps           string[]
 *   tags            string[]
 *   summary         string
 *   addedAt         string    ISO date
 *
 * Endpoints:
 *   GET /recipes?q&cuisine&category&maxMinutes&difficulty&vegetarian&maxCalories&tag&sort&order&page&pageSize
 *   GET /recipes/:id
 *   GET /recipes/facets
 *
 * Filtering, sorting and pagination all happen inside this module — the caller
 * receives one page of results and never the whole collection, exactly like a
 * real list endpoint.
 */

export const SORT_FIELDS = {
  rating: "Rating",
  minutes: "Cooking time",
  calories: "Calories",
  title: "Name",
  addedAt: "Recently added",
};

export const PAGE_SIZES = [6, 12, 24];

export const DEFAULT_QUERY = {
  q: "",
  cuisine: "",
  category: "",
  difficulty: "",
  maxMinutes: "",
  maxCalories: "",
  vegetarian: "",
  tag: "",
  sort: "rating",
  order: "desc",
  page: 1,
  pageSize: 12,
};

/** Builds the canonical query string — also used as the cache key. */
export function buildQueryKey(params = {}) {
  const merged = { ...DEFAULT_QUERY, ...params };
  const search = new URLSearchParams();

  Object.keys(DEFAULT_QUERY)
    .sort()
    .forEach((key) => {
      const value = merged[key];
      if (value !== "" && value !== null && value !== undefined) {
        search.set(key, String(value));
      }
    });

  return search.toString();
}

const normalise = (value) => String(value ?? "").trim().toLowerCase();

function matches(recipe, query) {
  if (query.q) {
    const needle = normalise(query.q);
    const haystack = [
      recipe.title,
      recipe.cuisine,
      recipe.category,
      ...recipe.tags,
      ...recipe.ingredients.map((item) => item.name),
    ]
      .join(" ")
      .toLowerCase();

    if (!haystack.includes(needle)) return false;
  }

  if (query.cuisine && recipe.cuisine !== query.cuisine) return false;
  if (query.category && recipe.category !== query.category) return false;
  if (query.difficulty && recipe.difficulty !== query.difficulty) return false;
  if (query.tag && !recipe.tags.includes(query.tag)) return false;

  if (query.maxMinutes && recipe.minutes > Number(query.maxMinutes)) return false;
  if (query.maxCalories && recipe.calories > Number(query.maxCalories)) return false;

  if (query.vegetarian === "true" && !recipe.isVegetarian) return false;
  if (query.vegetarian === "false" && recipe.isVegetarian) return false;

  return true;
}

function compare(a, b, sort, order) {
  const direction = order === "asc" ? 1 : -1;

  if (sort === "title") return a.title.localeCompare(b.title) * direction;
  if (sort === "addedAt") return (Date.parse(a.addedAt) - Date.parse(b.addedAt)) * direction;

  const left = a[sort] ?? 0;
  const right = b[sort] ?? 0;

  if (left === right) return a.title.localeCompare(b.title);
  return (left - right) * direction;
}

/**
 * GET /recipes — paginated list.
 * @returns {Promise<{items: Recipe[], total: number, page: number, pageSize: number,
 *                    totalPages: number, appliedFilters: number, cached: boolean}>}
 */
export function listRecipes(params = {}, options = {}) {
  const query = { ...DEFAULT_QUERY, ...params };
  const key = `recipes?${buildQueryKey(query)}`;

  return request(() => {
    const { value, cached } = withCache(key, () => {
      const filtered = RECIPES.filter((recipe) => matches(recipe, query));
      const sorted = [...filtered].sort((a, b) => compare(a, b, query.sort, query.order));

      const pageSize = Number(query.pageSize) || DEFAULT_QUERY.pageSize;
      const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
      const page = Math.min(Math.max(1, Number(query.page) || 1), totalPages);
      const start = (page - 1) * pageSize;

      return {
        // The list endpoint returns a lighter projection than the details
        // endpoint — list and details are genuinely separate requests.
        items: sorted.slice(start, start + pageSize).map((recipe) => ({
          id: recipe.id,
          slug: recipe.slug,
          title: recipe.title,
          cuisine: recipe.cuisine,
          category: recipe.category,
          minutes: recipe.minutes,
          difficulty: recipe.difficulty,
          calories: recipe.calories,
          rating: recipe.rating,
          reviews: recipe.reviews,
          isVegetarian: recipe.isVegetarian,
          spiceLevel: recipe.spiceLevel,
          tags: recipe.tags,
          ingredientCount: recipe.ingredients.length,
        })),
        total: sorted.length,
        page,
        pageSize,
        totalPages,
      };
    });

    const appliedFilters = ["cuisine", "category", "difficulty", "tag", "maxMinutes", "maxCalories", "vegetarian"]
      .filter((name) => query[name] !== "" && query[name] !== undefined).length;

    return { ...value, appliedFilters, cached };
  }, options);
}

/**
 * GET /recipes/:id — full record. Throws 404 for an unknown or invalid id.
 * @returns {Promise<Recipe>}
 */
export function getRecipeById(id, options = {}) {
  return request(() => {
    const numeric = Number(id);

    if (!Number.isInteger(numeric) || numeric <= 0) {
      throw new ApiError(`"${id}" is not a valid recipe id`, 400, "bad_request");
    }

    const recipe = RECIPES.find((item) => item.id === numeric);

    if (!recipe) {
      throw new ApiError(`Recipe ${numeric} was not found`, 404, "not_found");
    }

    return structuredClone(recipe);
  }, options);
}

/** GET /recipes?id=1,2,3 — batch lookup used by plans and the dashboard. */
export function getRecipesByIds(ids = [], options = {}) {
  return request(() => {
    const wanted = new Set(ids.map(Number));
    return RECIPES.filter((recipe) => wanted.has(recipe.id)).map((recipe) => structuredClone(recipe));
  }, options);
}

/** GET /recipes/facets — filter options plus the ranges the sliders need. */
export function getFacets(options = {}) {
  return request(() => {
    const minutes = RECIPES.map((recipe) => recipe.minutes);
    const calories = RECIPES.map((recipe) => recipe.calories);

    return {
      cuisines: TAXONOMY.cuisines,
      categories: TAXONOMY.categories,
      difficulties: ["easy", "medium", "hard"],
      tags: [...new Set(RECIPES.flatMap((recipe) => recipe.tags))].sort(),
      minutesRange: [Math.min(...minutes), Math.max(...minutes)],
      caloriesRange: [Math.min(...calories), Math.max(...calories)],
      total: RECIPES.length,
    };
  }, options);
}

export const RECIPE_COUNT = RECIPES.length;
