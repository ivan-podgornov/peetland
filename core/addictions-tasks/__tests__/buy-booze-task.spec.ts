import { createStubTask, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { Item, ItemCatalog } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import { basePriceOf } from '@peetland/inventory/dev';
import type { NpcContext, NpcState } from '@peetland/npc';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { TEST_SHOP } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { BuyBoozeTask } from '../src/buy-booze-task';

describe('BuyBoozeTask', () => {
  it('Планирует дойти до магазина, повернуться к прилавку и купить пойло', () => {
    const task = new BuyBoozeTask(
      { shop: TEST_SHOP },
      {
        npcTaskFactory: createNpcTaskFactory({ purchase: () => createStubTask('purchase') }),
        itemCatalog: new ItemCatalog(),
      }
    );

    expect(planTree(planSteps(task, NpcStateBuilder.default()) ?? [])).toStrictEqual(
      new PlanStructureBuilder()
        .compound('buy-booze', 'go-to-shop', (buy) =>
          buy.primitive('go-to-coords').primitive('achieve-angle').primitive('purchase')
        )
        .build()
    );
  });

  it('Идёт к переданному магазину и поворачивается к прилавку', () => {
    const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));
    const achieveAngle = vi.fn(() => createStubNpcTask('achieve-angle'));

    new BuyBoozeTask(
      { shop: TEST_SHOP },
      {
        npcTaskFactory: createNpcTaskFactory({
          goToCoords,
          achieveAngle,
        }),
        itemCatalog: new ItemCatalog(),
      }
    );

    expect(goToCoords).toHaveBeenCalledExactlyOnceWith({
      coords: TEST_SHOP.position,
      completeRadius: 0.5,
    });
    expect(achieveAngle).toHaveBeenCalledExactlyOnceWith({
      angle: TEST_SHOP.angle,
      tolerance: 15,
    });
  });

  it('Покупает одну бутылку пойла по его базовой цене', () => {
    const purchase = vi.fn(() => createStubTask<NpcState, NpcContext>('purchase'));

    new BuyBoozeTask(
      { shop: TEST_SHOP },
      {
        npcTaskFactory: createNpcTaskFactory({ purchase }),
        itemCatalog: new ItemCatalog(),
      }
    );

    expect(purchase).toHaveBeenCalledExactlyOnceWith({
      item: Item.Booze,
      count: 1,
      price: basePriceOf(Item.Booze),
    });
  });

  it('Если у пойла нет базовой цены, бросает ошибку', () => {
    const itemCatalog: IItemCatalog = {
      getDefinition: () => ({
        name: 'Пойло',
        properties: {},
      }),
      getBasePrice: () => 0,
      hasTag: () => false,
      getItemsByTag: () => [],
    };
    function create() {
      return new BuyBoozeTask(
        { shop: TEST_SHOP },
        {
          npcTaskFactory: createNpcTaskFactory(),
          itemCatalog,
        }
      );
    }

    expect(create).toThrowError('У предмета booze нет базовой цены');
  });
});
