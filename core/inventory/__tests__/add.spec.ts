import { describe, expect, it } from 'vitest';

import { Inventory, ItemId } from '../src';

describe('Inventory', () => {
  describe('#add', () => {
    it('Если предмета нет, устанавливает указанное количество', () => {
      const inventory = new Inventory();

      inventory.add(ItemId.Bottles, 3);

      expect(inventory.get(ItemId.Bottles)).toBe(3);
    });

    it('Прибавляет указанное количество к текущему', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Bottles, 2);

      inventory.add(ItemId.Bottles, 3);

      expect(inventory.get(ItemId.Bottles)).toBe(5);
    });

    it('Если количество отрицательное, выбрасывает RangeError', () => {
      const inventory = new Inventory();

      expect(() => inventory.add(ItemId.Bottles, -1)).toThrow(RangeError);
    });

    it('Прибавляет дробное количество', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Bottles, 1);

      inventory.add(ItemId.Bottles, 0.5);

      expect(inventory.get(ItemId.Bottles)).toBe(1.5);
    });

    it('Если количество не число, выбрасывает RangeError', () => {
      const inventory = new Inventory();

      expect(() => inventory.add(ItemId.Bottles, NaN)).toThrow(RangeError);
    });
  });
});
