import { localizedTaxonomy } from './localized/site-copy';
import { roles, type RoleId } from './roles';

export function roleLabel(id: RoleId) {
  const { zh, en } = roles[id];
  return { zh, en, ...Object.fromEntries(Object.entries(localizedTaxonomy).map(([locale, taxonomy]) => [locale, taxonomy.roles[id]])) };
}
