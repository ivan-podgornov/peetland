import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import { createMockedItemCatalog } from '@peetland/inventory/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it } from 'vitest';

import { FoodChooser } from '../../src/food-chooser';

describe('FoodChooser', () => {
  describe('#chooseToBuy', () => {
    it('Выбирает только из еды, на которую хватает денег', () => {
      // Выгоднее была бы пицца, но на неё не хватает
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: catalog.getBasePrice(Item.SmilePizza) - 1 })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });

    it('Если денег хватает впритык, еду можно купить', () => {
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: catalog.getBasePrice(Item.RomashkaLoaf) })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });

    it('Если денег не хватает ни на какую еду, возвращает null', () => {
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: catalog.getBasePrice(Item.RomashkaLoaf) - 1 })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBeNull();
    });

    it('Еду без базовой цены может купить и без денег', () => {
      // Выгоднее была бы пицца, но у неё нет цены — она бесплатна
      const catalog = createMockedItemCatalog({
        [Item.SmilePizza]: {
          disassembly: [],
          name: 'Пицца «Смайл»',
          properties: {
            [ItemTag.Satiety]: 100,
          },
        },
      });
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder().withInventory({ [Item.Money]: 0 }).build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.SmilePizza);
    });
  });
});
