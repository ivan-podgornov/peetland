import type { IItemCatalog } from './catalog';
import type { Item } from './item';

/** Количество каждого предмета. Предметов, которых нет в инвентаре, в объекте нет */
export type InventoryCounts = Partial<Record<Item, number>>;

/** Зависимости инвентаря */
export type InventoryDeps = {
  itemCatalog?: IItemCatalog;
};
