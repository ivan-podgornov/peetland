import { plan } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import type { TryLuckTaskOptions } from '@peetland/npc-tasks';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { Deed } from '@peetland/psyche';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createInventoryFullOfLoot,
  createPlacesWithTrashBins,
} from '../../../dev';
import {
  FIND_CHANCE,
  MAX_BOTTLES,
  MAX_COPIES_PER_BOOK,
  MAX_FINDS_PER_VISIT,
  MAX_WASTE_PAPER,
} from '../../../src/constants';

/** Инвентарь, в котором помещается ровно одна находка — бутылка */
const ONE_BOTTLE_SLOT = {
  ...createInventoryFullOfLoot(),
  [Item.Bottles]: MAX_BOTTLES - 1,
};

/** Планирует заход за одной находкой фабрикой примитивов, в которой подменены переданные методы */
function planOneFind(overrides: Parameters<typeof createNpcTaskFactory>[0]) {
  plan(
    createDigThroughTrashTask(createPlacesWithTrashBins(), createNpcTaskFactory(overrides)),
    new NpcStateBuilder().withInventory(ONE_BOTTLE_SLOT).build()
  );
}

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Находки', () => {
      it('Если NPC унесёт не меньше MAX_FINDS_PER_VISIT находок, за заход ищет MAX_FINDS_PER_VISIT', () => {
        const tryLuck = vi.fn((options: TryLuckTaskOptions) =>
          createNpcTaskFactory().tryLuck(options)
        );
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory({ tryLuck })
        );

        plan(task, new NpcStateBuilder().withEmptyInventory().build());

        expect(tryLuck).toHaveBeenCalledTimes(MAX_FINDS_PER_VISIT);
      });

      it('Если NPC унесёт меньше MAX_FINDS_PER_VISIT находок, ищет столько, сколько унесёт', () => {
        const tryLuck = vi.fn((options: TryLuckTaskOptions) =>
          createNpcTaskFactory().tryLuck(options)
        );
        const task = createDigThroughTrashTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory({ tryLuck })
        );
        // Свободно по одному месту под бутылку, макулатуру и книгу
        const state = new NpcStateBuilder()
          .withInventory({
            ...createInventoryFullOfLoot(),
            [Item.Bottles]: MAX_BOTTLES - 1,
            [Item.WastePaper]: MAX_WASTE_PAPER - 1,
            [Item.UfoBook]: MAX_COPIES_PER_BOOK - 1,
          })
          .build();

        plan(task, state);

        expect(tryLuck).toHaveBeenCalledTimes(3);
      });

      it('Ищет каждую находку с шансом FIND_CHANCE', () => {
        const tryLuck = vi.fn((options: TryLuckTaskOptions) =>
          createNpcTaskFactory().tryLuck(options)
        );

        planOneFind({ tryLuck });

        expect(tryLuck).toHaveBeenCalledExactlyOnceWith({ chance: FIND_CHANCE });
      });

      it('Пока ищет находку, роется в мусорке с анимацией trash-search', () => {
        const real = createNpcTaskFactory();
        const tryLuck = real.tryLuck({ chance: FIND_CHANCE });
        const searching = real.playAnimation({ animation: 'trash-search' });
        const parallel = vi.fn(() => createStubNpcTask('parallel'));

        planOneFind({
          tryLuck: () => tryLuck,
          playAnimation: (options) =>
            options.animation === 'trash-search' ? searching : real.playAnimation(options),
          parallel,
        });

        expect(parallel).toHaveBeenCalledExactlyOnceWith({
          main: tryLuck,
          background: searching,
        });
      });

      it('Кладёт находку в карман с анимацией trash-search-pocket', () => {
        const playAnimation = vi.fn(() => createStubNpcTask('play-animation'));

        planOneFind({ playAnimation });

        expect(playAnimation).toHaveBeenCalledWith({ animation: 'trash-search-pocket' });
      });

      it('Добавляет по одному предмету за находку', () => {
        const addItem = vi.fn(() => createStubNpcTask('add-item'));

        planOneFind({ addItem });

        expect(addItem).toHaveBeenCalledExactlyOnceWith({
          item: Item.Bottles,
          count: 1,
        });
      });

      it('На каждую находку реагирует поступком Deed.LootFound', () => {
        const psycheReact = vi.fn(() => createStubNpcTask('psyche-react'));

        planOneFind({ psycheReact });

        expect(psycheReact).toHaveBeenCalledExactlyOnceWith({ deed: Deed.LootFound });
      });
    });
  });
});
