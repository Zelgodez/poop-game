// How rare a piece of clothing is.
import { STAGES } from './run-data.mjs';
import { SECRETS } from './run-lore.mjs';
import { MONSTERS } from './run-monsters.mjs';
import { collection } from './run-drops.mjs';
import { EVERY } from './run-crapendium.mjs';
const finals = new Set(STAGES.map(s => s.bosses.at(-1))), firsts = new Set(EVERY.map(d => collection(d.id)[0]?.id));
export const RARITY = [['common', 'Common'], ['uncommon', 'Uncommon'], ['rare', 'Rare'], ['epic', 'Epic'], ['legendary', 'Legendary'], ['mythic', 'Mythic']];
/** Rarity says where a thing comes from, and nothing else. */
export function rarityOf(o) {
  if (o.exec) return 5; if (o.cost) return o.cost <= 120 ? 0 : 1; if (o.rank) return o.need >= 4 ? 4 : 3; if (!o.boss) return 1; const beast = MONSTERS.some(m => m.id === o.boss), secret = SECRETS.some(s => s.id === o.boss);
  if (o.whole) return beast || secret || finals.has(o.boss) ? 5 : 4; if (beast) return 4; if (firsts.has(o.id) && (secret || finals.has(o.boss))) return 4; return secret || finals.has(o.boss) ? 3 : 2;
}
