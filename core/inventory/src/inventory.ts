import { ItemCatalog } from './catalog';
import type { IItemCatalog } from './catalog';
import { Item } from './item';
import { ItemTag } from './item-tag';

import type { InventoryCounts, InventoryDeps } from './types';

/**
 * Хранит количество каждого предмета. Количество — конечное неотрицательное число, в том числе
 * дробное. Предметы с нулевым количеством не хранятся
 */
export class Inventory {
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
    if (recipe.length === 0) {
      throw new Error(`У предмета ${item} нет рецепта разбора`);
    }

    const current = this.get(item);
    if (current < 1) {
      throw new Error(`Для разбора нужен целый экземпляр ${item}`);
    }

    for (const result of recipe) {
      assertCount(result.count);
      // Один предмет может встретиться в рецепте несколько раз.
      const initial = result.item === item ? current - 1 : this.get(result.item);
      const total = recipe.reduce(
        (count, output) => (output.item === result.item ? count + output.count : count),
        initial
      );
      assertCount(total);
    }

    this.write(item, current - 1);
    for (const result of recipe) {
      this.write(result.item, this.get(result.item) + result.count);
    }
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
