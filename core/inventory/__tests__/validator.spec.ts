import { describe, expect, it } from 'vitest';

import { Item } from '../src';
import { ItemDefinitionValidator } from '../src/catalog/validator';

describe('ItemDefinitionValidator', () => {
  it('Выбрасывает ошибку, если в рецепте разбора предмета указан сам предмет', () => {
    const validator = new ItemDefinitionValidator();
    const definition = {
      name: 'Книга',
      properties: {},
      disassembly: [
        {
          item: Item.SpaceBook,
          count: 1,
        },
      ],
    };

    expect(() => validator.validate(Item.SpaceBook, definition)).toThrow(
      new Error('Рецепт разбора предмета space-book содержит исходный предмет')
    );
  });

  it('Выбрасывает ошибку, если в рецепте разбора предмета повторяется результат', () => {
    const validator = new ItemDefinitionValidator();
    const definition = {
      name: 'Книга',
      properties: {},
      disassembly: [
        {
          item: Item.WastePaper,
          count: 1,
        },
        {
          item: Item.WastePaper,
          count: 2,
        },
      ],
    };

    expect(() => validator.validate(Item.SpaceBook, definition)).toThrow(
      new Error('Предмет waste-paper повторяется в рецепте разбора предмета space-book')
    );
  });

  it.each([-1, NaN, Infinity])(
    'Выбрасывает ошибку, если в рецепте разбора предмета недопустимое количество результата (%s)',
    (count) => {
      const validator = new ItemDefinitionValidator();
      const definition = {
        name: 'Книга',
        properties: {},
        disassembly: [
          {
            item: Item.WastePaper,
            count,
          },
        ],
      };

      expect(() => validator.validate(Item.SpaceBook, definition)).toThrow(
        new RangeError(`Количество должно быть конечным неотрицательным числом, получено ${count}`)
      );
    }
  );
});
