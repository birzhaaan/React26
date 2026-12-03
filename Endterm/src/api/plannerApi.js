import { ApiError, request } from "./http";
import { getPlan, updatePlan, DAYS, SLOTS } from "./plansApi";
import { getRecipeById, getRecipesByIds } from "./recipesApi";

/**
 * RESOURCE 3 — Planner (the custom business feature).
 *
 * This is the operation that connects the primary entity (Recipes) to the
 * secondary entity (Meal Plans) and produces a result neither of them has on
 * its own:
 *
 *   1. `scheduleRecipe` books a recipe into a concrete day + meal slot of a
 *      plan, scaling its ingredient quantities to the plan's serving size and
 *      refusing to double-book a slot.
 *   2. `generateShoppingList` then reads every scheduled recipe, scales each
 *      ingredient, merges duplicates across recipes by name and unit, and
 *      returns one consolidated list grouped by aisle — so "Onion 2 pcs" in
 *      three recipes becomes a single "Onion — 6 pcs" line.
 *   3. `getPlanInsights` derives the nutrition and coverage statistics that
 *      the dashboard charts.
 *
 * Data model (PlanEntry):
 *   id           string
 *   recipeId     number
 *   recipeTitle  string
 *   cuisine      string
 *   category     string
 *   minutes      number
 *   calories     number   per serving
 *   day          number   0 (Monday) – 6 (Sunday)
 *   slot         string   "breakfast" | "lunch" | "dinner"
 *   servings     number
 *   addedAt      string   ISO timestamp
 *
 * Endpoints:
 *   POST   /users/:uid/plans/:id/entries
 *   DELETE /users/:uid/plans/:id/entries/:entryId
 *   PATCH  /users/:uid/plans/:id/entries/:entryId
 *   GET    /users/:uid/plans/:id/shopping-list
 */

const AISLES = {
  Produce: /^(Onion|Red onion|Garlic|Tomato|Potato|Carrot|Bell pepper|Lemon|Lime|Avocado|Banana|Apple|Mango|Zucchini|Eggplant|Cucumber|Radish|Spinach|Cabbage|Lettuce|Mushroom|Broccoli|Celery|Parsley|Coriander|Basil|Mint|Dill|Spring onion|Ginger|Pumpkin|Beetroot|Pineapple|Pomegranate|Green papaya|Sweet potato|Daikon|Corn|Pear|Dates|Cherries|Strawberry|Apricots|Bean sprouts|Green beans|Bamboo shoots|Sauerkraut|Kimchi|Olives|Pickles)$/,
  "Meat & Fish": /^(Beef|Lamb|Pork|Chicken|Bacon|Sausage|Salmon|Tuna|Shrimp|Cod|Clams|Mussels|Sea bass|Fish cake|Kazy)/,
  Dairy: /^(Milk|Cream|Butter|Cheddar|Mozzarella|Parmesan|Feta|Gruyere|Yogurt|Sour cream|Cottage cheese|Cream cheese|Mascarpone|Paneer|Sulguni cheese|Blue cheese|Egg|Ghee|Tofu)/,
  Bakery: /^(Bread|Baguette|Pita bread|Flatbread|Burger buns|Toast bread|Corn tortilla|Flour tortilla|Phyllo dough|Ladyfingers|Biscuits|Rice paper|Spring roll wrappers|Lasagna sheets|Croissant)/,
  Pantry: /.*/,
};

const aisleFor = (name) => {
  for (const [aisle, pattern] of Object.entries(AISLES)) {
    if (pattern.test(name)) return aisle;
  }
  return "Pantry";
};

const AISLE_ORDER = ["Produce", "Meat & Fish", "Dairy", "Bakery", "Pantry"];

const entryId = () => `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

/**
 * POST /users/:uid/plans/:id/entries
 * Books one recipe into one slot of a plan.
 */
export function scheduleRecipe(uid, planId, { recipeId, day, slot, servings }, options = {}) {
  return request(async () => {
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      throw new ApiError("Pick a day of the week.", 422, "validation_failed");
    }
    if (!SLOTS.includes(slot)) {
      throw new ApiError("Pick a meal slot.", 422, "validation_failed");
    }

    const [plan, recipe] = await Promise.all([
      getPlan(uid, planId, { delay: 0 }),
      getRecipeById(recipeId, { delay: 0 }),
    ]);

    const taken = plan.entries.find((entry) => entry.day === day && entry.slot === slot);
    if (taken) {
      throw new ApiError(
        `${DAYS[day]} ${slot} is already taken by "${taken.recipeTitle}". Remove it first or pick another slot.`,
        409,
        "slot_taken"
      );
    }

    const entry = {
      id: entryId(),
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      cuisine: recipe.cuisine,
      category: recipe.category,
      minutes: recipe.minutes,
      calories: recipe.calories,
      isVegetarian: recipe.isVegetarian,
      day,
      slot,
      servings: Number(servings) || plan.servings || 2,
      addedAt: new Date().toISOString(),
    };

    const updated = await updatePlan(uid, planId, { entries: [...plan.entries, entry] }, { delay: 0 });
    return { plan: updated, entry };
  }, options);
}

/** DELETE /users/:uid/plans/:id/entries/:entryId */
export function unscheduleRecipe(uid, planId, id, options = {}) {
  return request(async () => {
    const plan = await getPlan(uid, planId, { delay: 0 });
    const exists = plan.entries.some((entry) => entry.id === id);

    if (!exists) throw new ApiError("That meal is no longer in the plan.", 404, "not_found");

    const updated = await updatePlan(
      uid,
      planId,
      { entries: plan.entries.filter((entry) => entry.id !== id) },
      { delay: 0 }
    );

    return updated;
  }, options);
}

/** PATCH /users/:uid/plans/:id/entries/:entryId — change servings or move slot. */
export function rescheduleEntry(uid, planId, id, patch, options = {}) {
  return request(async () => {
    const plan = await getPlan(uid, planId, { delay: 0 });
    const current = plan.entries.find((entry) => entry.id === id);

    if (!current) throw new ApiError("That meal is no longer in the plan.", 404, "not_found");

    const next = { ...current, ...patch };

    if (typeof patch.servings !== "undefined") {
      const servings = Number(patch.servings);
      if (!Number.isFinite(servings) || servings < 1 || servings > 12) {
        throw new ApiError("Servings must be between 1 and 12.", 422, "validation_failed");
      }
      next.servings = servings;
    }

    const clash = plan.entries.find(
      (entry) => entry.id !== id && entry.day === next.day && entry.slot === next.slot
    );
    if (clash) {
      throw new ApiError(`${DAYS[next.day]} ${next.slot} is already taken.`, 409, "slot_taken");
    }

    return updatePlan(
      uid,
      planId,
      { entries: plan.entries.map((entry) => (entry.id === id ? next : entry)) },
      { delay: 0 }
    );
  }, options);
}

/**
 * GET /users/:uid/plans/:id/shopping-list
 *
 * Reads every scheduled recipe, scales each ingredient by
 * (entry servings / recipe servings), merges identical name+unit pairs across
 * recipes, and groups the result by supermarket aisle.
 */
export function generateShoppingList(plan, options = {}) {
  return request(async () => {
    if (!plan?.entries?.length) {
      return { aisles: [], lines: 0, recipes: 0, totalItems: 0 };
    }

    const ids = [...new Set(plan.entries.map((entry) => entry.recipeId))];
    const recipes = await getRecipesByIds(ids, { delay: 0 });
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));

    /** key = "name|unit" so grams and pieces of the same item never merge. */
    const merged = new Map();

    plan.entries.forEach((entry) => {
      const recipe = byId.get(entry.recipeId);
      if (!recipe) return;

      const factor = entry.servings / (recipe.servings || 1);

      recipe.ingredients.forEach((ingredient) => {
        const key = `${ingredient.name}|${ingredient.unit}`;
        const scaled = ingredient.amount * factor;
        const existing = merged.get(key);

        if (existing) {
          existing.amount += scaled;
          existing.usedIn.add(recipe.title);
        } else {
          merged.set(key, {
            name: ingredient.name,
            unit: ingredient.unit,
            amount: scaled,
            aisle: aisleFor(ingredient.name),
            usedIn: new Set([recipe.title]),
          });
        }
      });
    });

    const lines = [...merged.values()]
      .map((item) => ({
        name: item.name,
        unit: item.unit,
        amount: item.unit === "pcs" ? Math.ceil(item.amount) : Math.round(item.amount),
        aisle: item.aisle,
        usedIn: [...item.usedIn],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const aisles = AISLE_ORDER.map((aisle) => ({
      aisle,
      items: lines.filter((line) => line.aisle === aisle),
    })).filter((group) => group.items.length > 0);

    return {
      aisles,
      lines: lines.length,
      recipes: ids.length,
      totalItems: plan.entries.length,
    };
  }, options);
}

/** Derived statistics for one plan — used by the plan page and the dashboard. */
export function getPlanInsights(plan) {
  const entries = plan?.entries ?? [];
  const slots = DAYS.length * SLOTS.length;

  const byDay = DAYS.map((name, day) => {
    const dayEntries = entries.filter((entry) => entry.day === day);
    return {
      day: name,
      short: name.slice(0, 3),
      meals: dayEntries.length,
      calories: dayEntries.reduce((sum, entry) => sum + entry.calories * entry.servings, 0),
      minutes: dayEntries.reduce((sum, entry) => sum + entry.minutes, 0),
    };
  });

  const cuisineCount = entries.reduce((acc, entry) => {
    acc[entry.cuisine] = (acc[entry.cuisine] ?? 0) + 1;
    return acc;
  }, {});

  const categoryCount = entries.reduce((acc, entry) => {
    acc[entry.category] = (acc[entry.category] ?? 0) + 1;
    return acc;
  }, {});

  const plannedDays = byDay.filter((day) => day.meals > 0).length;
  const totalMinutes = entries.reduce((sum, entry) => sum + entry.minutes, 0);
  const totalCalories = entries.reduce((sum, entry) => sum + entry.calories * entry.servings, 0);

  return {
    totalMeals: entries.length,
    coverage: Math.round((entries.length / slots) * 100),
    plannedDays,
    totalMinutes,
    avgMinutes: entries.length ? Math.round(totalMinutes / entries.length) : 0,
    totalCalories,
    avgCaloriesPerDay: plannedDays ? Math.round(totalCalories / plannedDays) : 0,
    vegetarianShare: entries.length
      ? Math.round((entries.filter((entry) => entry.isVegetarian).length / entries.length) * 100)
      : 0,
    byDay,
    byCuisine: Object.entries(cuisineCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byCategory: Object.entries(categoryCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  };
}

export { DAYS, SLOTS };
