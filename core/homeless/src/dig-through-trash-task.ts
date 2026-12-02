import { TransactionTask } from '@peetland/htn';
import type { CompoundTask, Method, Task } from '@peetland/htn';
import { Item } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import { PlaceType } from '@peetland/places';
import type { IPlaces, PlaceData } from '@peetland/places';
import { Deed } from '@peetland/psyche';

import { FIND_CHANCE, MAX_FINDS_PER_VISIT } from './constants';
import type { ILootTable } from './loot-table';

export type DigThroughTrashTaskDeps = {
  /** Места мира. Копаются в мусорках типа PlaceType.TrashBin */
  places: IPlaces;
  npcTaskFactory: INpcTaskFactory;
  /** Таблица улова, которой задача разыгрывает находки (см. ILootTable) */
  lootTable: ILootTable;
};

/**
 * Копаться в мусорке: один заход к ближайшей подходящей мусорке. NPC роется в ней с анимацией, пока не
 * сделает MAX_FINDS_PER_VISIT находок или пока не наберёт столько, сколько унесёт. Находки разыгрывает
 * таблица улова из зависимостей, каждая находка — поступок Deed.LootFound. Мусорка и улов определяются
 * при планировании, один раз на весь план. Следующий заход — следующий план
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

    return this.canCarryMore(state);
  }

  /** Собирает задачи захода к ближайшей подходящей мусорке */
  private searchNearestTrashBin(state: NpcState): Task<NpcState, NpcContext>[] {
    const { npcTaskFactory } = this.deps;
    const bin = this.findNearestFreeBin(state);

    if (!bin) {
      throw new Error('Предусловие пройдено, а подходящей мусорки нет');
    }

    const loot = this.planLoot(state);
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

    for (const item of loot) {
      tasks.push(
        npcTaskFactory.parallel({
          main: npcTaskFactory.tryLuck({ chance: FIND_CHANCE }),
          background: npcTaskFactory.playAnimation({ animation: 'trash-search' }),
        }),
        // Забрать находку — транзакция: если NPC положил её в карман, она у него, и он ей рад
        new TransactionTask('pocket-loot', [
          npcTaskFactory.playAnimation({ animation: 'trash-search-pocket' }),
          npcTaskFactory.addItem({
            item,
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

  /**
   * Планирует улов захода: не больше MAX_FINDS_PER_VISIT находок, пока таблица улова их выдаёт.
   * Находки разыгрываются с учётом друг друга: таблица видит и то, что NPC уже несёт, и то, что
   * уже запланировано найти
   */
  private planLoot(state: NpcState): Item[] {
    const { lootTable } = this.deps;
    const carried = state.self.inventory.clone();
    const finds: Item[] = [];

    for (let find = 0; find < MAX_FINDS_PER_VISIT; find++) {
      const next = lootTable.rollNextFind(carried);

      if (next === null) {
        break;
      }

      carried.add(next, 1);
      finds.push(next);
    }

    return finds;
  }

  /** Унесёт ли NPC из мусорки ещё хоть что-то — спрашивается у таблицы улова */
  private canCarryMore(state: NpcState): boolean {
    const { lootTable } = this.deps;

    return lootTable.canCarryMore(state.self.inventory);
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
}
