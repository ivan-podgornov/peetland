import { ItemId, ItemCatalog, ItemTag } from '@peetland/inventory';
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
          [ItemId.RomashkaLoaf]: 1,
          [ItemId.Money]: 1000,
        })
        .build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBe(ItemId.RomashkaLoaf);
    });

    it('Если еды в инвентаре нет, возвращает null', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder().withInventory({ [ItemId.Booze]: 1 }).build();

      const food = chooser.chooseFromInventory(state, 0);

      expect(food).toBeNull();
    });

    it('Получает еду в инвентаре, используя inventory.getItemsByTag', () => {
      const chooser = new FoodChooser({ itemCatalog: new ItemCatalog() });
      const state = new NpcStateBuilder().withInventory({ [ItemId.RomashkaLoaf]: 1 }).build();
      const getItemsByTag = vi.spyOn(state.self.inventory, 'getItemsByTag');

      chooser.chooseFromInventory(state, 0);

      expect(getItemsByTag).toHaveBeenCalledExactlyOnceWith(ItemTag.Satiety);
    });
  });
});
