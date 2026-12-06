import type { Inventory } from './inventory';
import type { Item } from './item';
import type { ItemTag } from './item-tag';
import type { InventoryCounts } from './types';

/**
 * Инвентарь только на чтение. Так инвентарь лежит в состоянии NPC: планирование читает его, а
 * эффекты задач пишут в копию из clone()
 */
export interface IReadonlyInventory {
  /** Возвращает количество предмета или 0, если его нет */
  get(item: Item): number;
  /** Возвращает количество всех предметов, которые есть в инвентаре */
  getAll(): InventoryCounts;
  /** Возвращает, есть ли предмет в инвентаре */
  has(item: Item): boolean;
  /** Возвращает, сколько всего предметов с тегом лежит в инвентаре */
  countByTag(tag: ItemTag): number;
  /** Возвращает предметы с тегом, которые есть в инвентаре */
  getItemsByTag(tag: ItemTag): Item[];
  /** Возвращает копию инвентаря, в которую можно писать. Исходный инвентарь копия не меняет */
  clone(): Inventory;
}
