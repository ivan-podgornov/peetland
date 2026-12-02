import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import { basePriceOf } from '@peetland/inventory/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it } from 'vitest';

import { FoodChooser } from '../../src/food-chooser';

describe('FoodChooser', () => {
  describe('#chooseToBuy', () => {
    it('Выбирает только из еды, на которую хватает денег', () => {
      // Выгоднее была бы пицца, но на неё не хватает
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.SmilePizza) - 1 })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });

    it('Если денег хватает впритык, еду можно купить', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.RomashkaLoaf) })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });

    it('Если денег не хватает ни на какую еду, возвращает null', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.RomashkaLoaf) - 1 })
        .build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBeNull();
    });

    it('Еду без базовой цены не предлагает купить', () => {
      // Выгоднее была бы пицца, но у неё нет цены
      const realCatalog = new ItemCatalog();
      const itemCatalog: IItemCatalog = {
        getDefinition: (item) =>
          item === Item.SmilePizza
            ? {
                name: 'Пицца «Смайл»',
                properties: {
                  [ItemTag.Satiety]: 100,
                },
              }
            : realCatalog.getDefinition(item),
        getBasePrice: (item) => realCatalog.getBasePrice(item),
        hasTag: (item, tag) => realCatalog.hasTag(item, tag),
        getItemsByTag: (tag) => realCatalog.getItemsByTag(tag),
      };
      const chooser = new FoodChooser({ itemCatalog });
      const state = new NpcStateBuilder().withInventory({ [Item.Money]: 1000 }).build();

      const food = chooser.chooseToBuy(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });
  });
});
