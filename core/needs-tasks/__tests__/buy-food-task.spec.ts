import { createStubTask, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { Item, ItemCatalog } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import { basePriceOf } from '@peetland/inventory/dev';
import type { NpcContext, NpcState } from '@peetland/npc';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { TEST_SHOP } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { BuyFoodTask } from '../src/buy-food-task';

describe('BuyFoodTask', () => {
  it('Планирует дойти до магазина, повернуться к прилавку и купить еду', () => {
    const task = new BuyFoodTask(
      {
        food: Item.SmilePizza,
        shop: TEST_SHOP,
      },
      {
        npcTaskFactory: createNpcTaskFactory({ purchase: () => createStubTask('purchase') }),
        itemCatalog: new ItemCatalog(),
      }
    );

    expect(planTree(planSteps(task, NpcStateBuilder.default()) ?? [])).toStrictEqual(
      new PlanStructureBuilder()
        .compound('buy-food', 'go-to-shop', (buy) =>
          buy.primitive('go-to-coords').primitive('achieve-angle').primitive('purchase')
        )
        .build()
    );
  });

  it('Идёт к переданному магазину и поворачивается к прилавку', () => {
    const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));
    const achieveAngle = vi.fn(() => createStubNpcTask('achieve-angle'));

    new BuyFoodTask(
      {
        food: Item.SmilePizza,
        shop: TEST_SHOP,
      },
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

  it('Покупает одну штуку переданной еды по её базовой цене', () => {
    const purchase = vi.fn(() => createStubTask<NpcState, NpcContext>('purchase'));

    new BuyFoodTask(
      {
        food: Item.SmilePizza,
        shop: TEST_SHOP,
      },
      {
        npcTaskFactory: createNpcTaskFactory({ purchase }),
        itemCatalog: new ItemCatalog(),
      }
    );

    expect(purchase).toHaveBeenCalledExactlyOnceWith({
      item: Item.SmilePizza,
      count: 1,
      price: basePriceOf(Item.SmilePizza),
    });
  });

  it('Если у еды нет базовой цены, бросает ошибку', () => {
    const itemCatalog: IItemCatalog = {
      getDefinition: () => ({
        name: 'Пицца «Смайл»',
        properties: {},
      }),
      getBasePrice: () => 0,
      hasTag: () => false,
      getItemsByTag: () => [],
    };
    function create() {
      return new BuyFoodTask(
        {
          food: Item.SmilePizza,
          shop: TEST_SHOP,
        },
        {
          npcTaskFactory: createNpcTaskFactory(),
          itemCatalog,
        }
      );
    }

    expect(create).toThrowError('У предмета smile-pizza нет базовой цены');
  });
});
