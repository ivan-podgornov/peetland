import { describe, expect, it } from 'vitest';

import { Inventory, ItemId } from '../src';

describe('Inventory', () => {
  describe('#get', () => {
    it('Если предмета нет, возвращает 0', () => {
      const inventory = new Inventory();

      expect(inventory.get(ItemId.Money)).toBe(0);
    });

    it('Возвращает установленное количество предмета', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Money, 5);

      expect(inventory.get(ItemId.Money)).toBe(5);
    });

    it('Возвращает количество только указанного предмета', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Bottles, 5);

      expect(inventory.get(ItemId.Booze)).toBe(0);
    });
  });
});
