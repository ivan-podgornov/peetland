import { TransactionTask } from '@peetland/htn';
import type { CompoundTask, Method, Task } from '@peetland/htn';
import { ItemId } from '@peetland/inventory';

import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';

import { BOTTLE_PRICE, BOTTLES_TO_SELL } from './constants';

export type SellBottlesTaskDeps = {
  /** Места мира. Бутылки сдаются в местах типа PlaceType.BottleCollection */
  places: IPlaces;
  npcTaskFactory: INpcTaskFactory;
};

/**
 * Сдать бутылки в ближайшей приёмке: все бутылки, по BOTTLE_PRICE за штуку. Приёмка и количество
 * бутылок определяются при планировании, один раз на весь план. Сдавать идёт, когда бутылок
 * накопилось не меньше BOTTLES_TO_SELL
 */
export class SellBottlesTask implements CompoundTask<NpcState, NpcContext> {
  /** На каком расстоянии от приёмки можно считать, что NPC до неё дошёл, в метрах */
  private static readonly COLLECTION_COMPLETE_RADIUS = 0.5;

  /** Насколько NPC может быть отвёрнут от приёмщика, чтобы сдать бутылки, в градусах */
  private static readonly COLLECTION_FACING_TOLERANCE = 15;

  readonly name = 'sell-bottles';

  readonly methods: Method<NpcState, NpcContext>[];

  private readonly places: IPlaces;
  private readonly deps: SellBottlesTaskDeps;

  constructor(deps: SellBottlesTaskDeps) {
    this.places = deps.places;
    this.deps = deps;
    this.methods = [
      {
        name: 'sell-in-nearest-collection',
        preconditions: (state) => this.canSell(state),
        tasks: (state) => this.sellInNearestCollection(state),
      },
    ];
  }

  /** Сдавать бутылки есть смысл, если их накопилось не меньше BOTTLES_TO_SELL и есть приёмка */
  private canSell(state: NpcState): boolean {
    return (
      this.countBottles(state) >= BOTTLES_TO_SELL &&
      this.places.ofType(PlaceType.BottleCollection).length > 0
    );
  }

  /** Собирает задачи сдачи всех бутылок в приёмке, ближайшей к NPC */
  private sellInNearestCollection(state: NpcState): Task<NpcState, NpcContext>[] {
    const { npcTaskFactory } = this.deps;
    const collection = this.places.findNearest(
      state.self.actor.position,
      PlaceType.BottleCollection
    );

    if (!collection) {
      throw new Error('Не из чего выбрать приёмку');
    }

    const bottles = this.countBottles(state);

    return [
      npcTaskFactory.goToCoords({
        coords: collection.position,
        completeRadius: SellBottlesTask.COLLECTION_COMPLETE_RADIUS,
      }),
      npcTaskFactory.achieveAngle({
        angle: collection.angle,
        tolerance: SellBottlesTask.COLLECTION_FACING_TOLERANCE,
      }),
      // Сдача — транзакция: если NPC отдал бутылки, он не уйдёт без денег
      new TransactionTask('hand-over-bottles', [
        npcTaskFactory.playAnimation({ animation: 'item-give' }),
        npcTaskFactory.removeItem({
          item: ItemId.Bottles,
          count: bottles,
        }),
        npcTaskFactory.addItem({
          item: ItemId.Money,
          count: bottles * BOTTLE_PRICE,
        }),
      ]),
    ];
  }

  /** Сколько у NPC бутылок */
  private countBottles(state: NpcState): number {
    return state.self.inventory.get(ItemId.Bottles);
  }
}
