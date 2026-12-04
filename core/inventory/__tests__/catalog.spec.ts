import { describe, expect, it } from 'vitest';

import { Item, ItemId, ItemCatalog, ItemTag } from '../src';

describe('ItemCatalog', () => {
  describe('#getDefinition', () => {
    it('Возвращает описание предмета: название, базовую цену и теги', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(ItemId.RomashkaLoaf);

      expect(definition).toStrictEqual({
        id: ItemId.RomashkaLoaf,
        type: Item.RomashkaLoaf,
        name: 'Батон «Ромашка»',
        basePrice: 80,
        properties: { [ItemTag.Satiety]: 60 },
      });
    });

    it.each([
      [ItemId.UfoBook, 'Воспоминания о будущем'],
      [ItemId.SpaceBook, 'Занимательная астрономия'],
      [ItemId.PhysicsBook, 'Физика для самых маленьких'],
    ] as const)('По ID %s возвращает книгу с названием её издания', (id, title) => {
      const definition = new ItemCatalog().getDefinition(id);

      expect(definition).toMatchObject({
        id,
        type: Item.Book,
        properties: { title },
      });
    });

    it('У предмета, который нельзя купить, в описании нет базовой цены', () => {
      const catalog = new ItemCatalog();

      const definition = catalog.getDefinition(ItemId.Money);

      expect(definition).toStrictEqual({
        id: ItemId.Money,
        type: Item.Money,
        name: 'Деньги',
        properties: {},
      });
    });
  });

  describe('#getBasePrice', () => {
    it('Возвращает базовую цену предмета', () => {
      const catalog = new ItemCatalog();

      const price = catalog.getBasePrice(ItemId.RomashkaLoaf);

      expect(price).toBe(80);
    });

    it('У предмета, который нельзя купить, возвращает 0', () => {
      const catalog = new ItemCatalog();

      const price = catalog.getBasePrice(ItemId.Money);

      expect(price).toBe(0);
    });
  });

  describe('#hasTag', () => {
    it('Если предмет входит в группу тега, возвращает true', () => {
      const catalog = new ItemCatalog();

      const has = catalog.hasTag(ItemId.Bottles, ItemTag.Recyclable);

      expect(has).toBe(true);
    });

    it('Если предмет не входит в группу тега, возвращает false', () => {
      const catalog = new ItemCatalog();

      const has = catalog.hasTag(ItemId.Booze, ItemTag.Recyclable);

      expect(has).toBe(false);
    });
  });

  describe('#getItemsByTag', () => {
    it('Если тег у нескольких предметов, возвращает все', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([ItemId.RomashkaLoaf, ItemId.SmilePizza]);
    });

    it('Если тег у одного предмета, возвращает только его', () => {
      const catalog = new ItemCatalog();

      const items = catalog.getItemsByTag(ItemTag.Alcohol);

      expect(items).toStrictEqual([ItemId.Booze]);
    });
  });
});
