import type { CompoundTask, Method } from '@peetland/htn';
import type { NpcContext, NpcState } from '@peetland/npc';

import type { ApproachPlaceTaskOptions, INpcTaskFactory } from './types';

export type ApproachPlaceTaskDeps = {
  npcTaskFactory: INpcTaskFactory;
};

/**
 * Подойти к месту, если оно свободно: на дальнем и на ближнем подходе NPC убеждается, что место
 * никто не занял, и только затем подходит вплотную
 */
export class ApproachPlaceTask implements CompoundTask<NpcState, NpcContext> {
  /** На каком расстоянии от места начинается проверка свободности, в метрах */
  static readonly APPROACH_RADIUS = 30;

  /** На каком расстоянии от места проверка свободности повторяется, в метрах */
  static readonly CONFIRM_RADIUS = 5;

  readonly name = 'approach-place';

  readonly methods: Method<NpcState, NpcContext>[];

  constructor(options: ApproachPlaceTaskOptions, deps: ApproachPlaceTaskDeps) {
    const { placeId, position, finalRadius } = options;
    const { npcTaskFactory } = deps;

    this.methods = [
      {
        name: 'approach-free-place',
        preconditions: () => true,
        tasks: [
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius: ApproachPlaceTask.APPROACH_RADIUS,
          }),
          npcTaskFactory.ensurePlaceFree({
            placeId,
            position,
          }),
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius: ApproachPlaceTask.CONFIRM_RADIUS,
          }),
          npcTaskFactory.ensurePlaceFree({
            placeId,
            position,
          }),
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius: finalRadius,
          }),
        ],
      },
    ];
  }
}
