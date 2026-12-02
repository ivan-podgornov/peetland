import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import { Inventory } from '@peetland/inventory';
import { createMockedItemCatalog } from '@peetland/inventory/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import {
  BOOK_LOOT_WEIGHT,
  BOTTLE_LOOT_WEIGHT,
  MAX_CARRIED_LOOT,
  WASTE_PAPER_LOOT_WEIGHT,
} from '../../src/constants';
import { LootTable } from '../../src/loot-table';

/** Книги из настоящего каталога: по тегу книги их находит и таблица улова */
const BOOKS = new ItemCatalog().getItemsByTag(ItemTag.Book);
/** Вес каждой книги: книги делят вес книг поровну */
const BOOK_WEIGHT = BOOK_LOOT_WEIGHT / BOOKS.length;

/** Записи таблицы улова в том виде, в каком их получает pickWeighted */
const LOOT_WEIGHTS = [
  {
    value: Item.Bottles,
    weight: BOTTLE_LOOT_WEIGHT,
  },
  {
    value: Item.WastePaper,
    weight: WASTE_PAPER_LOOT_WEIGHT,
  },
  ...BOOKS.map((item) => ({
    value: item,
    weight: BOOK_WEIGHT,
  })),
];

describe('LootTable', () => {
  describe('#rollNextFind', () => {
    it('Разыгрывает находку по всей таблице: каждый предмет — со своим весом', () => {
      const random = createMockedRandom(false);
      const table = new LootTable({
        random,
        catalog: new ItemCatalog(),
      });

      table.rollNextFind(new Inventory());

      expect(random.pickWeighted).toHaveBeenCalledExactlyOnceWith(LOOT_WEIGHTS);
    });

    it('Возвращает то, что выпало', () => {
      const random = createMockedRandom(false);
      random.pickWeighted.mockReturnValueOnce(Item.UfoBook);
      const table = new LootTable({
        random,
        catalog: new ItemCatalog(),
      });

      expect(table.rollNextFind(new Inventory())).toBe(Item.UfoBook);
    });

    it('Книги берутся из каталога: предмет без тега книги в розыгрыш не попадает', () => {
      const catalog = createMockedItemCatalog({
        [Item.PhysicsBook]: {
          name: '«Физика для самых маленьких»',
          properties: {
            [ItemTag.Recyclable]: true,
          },
        },
      });
      const random = createMockedRandom(false);
      const table = new LootTable({
        random,
        catalog,
      });

      table.rollNextFind(new Inventory());

      const entries = random.pickWeighted.mock.calls.at(0)?.[0] ?? [];
      const items = entries.map(({ value }) => value);

      expect(items).not.toContain(Item.PhysicsBook);
      expect(items).toContain(Item.SpaceBook);
    });

    it('Если уносить нечего, ничего не разыгрывает: возвращает null и не тратит случайные числа', () => {
      const random = createMockedRandom(false);
      const table = new LootTable({
        random,
        catalog: new ItemCatalog(),
      });

      const find = table.rollNextFind(new Inventory({ [Item.Bottles]: MAX_CARRIED_LOOT }));

      expect(find).toBeNull();
      expect(random.pickWeighted).not.toHaveBeenCalled();
    });
  });
});
