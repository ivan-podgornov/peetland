import { ItemId, ItemCatalog } from '@peetland/inventory';
import { ActivityType, Need } from '@peetland/needs';
import { createMockedNeeds } from '@peetland/needs/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it } from 'vitest';

import { FoodChooser } from '../../src/food-chooser';

describe('FoodChooser', () => {
  describe('Выбор оптимальной еды', () => {
    it('Выбирает еду, у которой соотношение питательности и цены лучше', () => {
      // Пицца: 100 сытости за $120 ≈ 0.83 за доллар, «Ромашка»: 60 за $80 = 0.75
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.SmilePizza]: 1,
        })
        .build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBe(ItemId.SmilePizza);
    });

    it('Питательность считает с учётом того, что сытость не вырастет выше максимума', () => {
      // При сытости 25 в NPC влезет только 75: пицца даёт 75 за $120 ≈ 0.63 за доллар, а
      // «Ромашка» — 60 за $80 = 0.75
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.SmilePizza]: 1,
        })
        .build();

      const food = chooser.chooseFromInventory(state, 25);

      expect(food).toBe(ItemId.RomashkaLoaf);
    });

    it('Питательность считает от переданной сытости, а не от текущей', () => {
      // Сейчас сытость 0, и выгоднее пицца, но съест NPC еду при сытости 25, и выгоднее «Ромашка»
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.SmilePizza]: 1,
        })
        .withNeeds((needs) => needs.withValue(Need.Satiety, 0).build())
        .build();

      const food = chooser.chooseFromInventory(state, 25);

      expect(food).toBe(ItemId.RomashkaLoaf);
    });

    it('Если соотношение питательности и цены одинаковое, выбирает еду питательнее', () => {
      // Обе дают 0.75 сытости за доллар, но пицца восполнит 90, а «Ромашка» — 60
      const catalog = new ItemCatalog();
      const needs = createMockedNeeds();
      const gains: Partial<Record<ItemId, number>> = {
        [ItemId.RomashkaLoaf]: 0.75 * catalog.getBasePrice(ItemId.RomashkaLoaf),
        [ItemId.SmilePizza]: 0.75 * catalog.getBasePrice(ItemId.SmilePizza),
      };
      needs.getGain.mockImplementation((_need, activity) => gains[activity.details.food] ?? 0);
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.SmilePizza]: 1,
        })
        .withNeeds(() => needs)
        .build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBe(ItemId.SmilePizza);
    });

    it('Сколько сытости восполнит еда, спрашивает у потребностей', () => {
      const needs = createMockedNeeds();
      const catalog = new ItemCatalog();
      const chooser = new FoodChooser({ itemCatalog: catalog });
      const state = new NpcStateBuilder()
        .withInventory({
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.SmilePizza]: 1,
        })
        .withNeeds(() => needs)
        .build();

      chooser.chooseFromInventory(state, 0);

      expect(needs.getGain).toHaveBeenCalledWith(Need.Satiety, {
        type: ActivityType.Eat,
        details: { food: ItemId.RomashkaLoaf },
      });
    });
  });
});
