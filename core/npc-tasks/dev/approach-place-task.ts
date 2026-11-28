import { Geometry } from '@peetland/geometry';
import { createPlace } from '@peetland/places/dev';

import type { INpcTaskFactory } from '../src';
import type { ApproachPlaceTaskOptions } from '../src';
import { ApproachPlaceTask } from '../src/approach-place-task';

import { createNpcTaskFactory } from './factory';

/**
 * Создаёт задачу подхода к месту с настоящей фабрикой примитивов, если другая не передана. Опции,
 * которые не переданы, — подход к месту в 10 метрах от начала координат: проверка свободности на 30
 * и на 5 метрах, финальный подход на 0.5 и поворот на угол места с допуском 15 градусов
 */
export function createApproachPlaceTask(
  options: Partial<ApproachPlaceTaskOptions> = {},
  npcTaskFactory: INpcTaskFactory = createNpcTaskFactory()
): ApproachPlaceTask {
  return new ApproachPlaceTask(
    {
      place: createPlace({
        id: 'place-1',
        position: Geometry.vector3(10, 0, 0),
      }),
      completeRadius: 0.5,
      approachRadius: 30,
      confirmRadius: 5,
      facingTolerance: 15,
      ...options,
    },
    { npcTaskFactory }
  );
}
