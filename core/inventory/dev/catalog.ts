import { ItemCatalog } from '../src';
import type { Item } from '../src';

/** Базовая цена предмета по настоящему каталогу. У предмета, который нельзя купить, — 0 */
export function basePriceOf(item: Item): number {
  return new ItemCatalog().getDefinition(item).basePrice ?? 0;
}
