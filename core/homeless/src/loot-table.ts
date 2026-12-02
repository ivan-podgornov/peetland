import { Item, ItemTag } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';

import {
  BOOK_LOOT_WEIGHT,
  BOTTLE_LOOT_WEIGHT,
  MAX_BOTTLES,
  MAX_COPIES_PER_BOOK,
  MAX_WASTE_PAPER,
  WASTE_PAPER_LOOT_WEIGHT,
} from './constants';

/** Что можно найти в мусорке: предмет, его вес в таблице шансов и сколько его NPC унесёт */
export type LootEntry = {
  item: Item;
  weight: number;
  maxCarried: number;
};

/**
 * Собирает таблицу улова мусорки: бутылки и макулатура — сами по себе, книги — все предметы с тегом
 * книги из каталога, и вес книг делится между ними поровну
 */
export function createLootTable(catalog: IItemCatalog): readonly LootEntry[] {
  const books = catalog.getItemsByTag(ItemTag.Book);

  return [
    {
      item: Item.Bottles,
      weight: BOTTLE_LOOT_WEIGHT,
      maxCarried: MAX_BOTTLES,
    },
    {
      item: Item.WastePaper,
      weight: WASTE_PAPER_LOOT_WEIGHT,
      maxCarried: MAX_WASTE_PAPER,
    },
    ...books.map((item) => ({
      item,
      weight: BOOK_LOOT_WEIGHT / books.length,
      maxCarried: MAX_COPIES_PER_BOOK,
    })),
  ];
}
