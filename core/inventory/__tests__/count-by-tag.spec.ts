import { describe, expect, it } from 'vitest';

import { Inventory, Item, ItemTag } from '../src';

describe('Inventory', () => {
  describe('#countByTag', () => {
    it('Если предметов с тегом в инвентаре нет, возвращает 0', () => {
      const inventory = new Inventory({ [Item.Booze]: 2 });

      const count = inventory.countByTag(ItemTag.Satiety);

      expect(count).toBe(0);
    });

    it('Складывает количество всех предметов с тегом', () => {
      const inventory = new Inventory({
        [Item.RomashkaLoaf]: 2,
        [Item.SmilePizza]: 1,
        [Item.Booze]: 3,
      });

      const count = inventory.countByTag(ItemTag.Satiety);

      expect(count).toBe(3);
    });

    it('Предметы других тегов не считает', () => {
      const inventory = new Inventory({
        [Item.Bottles]: 5,
        [Item.Booze]: 2,
      });

      const count = inventory.countByTag(ItemTag.Alcohol);

      expect(count).toBe(2);
    });
  });
});
