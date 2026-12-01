import { createStubTask, planSteps } from '@peetland/htn/dev';
import { Item, ItemCatalog } from '@peetland/inventory';
import { basePriceOf } from '@peetland/inventory/dev';
import type { NpcContext, NpcState } from '@peetland/npc';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { createMockedPlaces, createPlacesWithShopAndMealSpot } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { createAddictionsTaskFactoryDeps } from '../../dev';
import { AddictionsTaskFactory } from '../../src';

describe('AddictionsTaskFactory', () => {
  describe('Зависимости SatisfyAlcoholismTask', () => {
    it('Задача получает фабрику задач NPC из зависимостей', () => {
      const drink = vi.fn(() => createStubTask<NpcState, NpcContext>('drink'));
      const factory = new AddictionsTaskFactory(
        createAddictionsTaskFactoryDeps({
          places: createPlacesWithShopAndMealSpot(),
          npcTaskFactory: createNpcTaskFactory({ drink }),
        })
      );
      const state = new NpcStateBuilder().withInventory({ [Item.Booze]: 1 }).build();

      planSteps(factory.satisfyAlcoholism(), state);

      expect(drink).toHaveBeenCalledOnce();
    });

    it('Задача узнаёт цену пойла из каталога в зависимостях', () => {
      const itemCatalog = new ItemCatalog();
      vi.spyOn(itemCatalog, 'getDefinition');
      const factory = new AddictionsTaskFactory(createAddictionsTaskFactoryDeps({ itemCatalog }));
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.Booze) })
        .build();

      planSteps(factory.satisfyAlcoholism(), state);

      expect(itemCatalog.getDefinition).toHaveBeenCalledWith(Item.Booze);
    });

    it('Задача получает места из зависимостей', () => {
      const places = createMockedPlaces();
      const factory = new AddictionsTaskFactory(createAddictionsTaskFactoryDeps({ places }));
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.Booze) })
        .build();

      planSteps(factory.satisfyAlcoholism(), state);

      expect(places.ofType).toHaveBeenCalled();
    });

    it('Задача покупает пойло задачей BuyBoozeTask этой же фабрики', () => {
      const purchase = vi.fn(() => createStubTask<NpcState, NpcContext>('purchase'));
      const factory = new AddictionsTaskFactory(
        createAddictionsTaskFactoryDeps({
          places: createPlacesWithShopAndMealSpot(),
          npcTaskFactory: createNpcTaskFactory({
            purchase,
            drink: () => createStubTask('drink'),
          }),
        })
      );
      const state = new NpcStateBuilder()
        .withInventory({ [Item.Money]: basePriceOf(Item.Booze) })
        .build();

      planSteps(factory.satisfyAlcoholism(), state);

      expect(purchase).toHaveBeenCalledOnce();
    });
  });
});
