import { describe, expect, it, vi } from 'vitest';

import { Item, ItemCatalog, ItemTag } from '../src';

describe('ItemCatalog', () => {
  describe('#constructor', () => {
    it('Если валидатор выбрасывает ошибку, конструктор выбрасывает ту же ошибку', () => {
      const error = new Error('Ошибка в описании предмета');
      const validator = {
        validate: vi.fn().mockThrow(error),
        validateCount: vi.fn(),
      };
      let thrown: unknown;
      try {
        new ItemCatalog({ validator });
      } catch (cause) {
        thrown = cause;
      }

      expect(thrown).toBe(error);
    });

    it('Создаёт каталог, если валидатор принимает описания предметов', () => {
      const validator = {
        validate: vi.fn(),
        validateCount: vi.fn(),
      };

      expect(new ItemCatalog({ validator })).toBeInstanceOf(ItemCatalog);
    });
  });

  describe('#getDefinition', () => {
    it('Возвращает описание предмета: название, базовую цену и теги', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(Item.RomashkaLoaf);

      expect(definition).toStrictEqual({
        disassembly: [],
        name: 'Батон «Ромашка»',
        basePrice: 80,
        properties: { [ItemTag.Satiety]: 60 },
      });
    });

    it('У предмета, который нельзя купить, в описании нет базовой цены', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(Item.Money);

      expect(definition).toStrictEqual({
        disassembly: [],
        name: 'Деньги',
        properties: {},
      });
    });
  });

  describe('#getBasePrice', () => {
    it('Возвращает базовую цену предмета', () => {
      const catalog = new ItemCatalog();

      const price = catalog.getBasePrice(Item.RomashkaLoaf);

      expect(price).toBe(80);
    });

    it('У предмета, который нельзя купить, возвращает 0', () => {
      const catalog = new ItemCatalog();

      const price = catalog.getBasePrice(Item.Money);

      expect(price).toBe(0);
    });
  });

  describe('#hasTag', () => {
    it('Если предмет входит в группу тега, возвращает true', () => {
      const catalog = new ItemCatalog();

      const has = catalog.hasTag(Item.Bottles, ItemTag.Recyclable);

      expect(has).toBe(true);
    });

    it('Если предмет не входит в группу тега, возвращает false', () => {
      const catalog = new ItemCatalog();

      const has = catalog.hasTag(Item.Booze, ItemTag.Recyclable);

      expect(has).toBe(false);
    });
  });

  describe('#getItemsByTag', () => {
    it('Если тег у нескольких предметов, возвращает все', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([Item.RomashkaLoaf, Item.SmilePizza]);
    });

    it('Если тег у одного предмета, возвращает только его', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Alcohol);

      expect(items).toStrictEqual([Item.Booze]);
    });
  });
});
