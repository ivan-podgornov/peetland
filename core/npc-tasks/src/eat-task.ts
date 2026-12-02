import type { AnimationId } from '@peetland/game';
import type { CompoundTask, Method } from '@peetland/htn';
import { Item } from '@peetland/inventory';
import { ActivityType } from '@peetland/needs';
import type { NpcContext, NpcState } from '@peetland/npc';

import type { EatTaskOptions, INpcTaskFactory } from './types';

export type EatTaskDeps = {
  npcTaskFactory: INpcTaskFactory;
};

/**
 * Съесть еду из инвентаря там, где NPC стоит. Съесть — транзакция: если NPC начал есть, он доест,
 * еда пропадёт из инвентаря, а потребности узнают, что он поел
 */
export class EatTask implements CompoundTask<NpcState, NpcContext> {
  /** Какой анимацией NPC ест еду */
  private static animationFor(food: Item): AnimationId {
    // «Ромашка» круглая, её едят как пиццу
    switch (food) {
      case Item.RomashkaLoaf:
      case Item.SmilePizza:
        return 'eat-pizza';
    }

    throw new Error(`Анимация еды для предмета ${food} не учтена`);
  }

  readonly name = 'eat';

  readonly transaction = true;

  readonly methods: Method<NpcState, NpcContext>[];

  constructor(options: EatTaskOptions, deps: EatTaskDeps) {
    const { food } = options;
    const { npcTaskFactory } = deps;

    this.methods = [
      {
        name: 'eat-food',
        preconditions: (state) => state.self.inventory.has(food),
        tasks: [
          npcTaskFactory.playAnimation({
            animation: EatTask.animationFor(food),
          }),
          npcTaskFactory.removeItem({
            item: food,
            count: 1,
          }),
          npcTaskFactory.needsPerform({
            type: ActivityType.Eat,
            details: { food },
          }),
        ],
      },
    ];
  }
}
