import { describe, expect, it } from 'vitest';

import { Item, ItemCatalog, ItemTag } from '../src';

describe('ItemCatalog', () => {
  describe('#getDefinition', () => {
    it('Возвращает описание предмета: название, базовую цену и теги', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(Item.RomashkaLoaf);

      expect(definition).toStrictEqual({
        name: 'Батон «Ромашка»',
        basePrice: 80,
        properties: { [ItemTag.Satiety]: 60 },
      });
    });

    it('У предмета, который нельзя купить, в описании нет базовой цены', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(Item.Money);

      expect(definition).toStrictEqual({
        name: 'Деньги',
        properties: {},
      });
    });

    it('У книги теги макулатуры и книги, а базовой цены нет', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(Item.UfoBook);

      expect(definition).toStrictEqual({
        name: 'Книга про НЛО',
        properties: {
          [ItemTag.Recyclable]: true,
          [ItemTag.Book]: true,
        },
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

    it('Возвращает всю макулатуру, включая книги', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Recyclable);

      expect(items).toStrictEqual([
        Item.Bottles,
        Item.WastePaper,
        Item.UfoBook,
        Item.SpaceBook,
        Item.PhysicsBook,
      ]);
    });

    it('Возвращает все книги', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Book);

      expect(items).toStrictEqual([Item.UfoBook, Item.SpaceBook, Item.PhysicsBook]);
    });
  });
});
