import type { Task } from '@peetland/htn';
import { ItemCatalog } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import type { IPlaces } from '@peetland/places';
import type { IRandom } from '@peetland/random';

import { BegTask } from './beg-task';
import { DigThroughTrashTask } from './dig-through-trash-task';
import { createLootTable } from './loot-table';
import type { LootEntry } from './loot-table';
import { SellBottlesTask } from './sell-bottles-task';
import type { IHomelessTaskFactory } from './types';

type NpcTask = Task<NpcState, NpcContext>;

export type HomelessTaskFactoryDeps = {
  /** Фабрика примитивов, которую получают создаваемые задачи */
  npcTaskFactory: INpcTaskFactory;
  /** Места мира, которые получают создаваемые задачи */
  places: IPlaces;
  /** Источник случайных чисел, которым создаваемые задачи разыгрывают случайный выбор */
  random: IRandom;
  /** Каталог предметов, по которому собирается таблица улова. По умолчанию — ItemCatalog */
  catalog?: IItemCatalog;
};

export class HomelessTaskFactory implements IHomelessTaskFactory {
  private readonly deps: HomelessTaskFactoryDeps;
  private readonly loot: readonly LootEntry[];

  constructor(deps: HomelessTaskFactoryDeps) {
    const { catalog = new ItemCatalog() } = deps;

    this.deps = deps;
    this.loot = createLootTable(catalog);
  }

  sellBottles(): NpcTask {
    const { npcTaskFactory, places } = this.deps;

    return new SellBottlesTask({
      npcTaskFactory,
      places,
    });
  }

  digThroughTrash(): NpcTask {
    const { npcTaskFactory, places, random } = this.deps;

    return new DigThroughTrashTask({
      npcTaskFactory,
      places,
      random,
      loot: this.loot,
    });
  }

  beg(): NpcTask {
    const { npcTaskFactory, places } = this.deps;

    return new BegTask({
      npcTaskFactory,
      places,
    });
  }
}
