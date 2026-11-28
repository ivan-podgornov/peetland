import { plan, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { Item } from '@peetland/inventory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import type { ApproachPlaceTaskOptions, RememberFactTaskOptions } from '@peetland/npc-tasks';
import { createNpcTaskFactory, createStubNpcTask } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import { createPlace } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  buildPocketBottle,
  createCollectBottlesTask,
  createPlacesWithTrashBins,
} from '../../../dev';
import { MAX_BOTTLES } from '../../../src/constants';

describe('CollectBottlesTask', () => {
  describe('Метод search-nearest-trash-bin', () => {
    describe('Задачи', () => {
      it('Планирует подойти к мусорке с проверками, начать рыться, найти бутылку, забрать её одной транзакцией, перестать рыться и запомнить мусорку', () => {
        const task = createCollectBottlesTask(createPlacesWithTrashBins());
        const state = new NpcStateBuilder()
          .withInventory({ [Item.Bottles]: MAX_BOTTLES - 1 })
          .build();

        expect(planTree(planSteps(task, state) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .compound('collect-bottles', 'search-nearest-trash-bin', (collect) =>
              buildPocketBottle(
                collect
                  .compound('approach-place', 'approach-free-place', (approach) =>
                    approach
                      .primitive('go-to-coords')
                      .primitive('ensure-place-free')
                      .primitive('go-to-coords')
                      .primitive('ensure-place-free')
                      .primitive('go-to-coords')
                      .primitive('achieve-angle')
                  )
                  .primitive('play-animation')
                  .primitive('parallel')
              )
                .primitive('play-animation')
                .primitive('remember-fact')
            )
            .build()
        );
      });

      it('Выбирает мусорку из не исследованных и не занятых по памяти', () => {
        const places = createPlacesWithTrashBins();

        plan(createCollectBottlesTask(places), NpcStateBuilder.default());

        expect(places.filter).toHaveBeenCalledWith(
          {
            type: PlaceType.TrashBin,
            rules: [
              {
                factType: 'binSearched',
                laterThan: 360,
              },
              {
                factType: 'placeTaken',
                laterThan: 120,
              },
            ],
          },
          expect.anything()
        );
      });

      it('Мусорку выбирает ближайшую к NPC', () => {
        const bin = createPlace({ type: PlaceType.TrashBin });
        const places = createPlacesWithTrashBins([bin]);
        const state = new NpcStateBuilder().withPosition(1, 2, 3).build();

        plan(createCollectBottlesTask(places), state);

        expect(places.findNearestAmong).toHaveBeenCalledWith(
          {
            x: 1,
            y: 2,
            z: 3,
          },
          [bin]
        );
      });

      it('Подходит к ближайшей подходящей мусорке', () => {
        const bin = createPlace({
          id: 'trash-bin-1',
          type: PlaceType.TrashBin,
        });
        const approachPlace = vi.fn((options: ApproachPlaceTaskOptions) =>
          createNpcTaskFactory().approachPlace(options)
        );
        const task = createCollectBottlesTask(
          createPlacesWithTrashBins([bin]),
          createNpcTaskFactory({ approachPlace })
        );

        plan(task, NpcStateBuilder.default());

        expect(approachPlace).toHaveBeenCalledExactlyOnceWith({
          place: bin,
          completeRadius: 0.5,
          approachRadius: 30,
          confirmRadius: 5,
          facingTolerance: 15,
        });
      });

      it('В конце захода запоминает, что мусорка исследована', () => {
        const bin = createPlace({
          id: 'trash-bin-1',
          type: PlaceType.TrashBin,
        });
        const rememberFact = vi.fn((options: RememberFactTaskOptions) =>
          createNpcTaskFactory().rememberFact(options)
        );
        const task = createCollectBottlesTask(
          createPlacesWithTrashBins([bin]),
          createNpcTaskFactory({ rememberFact })
        );

        plan(task, NpcStateBuilder.default());

        expect(rememberFact).toHaveBeenCalledExactlyOnceWith({
          type: 'binSearched',
          details: { placeId: 'trash-bin-1' },
        });
      });

      it('Начинает рыться с анимацией trash-search-start, а заканчивает — с trash-search-end', () => {
        const playAnimation = vi.fn(() => createStubNpcTask('play-animation'));
        const task = createCollectBottlesTask(
          createPlacesWithTrashBins(),
          createNpcTaskFactory({ playAnimation })
        );

        plan(
          task,
          new NpcStateBuilder().withInventory({ [Item.Bottles]: MAX_BOTTLES - 1 }).build()
        );

        expect([playAnimation.mock.calls.at(0), playAnimation.mock.calls.at(-1)]).toStrictEqual([
          [{ animation: 'trash-search-start' }],
          [{ animation: 'trash-search-end' }],
        ]);
      });
    });
  });
});
