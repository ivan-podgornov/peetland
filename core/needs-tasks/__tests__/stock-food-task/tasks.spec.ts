import { planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { ItemId } from '@peetland/inventory';
import { Needs } from '@peetland/needs';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { TEST_SHOP } from '@peetland/places/dev';
import { describe, expect, it } from 'vitest';

import {
  createMockedFoodChooser,
  createMockedNeedsTaskFactory,
  createStockFoodTask,
} from '../../dev';

describe('StockFoodTask', () => {
  describe('Метод buy-food', () => {
    describe('Задачи', () => {
      it('Планирует только купить еду, но не есть', () => {
        const task = createStockFoodTask({
          foodChooser: createMockedFoodChooser({ toBuy: ItemId.RomashkaLoaf }),
        });

        expect(planTree(planSteps(task, NpcStateBuilder.default()) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .compound('stock-food', 'buy-food', (stock) => stock.primitive('buy-food'))
            .build()
        );
      });

      it('Выбирает, что купить, на сытость, при которой съест еду', () => {
        const foodChooser = createMockedFoodChooser({ toBuy: ItemId.RomashkaLoaf });
        const task = createStockFoodTask({ foodChooser });
        const state = NpcStateBuilder.default();

        planSteps(task, state);

        expect(foodChooser.chooseToBuy).toHaveBeenCalledWith(state, Needs.URGENT_BELOW);
      });

      it('Покупает выбранную еду в ближайшем магазине', () => {
        const needsTaskFactory = createMockedNeedsTaskFactory();
        const task = createStockFoodTask({
          needsTaskFactory,
          foodChooser: createMockedFoodChooser({ toBuy: ItemId.RomashkaLoaf }),
        });

        planSteps(task, NpcStateBuilder.default());

        expect(needsTaskFactory.buyFood).toHaveBeenCalledExactlyOnceWith({
          food: ItemId.RomashkaLoaf,
          shop: TEST_SHOP,
        });
      });
    });
  });
});
