import { Geometry } from '@peetland/geometry';
import { planSteps, planTree, PlanStructureBuilder } from '@peetland/htn/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { describe, expect, it, vi } from 'vitest';

import { createApproachPlaceTask, createNpcTaskFactory, createStubNpcTask } from '../../dev';

describe('ApproachPlaceTask', () => {
  describe('Метод approach-free-place', () => {
    describe('Задачи', () => {
      it('Планирует подходы к месту с проверкой свободности между ними', () => {
        const task = createApproachPlaceTask();

        expect(planTree(planSteps(task, NpcStateBuilder.default()) ?? [])).toStrictEqual(
          new PlanStructureBuilder()
            .compound('approach-place', 'approach-free-place', (approach) =>
              approach
                .primitive('go-to-coords')
                .primitive('ensure-place-free')
                .primitive('go-to-coords')
                .primitive('ensure-place-free')
                .primitive('go-to-coords')
            )
            .build()
        );
      });

      it('Идёт к месту с дальним, ближним и финальным радиусами', () => {
        const position = Geometry.vector3(1, 2, 3);
        const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));

        createApproachPlaceTask(
          {
            position,
            finalRadius: 0.5,
          },
          createNpcTaskFactory({
            goToCoords,
            ensurePlaceFree: vi.fn(),
          })
        );

        expect(goToCoords.mock.calls).toStrictEqual([
          [
            {
              coords: position,
              completeRadius: 30,
            },
          ],
          [
            {
              coords: position,
              completeRadius: 5,
            },
          ],
          [
            {
              coords: position,
              completeRadius: 0.5,
            },
          ],
        ]);
      });

      it('Проверяет свободность места после каждого подхода', () => {
        const position = Geometry.vector3(1, 2, 3);
        const ensurePlaceFree = vi.fn(() => createStubNpcTask('ensure-place-free'));

        createApproachPlaceTask(
          { position },
          createNpcTaskFactory({
            ensurePlaceFree,
            goToCoords: vi.fn(),
          })
        );

        expect(ensurePlaceFree.mock.calls).toStrictEqual([
          [
            {
              placeId: 'place-1',
              position,
            },
          ],
          [
            {
              placeId: 'place-1',
              position,
            },
          ],
        ]);
      });
    });
  });
});
