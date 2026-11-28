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
  readonly name = 'approach-place';

  readonly methods: Method<NpcState, NpcContext>[];

  constructor(options: ApproachPlaceTaskOptions, deps: ApproachPlaceTaskDeps) {
    const { place, completeRadius, approachRadius, confirmRadius, facingTolerance } = options;
    const { id: placeId, position, angle } = place;
    const { npcTaskFactory } = deps;

    this.methods = [
      {
        name: 'approach-free-place',
        preconditions: () => true,
        tasks: [
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius: approachRadius,
          }),
          npcTaskFactory.ensurePlaceFree({
            placeId,
            position,
          }),
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius: confirmRadius,
          }),
          npcTaskFactory.ensurePlaceFree({
            placeId,
            position,
          }),
          npcTaskFactory.goToCoords({
            coords: position,
            completeRadius,
          }),
          npcTaskFactory.achieveAngle({
            angle,
            tolerance: facingTolerance,
          }),
        ],
      },
    ];
  }
}
