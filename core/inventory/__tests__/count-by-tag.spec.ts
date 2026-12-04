import { describe, expect, it } from 'vitest';

import { Inventory, ItemId, ItemTag } from '../src';

describe('Inventory', () => {
  describe('#countByTag', () => {
    it('Если предметов с тегом в инвентаре нет, возвращает 0', () => {
      const inventory = new Inventory({ [ItemId.Booze]: 2 });

      const count = inventory.countByTag(ItemTag.Satiety);

      expect(count).toBe(0);
    });

    it('Складывает количество всех предметов с тегом', () => {
      const inventory = new Inventory({
        [ItemId.RomashkaLoaf]: 2,
        [ItemId.SmilePizza]: 1,
        [ItemId.Booze]: 3,
      });

      const count = inventory.countByTag(ItemTag.Satiety);

      expect(count).toBe(3);
    });

    it('Предметы других тегов не считает', () => {
      const inventory = new Inventory({
        [ItemId.Bottles]: 5,
        [ItemId.Booze]: 2,
      });

      const count = inventory.countByTag(ItemTag.Alcohol);

      expect(count).toBe(2);
    });
  });
});
