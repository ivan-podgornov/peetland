import { describe, expect, it } from 'vitest';

import { Inventory, ItemId } from '../src';

describe('Inventory', () => {
  describe('#constructor', () => {
    it('Если количество не передано, создаёт пустой инвентарь', () => {
      const inventory = new Inventory();

      expect(inventory.getAll()).toStrictEqual({});
    });

    it('Устанавливает переданное количество предметов', () => {
      const inventory = new Inventory({
        [ItemId.Money]: 5,
        [ItemId.Booze]: 0.5,
      });

      expect(inventory.getAll()).toStrictEqual({
        [ItemId.Money]: 5,
        [ItemId.Booze]: 0.5,
      });
    });

    it('Восстанавливает из старых сохранений количество каждого издания по строковому ID', () => {
      const saved = {
        'space-book': 2,
        'physics-book': 1,
        'ufo-book': 1,
      };

      const restored = new Inventory(saved);

      expect(restored.getAll()).toStrictEqual(saved);
    });

    it('Не добавляет предметы с нулевым количеством', () => {
      const inventory = new Inventory({ [ItemId.Money]: 0 });

      expect(inventory.getAll()).toStrictEqual({});
    });

    it('Если количество отрицательное, выбрасывает RangeError', () => {
      expect(() => new Inventory({ [ItemId.Money]: -1 })).toThrow(RangeError);
    });

    it('Изменение переданного объекта не меняет инвентарь', () => {
      const counts = { [ItemId.Money]: 5 };
      const inventory = new Inventory(counts);

      counts[ItemId.Money] = 1;

      expect(inventory.get(ItemId.Money)).toBe(5);
    });
  });
});
