import { planSteps } from '@peetland/htn/dev';
import { ItemId, ItemCatalog, ItemTag } from '@peetland/inventory';
import { Need } from '@peetland/needs';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createPlacesWithShopAndMealSpot } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { createNeedsTaskFactoryDeps } from '../../dev';
import { NeedsTaskFactory } from '../../src';

describe('NeedsTaskFactory', () => {
  describe('Зависимости FoodChooser', () => {
    it('FoodChooser по умолчанию получает каталог предметов из зависимостей', () => {
      const itemCatalog = new ItemCatalog();
      vi.spyOn(itemCatalog, 'getItemsByTag');
      const factory = new NeedsTaskFactory(
        createNeedsTaskFactoryDeps({
          itemCatalog,
          places: createPlacesWithShopAndMealSpot(),
        })
      );
      const state = new NpcStateBuilder()
        .withInventory({ [ItemId.Money]: 1000 })
        .withNeeds((needs) => needs.withValue(Need.Satiety, 0).build())
        .build();

      planSteps(factory.satisfyHunger(), state);

      expect(itemCatalog.getItemsByTag).toHaveBeenCalledWith(ItemTag.Satiety);
    });
  });
});
