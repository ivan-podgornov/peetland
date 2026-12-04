import type { CompoundTask, Method, Task } from '@peetland/htn';
import { ItemId } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { PlaceType } from '@peetland/places';
import type { IPlaces, PlaceData } from '@peetland/places';
import { Deed, Feeling } from '@peetland/psyche';
import type { IPsyche, IReadonlyPsyche } from '@peetland/psyche';

import {
  BEGGING_CHANCE,
  BEGGING_REWARD,
  BEGGING_SHAME_LIMIT,
  MAX_BEGGING_REWARDS_PER_VISIT,
} from './constants';

export type BegTaskDeps = {
  /** Места мира. Попрошайничают в местах типа PlaceType.BeggingSpot */
  places: IPlaces;
  npcTaskFactory: INpcTaskFactory;
};

/**
 * Попрошайничать на свободном месте, пока не станет стыдно, но не больше MAX_BEGGING_REWARDS_PER_VISIT
 * подачек за заход
 */
export class BegTask implements CompoundTask<NpcState, NpcContext> {
  /** На каком расстоянии от места начинается проверка свободности, в метрах */
  private static readonly SPOT_APPROACH_RADIUS = 30;

  /** На каком расстоянии от места проверка свободности повторяется, в метрах */
  private static readonly SPOT_CONFIRM_RADIUS = 5;

  /** На каком расстоянии от места для попрошайничества можно считать, что NPC до него дошёл, в метрах */
  private static readonly SPOT_COMPLETE_RADIUS = 0.5;

  /** Насколько NPC может быть отвёрнут от нужного направления, чтобы попрошайничать, в градусах */
  private static readonly SPOT_FACING_TOLERANCE = 15;

  /** Сколько минут место для попрошайничества считается занятым после захода */
  private static readonly PLACE_TAKEN_LATER_THAN = 120;

  readonly name = 'beg';

  readonly methods: Method<NpcState, NpcContext>[];

  private readonly places: IPlaces;
  private readonly deps: BegTaskDeps;

  constructor(deps: BegTaskDeps) {
    this.places = deps.places;
    this.deps = deps;
    this.methods = [
      {
        name: 'beg-at-free-spot',
        preconditions: (state) => this.canBeg(state),
        tasks: (state) => this.begAtFreeSpot(state),
      },
    ];
  }

  /**
   * Попрошайничать стоит, если до порога стыда NPC успеет получить хотя бы одну подачку и есть место
   * для попрошайничества, не занятое по памяти
   */
  private canBeg(state: NpcState): boolean {
    if (!this.findNearestFreeSpot(state)) {
      return false;
    }

    return this.countRewards(state.self.psyche) > 0;
  }

  /** Собирает задачи захода к ближайшему свободному месту для попрошайничества */
  private begAtFreeSpot(state: NpcState): Task<NpcState, NpcContext>[] {
    const { npcTaskFactory } = this.deps;
    const spot = this.findNearestFreeSpot(state);

    if (!spot) {
      throw new Error('Предусловие пройдено, а свободного места для попрошайничества нет');
    }

    const tasks: Task<NpcState, NpcContext>[] = [
      npcTaskFactory.approachPlace({
        place: spot,
        completeRadius: BegTask.SPOT_COMPLETE_RADIUS,
        approachRadius: BegTask.SPOT_APPROACH_RADIUS,
        confirmRadius: BegTask.SPOT_CONFIRM_RADIUS,
        facingTolerance: BegTask.SPOT_FACING_TOLERANCE,
      }),
    ];

    for (let index = 0; index < this.countRewards(state.self.psyche); index++) {
      tasks.push(
        npcTaskFactory.parallel({
          main: npcTaskFactory.tryLuck({
            chance: BEGGING_CHANCE,
            stopWhen: (current) => this.isAshamed(current.self.psyche),
            onAttempt: (context) => context.psyche.react(Deed.Begging),
            applyEffects: (current) => ({
              ...current,
              self: {
                ...current.self,
                psyche: this.predictReward(current.self.psyche),
              },
            }),
          }),
          background: npcTaskFactory.playAnimation({ animation: 'beg-sitting' }),
        }),
        npcTaskFactory.addItem({
          item: ItemId.Money,
          count: BEGGING_REWARD,
        })
      );
    }

    tasks.push(
      npcTaskFactory.rememberFact({
        type: 'placeTaken',
        details: { placeId: spot.id },
      })
    );

    return tasks;
  }

  /** Возвращает ближайшее к актору место для попрошайничества, не занятое по памяти */
  private findNearestFreeSpot(state: NpcState): PlaceData | undefined {
    const freeSpots = this.places.filter(
      {
        type: PlaceType.BeggingSpot,
        rules: [
          {
            factType: 'placeTaken',
            laterThan: BegTask.PLACE_TAKEN_LATER_THAN,
          },
        ],
      },
      state
    );

    return this.places.findNearestAmong(state.self.actor.position, freeSpots);
  }

  /**
   * Сколько подачек, но не больше MAX_BEGGING_REWARDS_PER_VISIT, NPC, по предсказанию, успеет
   * получить до порога стыда: подачка успевает, если после попыток, которые NPC на неё ожидает, стыд
   * ещё ниже порога
   */
  private countRewards(psyche: IReadonlyPsyche): number {
    let rewards = 0;
    let current = this.predictReward(psyche);

    while (rewards < MAX_BEGGING_REWARDS_PER_VISIT && !this.isAshamed(current)) {
      rewards++;
      current = this.predictReward(current);
    }

    return rewards;
  }

  /**
   * Предсказывает психику после одной подачки: попрошайничал столько раз, сколько NPC ожидает до
   * подачки. Возвращает копию психики, а переданную не меняет
   */
  private predictReward(current: IReadonlyPsyche): IPsyche {
    const psyche = current.clone();
    const attempts = psyche.expectAttempts(BEGGING_CHANCE);

    for (let attempt = 0; attempt < attempts; attempt++) {
      psyche.react(Deed.Begging);
    }

    return psyche;
  }

  private isAshamed(psyche: IReadonlyPsyche): boolean {
    return psyche.getState().feelings[Feeling.Shame] >= BEGGING_SHAME_LIMIT;
  }
}
