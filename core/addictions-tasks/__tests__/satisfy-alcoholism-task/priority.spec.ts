import { createStubTask, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { basePriceOf } from '@peetland/inventory/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { describe, expect, it } from 'vitest';

import { createSatisfyAlcoholismTask } from '../../dev';

describe('SatisfyAlcoholismTask', () => {
  describe('Порядок методов', () => {
    it('Если пойло есть и денег хватает на новое, пьёт то, что есть', () => {
      const task = createSatisfyAlcoholismTask({
        npcTaskFactory: createNpcTaskFactory({ drink: () => createStubTask('drink') }),
      });
      const state = new NpcStateBuilder()
        .withInventory({
          [Item.Booze]: 1,
          [Item.Money]: basePriceOf(Item.Booze),
        })
        .build();

      expect(planTree(planSteps(task, state) ?? [])).toStrictEqual(
        new PlanStructureBuilder()
          .compound('satisfy-alcoholism', 'go-and-drink', (method) =>
            method.primitive('go-to-coords').primitive('drink')
          )
          .build()
      );
    });
  });
});
