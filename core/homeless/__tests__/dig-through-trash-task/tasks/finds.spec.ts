import { plan } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import type { TryLuckTaskOptions } from '@peetland/npc-tasks';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { Deed } from '@peetland/psyche';
import { describe, expect, it, vi } from 'vitest';

import {
  createDigThroughTrashTask,
  createMockedLootTable,
  createPlacesWithTrashBins,
} from '../../../dev';
import { FIND_CHANCE, MAX_FINDS_PER_VISIT } from '../../../src/constants';

/** Планирует заход с таблицей добычи, которая выдаёт переданные находки. Возвращает мок addItem */
function planWithFinds(finds: Item[], overrides: Parameters<typeof createNpcTaskFactory>[0]) {
  const addItem = vi.fn(() => createStubNpcTask('add-item'));
  const task = createDigThroughTrashTask(
    createPlacesWithTrashBins(),
    createNpcTaskFactory({
      ...overrides,
      addItem,
    }),
    createMockedLootTable({ finds })
  );

  plan(task, NpcStateBuilder.default());

  return addItem;
}

/** Планирует заход за одной находкой фабрикой примитивов, в которой подменены переданные методы */
function planOneFind(overrides: Parameters<typeof createNpcTaskFactory>[0]) {
  return planWithFinds([Item.Bottles], overrides);
}

describe('DigThroughTrashTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Находки', () => {
      it('Если таблица добычи выдаёт не меньше MAX_FINDS_PER_VISIT находок, за заход ищет MAX_FINDS_PER_VISIT', () => {
        const tryLuck = vi.fn((options: TryLuckTaskOptions) =>
          createNpcTaskFactory().tryLuck(options)
        );

        planWithFinds(
          Array.from({ length: MAX_FINDS_PER_VISIT + 5 }, () => Item.Bottles),
          { tryLuck }
        );

        expect(tryLuck).toHaveBeenCalledTimes(MAX_FINDS_PER_VISIT);
      });

      it('Если таблица добычи выдаёт меньше MAX_FINDS_PER_VISIT находок, ищет столько, сколько выдала', () => {
        const tryLuck = vi.fn((options: TryLuckTaskOptions) =>
          createNpcTaskFactory().tryLuck(options)
        );

        planWithFinds([Item.Bottles, Item.WastePaper, Item.UfoBook], { tryLuck });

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
        const addItem = planOneFind({});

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
