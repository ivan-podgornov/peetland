import { plan } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createMockedLootTable,
  createPlacesWithTrashBins,
} from '../../../dev';

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Розыгрыш', () => {
      it('Кладёт в план всё, что выдала таблица находок', () => {
        const addItem = vi.fn(() => createStubNpcTask('add-item'));
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory({ addItem }),
          createMockedLootTable({ finds: [Item.Bottles, Item.WastePaper, Item.UfoBook] })
        );

        plan(task, NpcStateBuilder.default());

        expect(addItem).toHaveBeenNthCalledWith(1, {
          item: Item.Bottles,
          count: 1,
        });
        expect(addItem).toHaveBeenNthCalledWith(2, {
          item: Item.WastePaper,
          count: 1,
        });
        expect(addItem).toHaveBeenNthCalledWith(3, {
          item: Item.UfoBook,
          count: 1,
        });
      });

      it('Первую находку разыгрывает с тем, что NPC несёт', () => {
        const lootTable = createMockedLootTable({ finds: [Item.Bottles] });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );
        const state = new NpcStateBuilder().withInventory({ [Item.Bottles]: 2 }).build();

        plan(task, state);

        expect(lootTable.carried[0]).toStrictEqual({ [Item.Bottles]: 2 });
      });

      it('Находки захода учитывают друг друга: следующую таблица разыгрывает с уже запланированной', () => {
        const lootTable = createMockedLootTable({ finds: [Item.WastePaper, Item.Bottles] });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );
        const state = new NpcStateBuilder().withInventory({ [Item.Bottles]: 2 }).build();

        plan(task, state);

        expect(lootTable.carried[1]).toStrictEqual({
          [Item.Bottles]: 2,
          [Item.WastePaper]: 1,
        });
      });

      it('Находки планируются на копии инвентаря: планирование не меняет состояние NPC', () => {
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          createMockedLootTable({ finds: [Item.WastePaper, Item.Bottles] })
        );
        const state = new NpcStateBuilder().withInventory({ [Item.Bottles]: 2 }).build();

        plan(task, state);

        expect(state.self.inventory.getAll()).toStrictEqual({ [Item.Bottles]: 2 });
      });
    });
  });
});
