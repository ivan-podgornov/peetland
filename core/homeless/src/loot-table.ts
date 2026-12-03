import { Item, ItemTag } from '@peetland/inventory';
import type { IItemCatalog, IReadonlyInventory } from '@peetland/inventory';
import type { IRandom } from '@peetland/random';

import { LOOT_WEIGHTS, MAX_CARRIED_LOOT } from './constants';

/** Что можно найти в мусорке: предмет и его вес в таблице шансов */
export type LootEntry = {
  item: Item;
  weight: number;
};

/** Зависимости таблицы добычи */
export type LootTableDeps = {
  /** Источник случайных чисел, которым таблица разыгрывает находки */
  random: IRandom;
  /** Каталог предметов, по которому таблица собирает книги */
  catalog: IItemCatalog;
};

/**
 * Разыгрывает добычу мусорки по таблице шансов: бутылки и макулатура — сами по себе, книги — все
 * предметы с тегом книги из каталога, и вес книг делится между ними поровну. Бомж уносит не больше
 * MAX_CARRIED_LOOT предметов добычи: если все они бутылки — так тому и быть
 */
export interface ILootTable {
  /** Унесёт ли NPC ещё хоть что-то из мусорки */
  canCarryMore(inventory: IReadonlyInventory): boolean;
  /**
   * Разыгрывает следующую находку с учётом того, что NPC уже несёт
   * @returns null, если больше ничего не унесёт
   */
  rollNextFind(inventory: IReadonlyInventory): Item | null;
}

/** Таблица добычи мусорки по каталогу предметов (см. ILootTable) */
export class LootTable implements ILootTable {
  private readonly random: IRandom;
  private readonly entries: readonly LootEntry[];

  constructor(deps: LootTableDeps) {
    const { random, catalog } = deps;
    const books = catalog.getItemsByTag(ItemTag.Book);

    this.random = random;
    this.entries = [
      {
        item: Item.Bottles,
        weight: LOOT_WEIGHTS.bottles,
      },
      {
        item: Item.WastePaper,
        weight: LOOT_WEIGHTS.wastePaper,
      },
      ...books.map((item) => ({
        item,
        weight: LOOT_WEIGHTS.books / books.length,
      })),
    ];
  }

  canCarryMore(inventory: IReadonlyInventory): boolean {
    return this.carriedLoot(inventory) < MAX_CARRIED_LOOT;
  }

  rollNextFind(inventory: IReadonlyInventory): Item | null {
    if (!this.canCarryMore(inventory)) {
      return null;
    }

    return this.random.pickWeighted(
      this.entries.map(({ item, weight }) => ({
        value: item,
        weight,
      }))
    );
  }

  /** Сколько предметов добычи NPC уже несёт */
  private carriedLoot(inventory: IReadonlyInventory): number {
    return this.entries.reduce((total, { item }) => total + inventory.get(item), 0);
  }
}
