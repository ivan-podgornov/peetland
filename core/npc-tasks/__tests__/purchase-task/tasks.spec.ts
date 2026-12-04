import { applyPlanEffects, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { ItemId } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it, vi } from 'vitest';

import { createNpcTaskFactory, createPurchaseTask } from '../../dev';

describe('PurchaseTask', () => {
  describe('Метод pay', () => {
    describe('Задачи', () => {
      it('Планирует заплатить, отнять деньги и добавить предмет одной транзакцией: если NPC заплатил, он не уйдёт без предмета', () => {
        const task = createPurchaseTask({ price: 100 });
        const state = new NpcStateBuilder().withInventory({ [ItemId.Money]: 100 }).build();

        expect(planTree(planSteps(task, state) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .transaction('purchase', 'pay', (pay) =>
              pay.primitive('play-animation').primitive('remove-item').primitive('add-item')
            )
            .build()
        );
      });

      it('Платит с анимацией оплаты', () => {
        const playAnimation = vi.fn();

        createPurchaseTask({}, createNpcTaskFactory({ playAnimation }));

        expect(playAnimation).toHaveBeenCalledExactlyOnceWith({ animation: 'pay' });
      });

      it('По плану отнимает цену и добавляет предмет', () => {
        const task = createPurchaseTask({
          item: ItemId.Booze,
          count: 2,
          price: 100,
        });
        const state = new NpcStateBuilder().withInventory({ [ItemId.Money]: 150 }).build();

        const after = applyPlanEffects(task, state);

        expect(after.self.inventory.getAll()).toStrictEqual({
          [ItemId.Money]: 50,
          [ItemId.Booze]: 2,
        });
      });
    });
  });
});
