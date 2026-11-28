import { Geometry } from '@peetland/geometry';
import { planSteps, planTree, PlanStructureBuilder } from '@peetland/htn/dev';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createPlace } from '@peetland/places/dev';
import { describe, expect, it, vi } from 'vitest';

import { createApproachPlaceTask, createNpcTaskFactory, createStubNpcTask } from '../../dev';

describe('ApproachPlaceTask', () => {
  describe('Метод approach-free-place', () => {
    describe('Задачи', () => {
      it('Планирует подходы к месту с проверкой свободности между ними и поворот в конце', () => {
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
                .primitive('achieve-angle')
            )
            .build()
        );
      });

      it('Подходит к месту сначала на approachRadius, затем на confirmRadius', () => {
        const place = createPlace({
          id: 'place-1',
          position: Geometry.vector3(1, 2, 3),
        });
        const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));

        createApproachPlaceTask(
          {
            place,
            approachRadius: 30,
            confirmRadius: 5,
          },
          createNpcTaskFactory({
            goToCoords,
            ensurePlaceFree: vi.fn(),
            achieveAngle: vi.fn(),
          })
        );

        expect(goToCoords).toHaveBeenNthCalledWith(1, {
          coords: place.position,
          completeRadius: 30,
        });
        expect(goToCoords).toHaveBeenNthCalledWith(2, {
          coords: place.position,
          completeRadius: 5,
        });
      });

      it('Завершает подход на completeRadius', () => {
        const place = createPlace({
          id: 'place-1',
          position: Geometry.vector3(1, 2, 3),
        });
        const goToCoords = vi.fn(() => createStubNpcTask('go-to-coords'));

        createApproachPlaceTask(
          {
            place,
            completeRadius: 1.5,
          },
          createNpcTaskFactory({
            goToCoords,
            ensurePlaceFree: vi.fn(),
            achieveAngle: vi.fn(),
          })
        );

        expect(goToCoords).toHaveBeenNthCalledWith(3, {
          coords: place.position,
          completeRadius: 1.5,
        });
      });

      it('Проверяет свободность места после каждого подхода', () => {
        const place = createPlace({
          id: 'place-1',
          position: Geometry.vector3(1, 2, 3),
        });
        const ensurePlaceFree = vi.fn(() => createStubNpcTask('ensure-place-free'));

        createApproachPlaceTask(
          { place },
          createNpcTaskFactory({
            ensurePlaceFree,
            goToCoords: vi.fn(),
            achieveAngle: vi.fn(),
          })
        );

        expect(ensurePlaceFree).toHaveBeenNthCalledWith(1, {
          placeId: place.id,
          position: place.position,
        });
        expect(ensurePlaceFree).toHaveBeenNthCalledWith(2, {
          placeId: place.id,
          position: place.position,
        });
      });

      it('Поворачивается на угол места после финального подхода', () => {
        const place = createPlace({
          id: 'place-1',
          angle: 90,
        });
        const achieveAngle = vi.fn(() => createStubNpcTask('achieve-angle'));

        createApproachPlaceTask(
          {
            place,
            facingTolerance: 15,
          },
          createNpcTaskFactory({
            achieveAngle,
            goToCoords: vi.fn(),
            ensurePlaceFree: vi.fn(),
          })
        );

        expect(achieveAngle).toHaveBeenCalledExactlyOnceWith({
          angle: 90,
          tolerance: 15,
        });
      });
    });
  });
});
