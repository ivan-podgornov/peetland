import { plan, planSteps, PlanStructureBuilder, planTree } from '@peetland/htn/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import type {
  ApproachPlaceTaskOptions,
  PlayAnimationTaskOptions,
  RememberFactTaskOptions,
} from '@peetland/npc-tasks';
import { createNpcTaskFactory } from '@peetland/npc-tasks/dev';
import { PlaceType } from '@peetland/places';
import { createPlace } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import {
  createBeggingOptimism,
  createBegTask,
  createPlacesWithBeggingSpot,
  withBeggingTraits,
} from '../../../dev';

/** Состояние NPC, который, по ожиданию, успеет получить ровно одну подачку: после неё стыд 30, а после второй — 60 */
function createStateForOneReward() {
  return new NpcStateBuilder()
    .withPsyche((psyche) => withBeggingTraits(psyche, 1, createBeggingOptimism(30)).build())
    .build();
}

describe('BegTask', () => {
  describe('Метод beg-at-free-spot', () => {
    describe('Задачи', () => {
      it('Планирует подойти к месту, попрошайничать и запомнить, что место занято', () => {
        const task = createBegTask(createPlacesWithBeggingSpot());
        const state = createStateForOneReward();

        expect(planTree(planSteps(task, state) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .compound('beg', 'beg-at-free-spot', (beg) =>
              beg
                .compound('approach-place', 'approach-free-place', (approach) =>
                  approach
                    .primitive('go-to-coords')
                    .primitive('ensure-place-free')
                    .primitive('go-to-coords')
                    .primitive('ensure-place-free')
                    .primitive('go-to-coords')
                    .primitive('achieve-angle')
                )
                .primitive('parallel')
                .primitive('add-item')
                .primitive('remember-fact')
            )
            .build()
        );
      });

      it('Выбирает место из не занятых по памяти', () => {
        const places = createPlacesWithBeggingSpot();

        plan(createBegTask(places), NpcStateBuilder.default());

        expect(places.filter).toHaveBeenCalledWith(
          {
            type: PlaceType.BeggingSpot,
            rules: [
              {
                factType: 'placeTaken',
                laterThan: 120,
              },
            ],
          },
          expect.anything()
        );
      });

      it('Место выбирает ближайшее к NPC из не занятых по памяти', () => {
        const spot = createPlace({ type: PlaceType.BeggingSpot });
        const places = createPlacesWithBeggingSpot(spot);
        const state = new NpcStateBuilder().withPosition(1, 2, 3).build();

        plan(createBegTask(places), state);

        expect(places.findNearestAmong).toHaveBeenCalledWith(
          {
            x: 1,
            y: 2,
            z: 3,
          },
          [spot]
        );
      });

      it('Подходит к месту, которое выбрал рандом', () => {
        const spot = createPlace({
          id: 'begging-spot-1',
          type: PlaceType.BeggingSpot,
        });
        const approachPlace = vi.fn((options: ApproachPlaceTaskOptions) =>
          createNpcTaskFactory().approachPlace(options)
        );
        const task = createBegTask(
          createPlacesWithBeggingSpot(spot),
          createNpcTaskFactory({ approachPlace })
        );

        plan(task, NpcStateBuilder.default());

        expect(approachPlace).toHaveBeenCalledExactlyOnceWith({
          place: spot,
          completeRadius: 0.5,
          approachRadius: 30,
          confirmRadius: 5,
          facingTolerance: 15,
        });
      });

      it('В конце захода запоминает, что место занято', () => {
        const spot = createPlace({
          id: 'begging-spot-1',
          type: PlaceType.BeggingSpot,
        });
        const rememberFact = vi.fn((options: RememberFactTaskOptions) =>
          createNpcTaskFactory().rememberFact(options)
        );
        const task = createBegTask(
          createPlacesWithBeggingSpot(spot),
          createNpcTaskFactory({ rememberFact })
        );

        plan(task, NpcStateBuilder.default());

        expect(rememberFact).toHaveBeenCalledExactlyOnceWith({
          type: 'placeTaken',
          details: { placeId: 'begging-spot-1' },
        });
      });

      it('Пока попрошайничает, сидит с анимацией beg-sitting', () => {
        const playAnimation = vi.fn((options: PlayAnimationTaskOptions) =>
          createNpcTaskFactory().playAnimation(options)
        );
        const task = createBegTask(
          createPlacesWithBeggingSpot(),
          createNpcTaskFactory({ playAnimation })
        );

        plan(task, NpcStateBuilder.default());

        expect(playAnimation).toHaveBeenCalledWith({ animation: 'beg-sitting' });
      });
    });
  });
});
