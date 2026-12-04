import { describe, expect, it } from 'vitest';

import { createMockedItemCatalog } from '../dev';
import { Inventory, Item, ItemId, ItemTag } from '../src';

describe('Inventory', () => {
  describe('#getItemsByTag', () => {
    it('Если предметов с тегом в инвентаре нет, возвращает пустой список', () => {
      const inventory = new Inventory({ [ItemId.Booze]: 1 });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([]);
    });

    it('Возвращает только предметы с тегом, которые есть в инвентаре', () => {
      const inventory = new Inventory({
        [ItemId.Money]: 10,
        [ItemId.RomashkaLoaf]: 1,
        [ItemId.Booze]: 2,
      });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([ItemId.RomashkaLoaf]);
    });

    it('Возвращает предметы в порядке каталога', () => {
      const inventory = new Inventory({
        [ItemId.SmilePizza]: 1,
        [ItemId.RomashkaLoaf]: 1,
      });

      const items = inventory.getItemsByTag(ItemTag.Satiety);

      expect(items).toStrictEqual([ItemId.RomashkaLoaf, ItemId.SmilePizza]);
    });

    it('Копия из clone() возвращает предметы с тегом по каталогу оригинала, а не по умолчанию', () => {
      const catalog = createMockedItemCatalog({
        [ItemId.Money]: {
          type: Item.Money,
          name: 'Деньги',
          properties: {
            [ItemTag.Recyclable]: true,
          },
        },
      });
      const inventory = new Inventory({ [ItemId.Money]: 1 }, { itemCatalog: catalog });

      const items = inventory.clone().getItemsByTag(ItemTag.Recyclable);

      expect(items).toStrictEqual([ItemId.Money]);
    });
  });
});
