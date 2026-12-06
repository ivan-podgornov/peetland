import { describe, expect, it } from 'vitest';

import { Item } from '../src';
import { ItemDefinitionValidator } from '../src/catalog/validator';

describe('ItemDefinitionValidator', () => {
  it('Отклоняет рецепт, возвращающий исходный предмет', () => {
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

    expect(() => new ItemDefinitionValidator().validate(Item.SpaceBook, definition)).toThrow(
      'исходный предмет'
    );
  });

  it('Отклоняет повтор одного результата даже с разными количествами', () => {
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

    expect(() => new ItemDefinitionValidator().validate(Item.SpaceBook, definition)).toThrow(
      'повторяется'
    );
  });

  it.each([-1, NaN, Infinity])('Отклоняет недопустимое количество результата (%s)', (count) => {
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

    expect(() => new ItemDefinitionValidator().validate(Item.SpaceBook, definition)).toThrow(
      RangeError
    );
  });
});
