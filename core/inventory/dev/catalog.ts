import { ItemId, ItemCatalog } from '../src';
import type { IItemCatalog, ItemDefinition } from '../src';

/**
 * Создаёт каталог, в котором описания переданных предметов заменены. Описания остальных — из
 * настоящего каталога
 */
export function createMockedItemCatalog(
  definitions: Partial<Record<ItemId, Omit<ItemDefinition, 'id'>>>
): IItemCatalog {
  const real = new ItemCatalog();

  function definitionOf(id: ItemId): ItemDefinition {
    const definition = definitions[id];
    return definition
      ? {
          id,
          ...definition,
        }
      : real.getDefinition(id);
  }

  return {
    getDefinition: (item) => definitionOf(item),
    getBasePrice: (item) => definitionOf(item).basePrice ?? 0,
    hasTag: (item, tag) => tag in definitionOf(item).properties,
    getItemsByTag: (tag) =>
      Object.values(ItemId).filter((item) => tag in definitionOf(item).properties),
  };
}
