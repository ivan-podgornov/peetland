import { describe, expect, it } from 'vitest';

import { Inventory, ItemId } from '../src';

describe('Inventory', () => {
  describe('#getAll', () => {
    it('Возвращает количество всех предметов в инвентаре', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Money, 5);
      inventory.set(ItemId.Bottles, 2);

      expect(inventory.getAll()).toStrictEqual({
        [ItemId.Money]: 5,
        [ItemId.Bottles]: 2,
      });
    });

    it('Не возвращает предметы, количество которых стало нулевым', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Money, 5);

      inventory.remove(ItemId.Money, 5);

      expect(inventory.getAll()).toStrictEqual({});
    });

    it('Изменение возвращённого объекта не меняет инвентарь', () => {
      const inventory = new Inventory();
      inventory.set(ItemId.Money, 5);

      const counts = inventory.getAll();
      counts[ItemId.Money] = 1;

      expect(inventory.get(ItemId.Money)).toBe(5);
    });
  });
});
