import { Geometry } from '@peetland/geometry';

import type { INpcTaskFactory } from '../src';
import type { ApproachPlaceTaskOptions } from '../src';
import { ApproachPlaceTask } from '../src/approach-place-task';

import { createNpcTaskFactory } from './factory';

/**
 * Создаёт задачу подхода к месту с настоящей фабрикой примитивов, если другая не передана. Опции,
 * которые не переданы, — подход к месту в 10 метрах от начала координат с финальным радиусом 0.5
 */
export function createApproachPlaceTask(
  options: Partial<ApproachPlaceTaskOptions> = {},
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory()
): ApproachPlaceTask {
  return new ApproachPlaceTask(
    {
      placeId: 'place-1',
      position: Geometry.vector3(10, 0, 0),
      finalRadius: 0.5,
      ...options,
    },
    { npcTaskFactory }
  );
}
