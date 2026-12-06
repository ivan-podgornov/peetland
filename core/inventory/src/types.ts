import type { IItemCatalog, IItemDefinitionValidator } from './catalog';
import type { Item } from './item';
import type { ItemTag } from './item-tag';

/** Количество каждого предмета. Предметов, которых нет в инвентаре, в объекте нет */
export type InventoryCounts = Partial<Record<Item, number>>;

/** Зависимости инвентаря */
export type InventoryDeps = {
  validator?: IItemDefinitionValidator;
  itemCatalog?: IItemCatalog;
};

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
  clone(): IInventory;
}

/** Инвентарь, содержимое которого можно менять */
export interface IInventory extends IReadonlyInventory {
  set(item: Item, count: number): void;
  add(item: Item, count: number): void;
  remove(item: Item, count: number): boolean;
  disassemble(item: Item): void;
}
