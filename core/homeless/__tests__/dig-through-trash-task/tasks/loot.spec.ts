import { plan } from '@peetland/htn/dev';
import { ItemId } from '@peetland/inventory';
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
          createMockedLootTable({ finds: [ItemId.Bottles, ItemId.WastePaper, ItemId.UfoBook] })
        );

        plan(task, NpcStateBuilder.default());

        expect(addItem).toHaveBeenNthCalledWith(1, {
          item: ItemId.Bottles,
          count: 1,
        });
        expect(addItem).toHaveBeenNthCalledWith(2, {
          item: ItemId.WastePaper,
          count: 1,
        });
        expect(addItem).toHaveBeenNthCalledWith(3, {
          item: ItemId.UfoBook,
          count: 1,
        });
      });

      it('Первую находку разыгрывает с тем, что NPC несёт', () => {
        const lootTable = createMockedLootTable({ finds: [ItemId.Bottles] });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );
        const state = new NpcStateBuilder().withInventory({ [ItemId.Bottles]: 2 }).build();

        plan(task, state);

        expect(lootTable.carried[0]).toStrictEqual({ [ItemId.Bottles]: 2 });
      });

      it('Находки захода учитывают друг друга: следующую таблица разыгрывает с уже запланированной', () => {
        const lootTable = createMockedLootTable({ finds: [ItemId.WastePaper, ItemId.Bottles] });
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          lootTable
        );
        const state = new NpcStateBuilder().withInventory({ [ItemId.Bottles]: 2 }).build();

        plan(task, state);

        expect(lootTable.carried[1]).toStrictEqual({
          [ItemId.Bottles]: 2,
          [ItemId.WastePaper]: 1,
        });
      });

      it('Находки планируются на копии инвентаря: планирование не меняет состояние NPC', () => {
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory(),
          createMockedLootTable({ finds: [ItemId.WastePaper, ItemId.Bottles] })
        );
        const state = new NpcStateBuilder().withInventory({ [ItemId.Bottles]: 2 }).build();

        plan(task, state);

        expect(state.self.inventory.getAll()).toStrictEqual({ [ItemId.Bottles]: 2 });
      });
    });
  });
});
