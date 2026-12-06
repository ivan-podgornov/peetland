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

  it('Выбрасывает ошибку при попытке разобрать несуществующий предмет', () => {
    const inventory = new Inventory();

    expect(() => inventory.disassemble(Item.SpaceBook)).toThrow(
      new Error('Для разбора нужен целый экземпляр space-book')
    );
  });

  it('Выбрасывает ошибку при попытке разобрать предмет с пустым рецептом', () => {
    const inventory = new Inventory({ [Item.Booze]: 1 });

    expect(() => inventory.disassemble(Item.Booze)).toThrow(
      new Error('У предмета booze нет рецепта разбора')
    );
  });

  it('Сохраняет предмет при попытке разобрать его по пустому рецепту', () => {
    const inventory = new Inventory({ [Item.Booze]: 1 });

    try {
      inventory.disassemble(Item.Booze);
    } catch {
      // Ошибка проверяется отдельно.
    }

    expect(inventory.getAll()).toStrictEqual({ [Item.Booze]: 1 });
  });
});
