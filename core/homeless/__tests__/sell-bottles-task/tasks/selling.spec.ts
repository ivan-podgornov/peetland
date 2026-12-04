import { plan } from '@peetland/htn/dev';
import { ItemId } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { describe, expect, it, vi } from 'vitest';

import { createPlacesWithCollection, createSellBottlesTask } from '../../../dev';
import { BOTTLES_TO_SELL } from '../../../src/constants';
import { BOTTLE_PRICE } from '../../../src/constants';

describe('SellBottlesTask', () => {
  describe('Метод sell-in-nearest-collection', () => {
    describe('Задачи', () => {
      it('Отдаёт бутылки с анимацией item-give', () => {
        const playAnimation = vi.fn(() => createStubNpcTask('play-animation'));
        const task = createSellBottlesTask(
          createPlacesWithCollection(),
          createNpcTaskFactory({ playAnimation })
        );

        plan(
          task,
          new NpcStateBuilder().withInventory({ [ItemId.Bottles]: BOTTLES_TO_SELL }).build()
        );

        expect(playAnimation).toHaveBeenCalledExactlyOnceWith({ animation: 'item-give' });
      });

      it('Отдаёт все бутылки из состояния', () => {
        const removeItem = vi.fn(() => createStubNpcTask('remove-item'));
        const task = createSellBottlesTask(
          createPlacesWithCollection(),
          createNpcTaskFactory({ removeItem })
        );

        plan(task, new NpcStateBuilder().withInventory({ [ItemId.Bottles]: 12 }).build());

        expect(removeItem).toHaveBeenCalledExactlyOnceWith({
          item: ItemId.Bottles,
          count: 12,
        });
      });

      it('Получает BOTTLE_PRICE за каждую бутылку', () => {
        const addItem = vi.fn(() => createStubNpcTask('add-item'));
        const task = createSellBottlesTask(
          createPlacesWithCollection(),
          createNpcTaskFactory({ addItem })
        );

        plan(task, new NpcStateBuilder().withInventory({ [ItemId.Bottles]: 12 }).build());

        expect(addItem).toHaveBeenCalledExactlyOnceWith({
          item: ItemId.Money,
          count: 12 * BOTTLE_PRICE,
        });
      });
    });
  });
});
