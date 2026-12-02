import { Item, ItemCatalog } from '../src';
import type { IItemCatalog, ItemDefinition } from '../src';

/**
 * Создаёт каталог, в котором описания переданных предметов заменены. Описания остальных — из
 * настоящего каталога
 */
export function createMockedItemCatalog(
  definitions: Partial<Record<Item, ItemDefinition>>
): IItemCatalog {
  const real = new ItemCatalog();

  function definitionOf(item: Item): ItemDefinition {
    return definitions[item] ?? real.getDefinition(item);
  }

  return {
    getDefinition: (item) => definitionOf(item),
    getBasePrice: (item) => definitionOf(item).basePrice ?? 0,
    hasTag: (item, tag) => tag in definitionOf(item).properties,
    getItemsByTag: (tag) =>
      Object.values(Item).filter((item) => tag in definitionOf(item).properties),
  };
}
