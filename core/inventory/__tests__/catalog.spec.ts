import { describe, expect, it } from 'vitest';

import { Item, ItemCatalog, ItemTag } from '../src';

describe('ItemCatalog', () => {
  describe('#getDefinition', () => {
    it.each(Object.values(Item))('Возвращает описание предмета (%s)', (item) => {
      const definition = new ItemCatalog().getDefinition(item);

      expect(definition.name.length).toBeGreaterThan(0);
      expect(definition.properties).toBeDefined();
    });
  });

  describe('#getPrice', () => {
    it('Возвращает цену покупки предмета', () => {
      expect(new ItemCatalog().getPrice(Item.RomashkaLoaf)).toBe(80);
    });

    it('У предмета, который нельзя купить, возвращает 0', () => {
      expect(new ItemCatalog().getPrice(Item.Money)).toBe(0);
    });
  });

  describe('#hasTag', () => {
    it('Возвращает true, если тег у предмета есть', () => {
      expect(new ItemCatalog().hasTag(Item.Bottles, ItemTag.Recyclable)).toBe(true);
    });

    it('Возвращает false, если тега у предмета нет', () => {
      expect(new ItemCatalog().hasTag(Item.Booze, ItemTag.Recyclable)).toBe(false);
    });
  });

  describe('#getItemsByTag', () => {
    it('Возвращает все предметы с тегом', () => {
      expect(new ItemCatalog().getItemsByTag(ItemTag.Satiety)).toEqual([
        Item.RomashkaLoaf,
        Item.SmilePizza,
      ]);
    });

    it('Возвращает один предмет, если тег только у него', () => {
      expect(new ItemCatalog().getItemsByTag(ItemTag.Alcohol)).toEqual([Item.Booze]);
    });
  });
});
