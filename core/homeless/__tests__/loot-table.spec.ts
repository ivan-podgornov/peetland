import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import { createMockedItemCatalog } from '@peetland/inventory/dev';
import { describe, expect, it } from 'vitest';

import {
  BOOK_LOOT_WEIGHT,
  BOTTLE_LOOT_WEIGHT,
  MAX_BOTTLES,
  MAX_COPIES_PER_BOOK,
  MAX_WASTE_PAPER,
  WASTE_PAPER_LOOT_WEIGHT,
} from '../src/constants';
import { createLootTable } from '../src/loot-table';

/** Книги из настоящего каталога: по тегу книги их находит и таблица улова */
const BOOKS = new ItemCatalog().getItemsByTag(ItemTag.Book);

describe('createLootTable', () => {
  it('В таблице только бутылки, макулатура и книги из каталога', () => {
    const items = createLootTable(new ItemCatalog()).map(({ item }) => item);

    expect(items).toStrictEqual([Item.Bottles, Item.WastePaper, ...BOOKS]);
  });

  it('Бутылки попадаются с весом BOTTLE_LOOT_WEIGHT, и NPC унесёт их не больше MAX_BOTTLES', () => {
    expect(createLootTable(new ItemCatalog())).toContainEqual({
      item: Item.Bottles,
      weight: BOTTLE_LOOT_WEIGHT,
      maxCarried: MAX_BOTTLES,
    });
  });

  it('Макулатура попадается с весом WASTE_PAPER_LOOT_WEIGHT, и NPC унесёт её не больше MAX_WASTE_PAPER', () => {
    expect(createLootTable(new ItemCatalog())).toContainEqual({
      item: Item.WastePaper,
      weight: WASTE_PAPER_LOOT_WEIGHT,
      maxCarried: MAX_WASTE_PAPER,
    });
  });

  it('Книги берутся из каталога: предмет без тега книги в таблицу не попадает', () => {
    const catalog = createMockedItemCatalog({
      [Item.PhysicsBook]: {
        name: '«Физика для самых маленьких»',
        properties: {
          [ItemTag.Recyclable]: true,
        },
      },
    });

    const items = createLootTable(catalog).map(({ item }) => item);

    expect(items).not.toContain(Item.PhysicsBook);
    expect(items).toContain(Item.SpaceBook);
  });

  it('Вес книг делится между ними поровну: у всех книг вес одинаковый, а в сумме — BOOK_LOOT_WEIGHT', () => {
    const books = createLootTable(new ItemCatalog()).slice(2);

    expect(new Set(books.map(({ weight }) => weight)).size).toBe(1);
    expect(books.reduce((sum, { weight }) => sum + weight, 0)).toBeCloseTo(BOOK_LOOT_WEIGHT);
  });

  it('Каждой книги NPC унесёт не больше MAX_COPIES_PER_BOOK', () => {
    const books = createLootTable(new ItemCatalog()).slice(2);

    expect(books.map(({ maxCarried }) => maxCarried)).toStrictEqual(
      BOOKS.map(() => MAX_COPIES_PER_BOOK)
    );
  });
});
