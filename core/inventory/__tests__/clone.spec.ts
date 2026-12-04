import { describe, expect, it } from 'vitest';

import { Inventory, ItemId, ItemTag } from '../src';

describe('Inventory', () => {
  describe('#clone', () => {
    it('Возвращает инвентарь с тем же количеством предметов', () => {
      const inventory = new Inventory({
        [ItemId.Money]: 5,
        [ItemId.Bottles]: 2,
      });

      expect(inventory.clone().getAll()).toStrictEqual({
        [ItemId.Money]: 5,
        [ItemId.Bottles]: 2,
      });
    });

    it('В копии книги считаются вместе по тегу и отдельно по изданиям', () => {
      const inventory = new Inventory();
      inventory.add(ItemId.SpaceBook, 2);
      inventory.add(ItemId.PhysicsBook, 1);

      const copy = inventory.clone();

      expect(copy.countByTag(ItemTag.Book)).toBe(3);
      expect(copy.getAll()).toStrictEqual({
        'space-book': 2,
        'physics-book': 1,
      });
    });

    it('Возвращает новый экземпляр Inventory', () => {
      const inventory = new Inventory();

      expect(inventory.clone()).not.toBe(inventory);
    });

    it('Изменение копии не меняет исходный инвентарь', () => {
      const inventory = new Inventory({ [ItemId.Money]: 5 });
      const copy = inventory.clone();

      copy.add(ItemId.Money, 10);

      expect(inventory.get(ItemId.Money)).toBe(5);
    });

    it('Изменение исходного инвентаря не меняет копию', () => {
      const inventory = new Inventory({ [ItemId.Money]: 5 });
      const copy = inventory.clone();

      inventory.add(ItemId.Money, 10);

      expect(copy.get(ItemId.Money)).toBe(5);
    });
  });
});
