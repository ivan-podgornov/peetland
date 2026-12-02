import { Item, ItemTag } from '@peetland/inventory';
import type { IItemCatalog, IReadonlyInventory } from '@peetland/inventory';
import type { IRandom } from '@peetland/random';

import {
  BOOK_LOOT_WEIGHT,
  BOTTLE_LOOT_WEIGHT,
  MAX_CARRIED_LOOT,
  WASTE_PAPER_LOOT_WEIGHT,
} from './constants';

/** Что можно найти в мусорке: предмет и его вес в таблице шансов */
export type LootEntry = {
  item: Item;
  weight: number;
};

/** Зависимости таблицы улова */
export type LootTableDeps = {
  /** Источник случайных чисел, которым таблица разыгрывает находки */
  random: IRandom;
  /** Каталог предметов, по которому таблица собирает книги */
  catalog: IItemCatalog;
};

/**
 * Разыгрывает улов мусорки по таблице шансов: бутылки и макулатура — сами по себе, книги — все
 * предметы с тегом книги из каталога, и вес книг делится между ними поровну. Бомж уносит не больше
 * MAX_CARRIED_LOOT предметов улова: если все они бутылки — так тому и быть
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

/** Таблица улова мусорки по каталогу предметов (см. ILootTable) */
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
        weight: BOTTLE_LOOT_WEIGHT,
      },
      {
        item: Item.WastePaper,
        weight: WASTE_PAPER_LOOT_WEIGHT,
      },
      ...books.map((item) => ({
        item,
        weight: BOOK_LOOT_WEIGHT / books.length,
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

  /** Сколько предметов улова NPC уже несёт */
  private carriedLoot(inventory: IReadonlyInventory): number {
    return this.entries.reduce((total, { item }) => total + inventory.get(item), 0);
  }
}
