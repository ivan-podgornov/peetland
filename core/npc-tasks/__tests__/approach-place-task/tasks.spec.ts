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

      it('Подходит к месту сначала на approachRadius, затем на confirmRadius', () => {
        const coords = Geometry.vector3(1, 2, 3);
        const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));

        createApproachPlaceTask(
          { coords },
          createNpcTaskFactory({
            goToCoords,
            ensurePlaceFree: vi.fn(),
          })
        );

        expect(goToCoords).toHaveBeenNthCalledWith(1, {
          coords,
          completeRadius: 30,
        });
        expect(goToCoords).toHaveBeenNthCalledWith(2, {
          coords,
          completeRadius: 5,
        });
      });

      it('Завершает подход на completeRadius', () => {
        const coords = Geometry.vector3(1, 2, 3);
        const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));

        createApproachPlaceTask(
          {
            coords,
            completeRadius: 1.5,
          },
          createNpcTaskFactory({
            goToCoords,
            ensurePlaceFree: vi.fn(),
          })
        );

        expect(goToCoords).toHaveBeenNthCalledWith(3, {
          coords,
          completeRadius: 1.5,
        });
      });

      it('Проверяет свободность места после каждого подхода', () => {
        const coords = Geometry.vector3(1, 2, 3);
        const ensurePlaceFree = vi.fn(() => createStubNpcTask('ensure-place-free'));

        createApproachPlaceTask(
          { coords },
          createNpcTaskFactory({
            ensurePlaceFree,
            goToCoords: vi.fn(),
          })
        );

        expect(ensurePlaceFree).toHaveBeenNthCalledWith(1, {
          placeId: 'place-1',
          position: coords,
        });
        expect(ensurePlaceFree).toHaveBeenNthCalledWith(2, {
          placeId: 'place-1',
          position: coords,
        });
      });
    });
  });
});
