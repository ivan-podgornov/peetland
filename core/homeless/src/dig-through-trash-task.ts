import { TransactionTask } from '@peetland/htn';
import type { CompoundTask, Method, Task } from '@peetland/htn';
import { Item } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { PlaceType } from '@peetland/places';
import type { IPlaces, PlaceData } from '@peetland/places';
import { Deed } from '@peetland/psyche';

import { FIND_CHANCE, MAX_BOTTLES, MAX_FINDS_PER_VISIT } from './constants';

export type DigThroughTrashTaskDeps = {
  /** Места мира. Копаются в мусорках типа PlaceType.TrashBin */
  places: IPlaces;
  npcTaskFactory: INpcTaskFactory;
};

/**
 * Копаться в мусорке: один заход к ближайшей подходящей мусорке. NPC роется в ней с анимацией, пока не
 * сделает MAX_FINDS_PER_VISIT находок или пока не наберёт MAX_BOTTLES бутылок. Каждая находка —
 * поступок Deed.LootFound: бомж сам зарабатывает и не попрошайничает, и стыд от этого падает.
 * Мусорка и сколько находок искать определяются при планировании, один раз на весь план. Следующий
 * заход — следующий план
 */
export class DigThroughTrashTask implements CompoundTask<NpcState, NpcContext> {
  /** На каком расстоянии от мусорки начинается проверка свободности, в метрах */
  private static readonly TRASH_BIN_APPROACH_RADIUS = 30;

  /** На каком расстоянии от мусорки проверка свободности повторяется, в метрах */
  private static readonly TRASH_BIN_CONFIRM_RADIUS = 5;

  /** На каком расстоянии от мусорки можно считать, что NPC до неё дошёл, в метрах */
  private static readonly TRASH_BIN_COMPLETE_RADIUS = 0.5;

  /** Насколько NPC может быть отвёрнут от мусорки, чтобы в ней рыться, в градусах */
  private static readonly TRASH_BIN_FACING_TOLERANCE = 15;

  /** Сколько минут мусорка считается исследованной после захода */
  private static readonly BIN_SEARCHED_LATER_THAN = 360;

  /** Сколько минут мусорка считается занятой после захода */
  private static readonly PLACE_TAKEN_LATER_THAN = 120;

  readonly name = 'dig-through-trash';

  readonly methods: Method<NpcState, NpcContext>[];

  private readonly places: IPlaces;
  private readonly deps: DigThroughTrashTaskDeps;

  constructor(deps: DigThroughTrashTaskDeps) {
    this.places = deps.places;
    this.deps = deps;
    this.methods = [
      {
        name: 'search-nearest-trash-bin',
        preconditions: (state) => this.canCollect(state),
        tasks: (state) => this.searchNearestTrashBin(state),
      },
    ];
  }

  /** Копаться в мусорке можно, если NPC унесёт ещё хоть что-то и есть подходящая мусорка */
  private canCollect(state: NpcState): boolean {
    if (!this.findNearestFreeBin(state)) {
      return false;
    }

    return this.countBottles(state) < MAX_BOTTLES;
  }

  /** Собирает задачи захода к ближайшей подходящей мусорке */
  private searchNearestTrashBin(state: NpcState): Task<NpcState, NpcContext>[] {
    const { npcTaskFactory } = this.deps;
    const bin = this.findNearestFreeBin(state);

    if (!bin) {
      throw new Error('Предусловие пройдено, а подходящей мусорки нет');
    }

    const finds = Math.min(MAX_FINDS_PER_VISIT, MAX_BOTTLES - this.countBottles(state));
    const tasks: Task<NpcState, NpcContext>[] = [
      npcTaskFactory.approachPlace({
        place: bin,
        completeRadius: DigThroughTrashTask.TRASH_BIN_COMPLETE_RADIUS,
        approachRadius: DigThroughTrashTask.TRASH_BIN_APPROACH_RADIUS,
        confirmRadius: DigThroughTrashTask.TRASH_BIN_CONFIRM_RADIUS,
        facingTolerance: DigThroughTrashTask.TRASH_BIN_FACING_TOLERANCE,
      }),
      npcTaskFactory.playAnimation({ animation: 'trash-search-start' }),
    ];

    for (let index = 0; index < finds; index++) {
      tasks.push(
        npcTaskFactory.parallel({
          main: npcTaskFactory.tryLuck({ chance: FIND_CHANCE }),
          background: npcTaskFactory.playAnimation({ animation: 'trash-search' }),
        }),
        // Забрать находку — транзакция: если NPC положил её в карман, она у него, и он ей рад
        new TransactionTask('pocket-loot', [
          npcTaskFactory.playAnimation({ animation: 'trash-search-pocket' }),
          npcTaskFactory.addItem({
            item: Item.Bottles,
            count: 1,
          }),
          npcTaskFactory.psycheReact({ deed: Deed.LootFound }),
        ])
      );
    }

    tasks.push(
      npcTaskFactory.playAnimation({ animation: 'trash-search-end' }),
      npcTaskFactory.rememberFact({
        type: 'binSearched',
        details: { placeId: bin.id },
      })
    );

    return tasks;
  }

  /** Возвращает ближайшую к актору мусорку, не исследованную и не занятую по памяти */
  private findNearestFreeBin(state: NpcState): PlaceData | undefined {
    const freeBins = this.places.filter(
      {
        type: PlaceType.TrashBin,
        rules: [
          {
            factType: 'binSearched',
            laterThan: DigThroughTrashTask.BIN_SEARCHED_LATER_THAN,
          },
          {
            factType: 'placeTaken',
            laterThan: DigThroughTrashTask.PLACE_TAKEN_LATER_THAN,
          },
        ],
      },
      state
    );

    return this.places.findNearestAmong(state.self.actor.position, freeBins);
  }

  /** Сколько у NPC бутылок */
  private countBottles(state: NpcState): number {
    return state.self.inventory.get(Item.Bottles);
  }
}
