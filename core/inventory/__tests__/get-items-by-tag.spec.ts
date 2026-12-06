import { describe, expect, it } from 'vitest';

import { createMockedItemCatalog } from '../dev';
import { Inventory, Item, ItemTag } from '../src';

describe('Inventory', () => {
  describe('#getItemsByTag', () => {
    it('Если предметов с тегом в инвентаре нет, возвращает пустой список', () => {
      const inventory = new Inventory({ [Item.Booze]: 1 });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([]);
    });

    it('Возвращает только предметы с тегом, которые есть в инвентаре', () => {
      const inventory = new Inventory({
        [Item.Money]: 10,
        [Item.RomashkaLoaf]: 1,
        [Item.Booze]: 2,
      });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([Item.RomashkaLoaf]);
    });

    it('Возвращает предметы в порядке каталога', () => {
      const inventory = new Inventory({
        [Item.SmilePizza]: 1,
        [Item.RomashkaLoaf]: 1,
      });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([Item.RomashkaLoaf, Item.SmilePizza]);
    });

    it('Копия из clone() возвращает предметы с тегом по каталогу оригинала, а не по умолчанию', () => {
      const catalog = createMockedItemCatalog({
        [Item.Money]: {
          disassembly: [],
          name: 'Деньги',
          properties: {
            [ItemTag.Recyclable]: true,
          },
        },
      });
      const inventory = new Inventory({ [Item.Money]: 1 }, { itemCatalog: catalog });

      const items = inventory.clone().getItemsByTag(ItemTag.Recyclable);

      expect(items).toStrictEqual([Item.Money]);
    });
  });
});
