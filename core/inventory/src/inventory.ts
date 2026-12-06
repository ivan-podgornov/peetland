import { ItemCatalog } from './catalog';
import type { IItemCatalog } from './catalog';
import { Item } from './item';
import { ItemTag } from './item-tag';

/** Количество каждого предмета. Предметов, которых нет в инвентаре, в объекте нет */
export type InventoryCounts = Partial<Record<Item, number>>;

/** Зависимости инвентаря */
export type InventoryDeps = {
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
  clone(): Inventory;
}

/**
 * Хранит количество каждого предмета. Количество — конечное неотрицательное число, в том числе
 * дробное. Предметы с нулевым количеством не хранятся
 */
export class Inventory implements IReadonlyInventory {
  private readonly counts = new Map<Item, number>();
  private readonly itemCatalog: IItemCatalog;

  /**
   * @param counts - начальное количество предметов, например восстановленное из сохранения
   * @param deps - зависимости инвентаря
   */
  constructor(counts: InventoryCounts = {}, deps: InventoryDeps = {}) {
    const { itemCatalog = new ItemCatalog() } = deps;

    this.itemCatalog = itemCatalog;
    Object.values(Item).forEach((item) => {
      const count = counts[item];
      if (count !== undefined) {
        this.set(item, count);
      }
    });
  }

  /** Возвращает количество предмета или 0, если его нет */
  get(item: Item): number {
    return this.counts.get(item) ?? 0;
  }

  /** Возвращает количество всех предметов, которые есть в инвентаре */
  getAll(): InventoryCounts {
    const counts: InventoryCounts = {};
    this.counts.forEach((count, item) => {
      counts[item] = count;
    });
    return counts;
  }

  clone(): Inventory {
    return new Inventory(this.getAll(), { itemCatalog: this.itemCatalog });
  }

  /** Устанавливает количество предмета */
  set(item: Item, count: number): void {
    assertCount(count);
    this.write(item, count);
  }

  /** Возвращает, есть ли предмет в инвентаре */
  has(item: Item): boolean {
    return this.get(item) > 0;
  }

  /** Возвращает, сколько всего предметов с тегом лежит в инвентаре */
  countByTag(tag: ItemTag): number {
    return this.getItemsByTag(tag).reduce((total, item) => total + this.get(item), 0);
  }

  /** Возвращает предметы с тегом, которые есть в инвентаре */
  getItemsByTag(tag: ItemTag): Item[] {
    return this.itemCatalog.getItemsByTag(tag).filter((item) => this.has(item));
  }

  /** Добавляет указанное количество предмета */
  add(item: Item, count: number): void {
    assertCount(count);
    this.write(item, this.get(item) + count);
  }

  /**
   * Отнимает указанное количество предмета, если его хватает. Если не хватает, инвентарь не
   * меняется. Возвращает, удалось ли отнять
   */
  remove(item: Item, count: number): boolean {
    assertCount(count);
    const current = this.get(item);
    if (current < count) {
      return false;
    }

    this.write(item, current - count);
    return true;
  }

  /** Разбирает один целый экземпляр по рецепту из каталога */
  disassemble(item: Item): void {
    const recipe = this.itemCatalog.getDefinition(item).disassembly;
    if (!recipe) {
      throw new Error(`У предмета ${item} нет рецепта разбора`);
    }

    const current = this.get(item);
    if (current < 1) {
      throw new Error(`Для разбора нужен целый экземпляр ${item}`);
    }

    // Сначала проверяем всю операцию: ошибка в рецепте должна сохранить исходный инвентарь.
    const updated = new Map<Item, number>();
    updated.set(item, current - 1);
    for (const result of recipe) {
      assertCount(result.count);
      const total = (updated.get(result.item) ?? this.get(result.item)) + result.count;
      assertCount(total);
      updated.set(result.item, total);
    }
    updated.forEach((count, id) => this.write(id, count));
  }

  private write(item: Item, count: number): void {
    if (count === 0) {
      this.counts.delete(item);
    } else {
      this.counts.set(item, count);
    }
  }
}

function assertCount(count: number): void {
  if (!Number.isFinite(count) || count < 0) {
    throw new RangeError(
      `Количество должно быть конечным неотрицательным числом, получено ${count}`
    );
  }
}
