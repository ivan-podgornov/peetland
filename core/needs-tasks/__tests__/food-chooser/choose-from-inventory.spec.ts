import { Item, ItemCatalog, ItemTag } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it, vi } from 'vitest';

import { FoodChooser } from '../../src/food-chooser';

describe('FoodChooser', () => {
  describe('#chooseFromInventory', () => {
    it('Выбирает только из еды в инвентаре', () => {
      // Выгоднее была бы пицца, но её в инвентаре нет
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder()
        .withInventory({
          [Item.RomashkaLoaf]: 1,
          [Item.Money]: 1000,
        })
        .build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBe(Item.RomashkaLoaf);
    });

    it('Если еды в инвентаре нет, возвращает null', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder().withInventory({ [Item.Booze]: 1 }).build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBeNull();
    });

    it('Какая еда есть в инвентаре, спрашивает у инвентаря по тегу сытости', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder().withInventory({ [Item.RomashkaLoaf]: 1 }).build();
      const getItemsByTag = vi.spyOn(state.self.inventory, 'getItemsByTag');

      chooser.chooseFromInventory(state, 0);

      expect(getItemsByTag).toHaveBeenCalledExactlyOnceWith(ItemTag.Satiety);
    });
  });
});
