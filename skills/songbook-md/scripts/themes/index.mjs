// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import campfire from './campfire.mjs';
import realbook from './realbook.mjs';
import worship from './worship.mjs';
import zine from './zine.mjs';
import minimal from './minimal.mjs';

export const THEMES = Object.fromEntries([campfire, realbook, worship, zine, minimal].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'minimal';
