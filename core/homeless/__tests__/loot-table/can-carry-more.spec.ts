import { Item, ItemCatalog } from '@peetland/inventory';
import { Inventory } from '@peetland/inventory';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { MAX_CARRIED_LOOT } from '../../src/constants';
import { LootTable } from '../../src/loot-table';

/** Создаёт таблицу улова по настоящему каталогу: для предела переноски случайные числа не нужны */
function createTable(): LootTable {
  return new LootTable({
    random: createMockedRandom(false),
    catalog: new ItemCatalog(),
  });
}

describe('LootTable', () => {
  describe('#canCarryMore', () => {
    it('Унесёт ещё, пока предметов улова меньше MAX_CARRIED_LOOT', () => {
      const inventory = new Inventory({ [Item.Bottles]: MAX_CARRIED_LOOT - 1 });

      expect(createTable().canCarryMore(inventory)).toBe(true);
    });

    it('Больше не унесёт, когда предметов улова MAX_CARRIED_LOOT', () => {
      const inventory = new Inventory({ [Item.Bottles]: MAX_CARRIED_LOOT });

      expect(createTable().canCarryMore(inventory)).toBe(false);
    });

    it('Предметы улова делят места между собой: бутылки, макулатура и книги считаются вместе', () => {
      const inventory = new Inventory({
        [Item.Bottles]: 10,
        [Item.WastePaper]: 10,
        [Item.UfoBook]: MAX_CARRIED_LOOT - 20,
      });

      expect(createTable().canCarryMore(inventory)).toBe(false);
    });

    it('Не улов переносимый лимит не занимает: деньги мест не едят', () => {
      const inventory = new Inventory({ [Item.Money]: 1000 });

      expect(createTable().canCarryMore(inventory)).toBe(true);
    });
  });
});
