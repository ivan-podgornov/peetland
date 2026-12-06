import { describe, expect, it } from 'vitest';

import { createMockedItemCatalog } from '../dev';
import { Inventory, Item } from '../src';

describe('Inventory#disassemble', () => {
  it.each([Item.UfoBook, Item.SpaceBook, Item.PhysicsBook])(
    'Один экземпляр книги %s даёт одну единицу макулатуры',
    (book) => {
      const inventory = new Inventory({ [book]: 2 });

      inventory.disassemble(book);

      expect(inventory.getAll()).toStrictEqual({
        [book]: 1,
        [Item.WastePaper]: 1,
      });
    }
  );

  it('Добавляет все результаты рецепта к уже имеющимся предметам', () => {
    const itemCatalog = createMockedItemCatalog({
      [Item.UfoBook]: {
        name: 'Книга',
        properties: {},
        disassembly: [
          {
            item: Item.WastePaper,
            count: 3,
          },
          {
            item: Item.Bottles,
            count: 2,
          },
        ],
      },
    });
    const inventory = new Inventory(
      {
        [Item.UfoBook]: 1,
        [Item.Bottles]: 1,
      },
      { itemCatalog }
    );

    inventory.disassemble(Item.UfoBook);

    expect(inventory.getAll()).toStrictEqual({
      [Item.WastePaper]: 3,
      [Item.Bottles]: 3,
    });
  });

  it.each([0, 0.5])(
    'Без целого экземпляра разбор выбрасывает ошибку и сохраняет запас (%s)',
    (count) => {
      const inventory = new Inventory({
        [Item.SpaceBook]: count,
        [Item.WastePaper]: 2,
      });
      const before = inventory.getAll();

      expect(() => inventory.disassemble(Item.SpaceBook)).toThrow('целый экземпляр');
      expect(inventory.getAll()).toStrictEqual(before);
    }
  );

  it('Без рецепта разбор выбрасывает ошибку и сохраняет предмет', () => {
    const inventory = new Inventory({ [Item.Booze]: 1 });

    expect(() => inventory.disassemble(Item.Booze)).toThrow('нет рецепта');
    expect(inventory.get(Item.Booze)).toBe(1);
  });
});
