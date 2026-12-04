import { Item, ItemId, ItemCatalog, ItemTag } from '@peetland/inventory';
import { Inventory } from '@peetland/inventory';
import { createMockedItemCatalog } from '@peetland/inventory/dev';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { LOOT_WEIGHTS, MAX_CARRIED_LOOT } from '../../src/constants';
import { LootTable } from '../../src/loot-table';

/** Книги из настоящего каталога: по тегу книги они попадают и в таблицу находок */
const BOOKS = new ItemCatalog().getItemsByTag(ItemTag.Book);
/** Вес каждой книги: книги делят вес книг поровну */
const BOOK_WEIGHT = LOOT_WEIGHTS.books / BOOKS.length;

/** Записи таблицы находок в том виде, в каком их получает pickWeighted */
const LOOT_ENTRIES = [
  {
    value: ItemId.Bottles,
    weight: LOOT_WEIGHTS.bottles,
  },
  {
    value: ItemId.WastePaper,
    weight: LOOT_WEIGHTS.wastePaper,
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

      expect(random.pickWeighted).toHaveBeenCalledExactlyOnceWith(LOOT_ENTRIES);
    });

    it('Возвращает то, что выпало', () => {
      const random = createMockedRandom(false);
      random.pickWeighted.mockReturnValueOnce(ItemId.UfoBook);
      const table = new LootTable({
        random,
        catalog: new ItemCatalog(),
      });

      expect(table.rollNextFind(new Inventory())).toBe(ItemId.UfoBook);
    });

    it('Книги берутся из каталога: предмет без тега книги в розыгрыш не попадает', () => {
      const catalog = createMockedItemCatalog({
        [ItemId.PhysicsBook]: {
          type: Item.Book,
          name: '«Физика для самых маленьких»',
          properties: {
            [ItemTag.Recyclable]: true,
          },
        },
      });
      const random = createMockedRandom(false);
      // Мок выбирает последнюю запись таблицы: книги стоят последними, и предмет без тега книги
      // выдал бы себя первым делом
      random.pickWeighted.mockImplementation((entries) => entries.at(-1)?.value);
      const table = new LootTable({
        random,
        catalog,
      });

      const find = table.rollNextFind(new Inventory());

      expect(find).toBe(ItemId.SpaceBook);
    });

    it('Если уносить нечего, ничего не разыгрывает: возвращает null и не тратит случайные числа', () => {
      const random = createMockedRandom(false);
      const table = new LootTable({
        random,
        catalog: new ItemCatalog(),
      });

      const find = table.rollNextFind(new Inventory({ [ItemId.Bottles]: MAX_CARRIED_LOOT }));

      expect(find).toBeNull();
      expect(random.pickWeighted).not.toHaveBeenCalled();
    });
  });
});
