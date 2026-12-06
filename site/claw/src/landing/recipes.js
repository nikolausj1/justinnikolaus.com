import {registerOriginals} from './originals.js';
import {registerArcade} from './arcade.js';
import {registerFavorites} from './favorites.js';

const recipes = new Map();
function register(id, recipe) {
  if (recipes.has(id)) throw new Error(`Duplicate landing recipe: ${id}`);
  recipes.set(id, Object.freeze(recipe));
}
registerOriginals(register);
registerArcade(register);
registerFavorites(register);

export function getLandingRecipe(id) {
  return recipes.get(id);
}
export const LANDING_RECIPE_IDS = Object.freeze([...recipes.keys()]);
