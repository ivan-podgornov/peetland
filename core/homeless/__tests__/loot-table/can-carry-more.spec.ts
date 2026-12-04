import { ItemId, ItemCatalog } from '@peetland/inventory';
import { Inventory } from '@peetland/inventory';
import { createMockedRandom } from '@peetland/random/dev';
import { describe, expect, it } from 'vitest';

import { MAX_CARRIED_LOOT } from '../../src/constants';
import { LootTable } from '../../src/loot-table';

/** Создаёт таблицу находок по настоящему каталогу: для предела переноски случайные числа не нужны */
function createTable(): LootTable {
  return new LootTable({
    random: createMockedRandom(false),
    catalog: new ItemCatalog(),
  });
}

describe('LootTable', () => {
  describe('#canCarryMore', () => {
    it('Унесёт ещё, пока находок меньше MAX_CARRIED_LOOT', () => {
      const inventory = new Inventory({ [ItemId.Bottles]: MAX_CARRIED_LOOT - 1 });

      expect(createTable().canCarryMore(inventory)).toBe(true);
    });

    it('Больше не унесёт, когда находок MAX_CARRIED_LOOT', () => {
      const inventory = new Inventory({ [ItemId.Bottles]: MAX_CARRIED_LOOT });

      expect(createTable().canCarryMore(inventory)).toBe(false);
    });

    it('Бутылки, макулатура и книги считаются в переносимом лимите вместе', () => {
      const inventory = new Inventory({
        [ItemId.Bottles]: 10,
        [ItemId.WastePaper]: 10,
        [ItemId.UfoBook]: MAX_CARRIED_LOOT - 20,
      });

      expect(createTable().canCarryMore(inventory)).toBe(false);
    });

    it('Деньги переносимый лимит не занимают', () => {
      const inventory = new Inventory({ [ItemId.Money]: 1000 });

      expect(createTable().canCarryMore(inventory)).toBe(true);
    });
  });
});
