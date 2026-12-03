import type { Task } from '@peetland/htn';
import { ItemCatalog } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import type { IPlaces } from '@peetland/places';
import type { IRandom } from '@peetland/random';

import { BegTask } from './beg-task';
import { DigThroughTrashTask } from './dig-through-trash-task';
import { LootTable } from './loot-table';
import type { ILootTable } from './loot-table';
import { SellBottlesTask } from './sell-bottles-task';
import type { IHomelessTaskFactory } from './types';

type NpcTask = Task<NpcState, NpcContext>;

export type HomelessTaskFactoryDeps = {
  /** Фабрика примитивов, которую получают создаваемые задачи */
  npcTaskFactory: INpcTaskFactory;
  /** Места мира, которые получают создаваемые задачи */
  places: IPlaces;
  /** Источник случайных чисел, которым таблица добычи разыгрывает находки */
  random: IRandom;
  /** Каталог предметов, по которому таблица добычи собирает книги. По умолчанию — ItemCatalog */
  catalog?: IItemCatalog;
  /** Разыгрывает добычу мусорки (см. ILootTable). По умолчанию — LootTable */
  lootTable?: ILootTable;
};

export class HomelessTaskFactory implements IHomelessTaskFactory {
  private readonly deps: Required<HomelessTaskFactoryDeps>;

  constructor(deps: HomelessTaskFactoryDeps) {
    const {
      npcTaskFactory,
      places,
      random,
      catalog = new ItemCatalog(),
      lootTable = new LootTable({
        random,
        catalog,
      }),
    } = deps;

    this.deps = {
      npcTaskFactory,
      places,
      random,
      catalog,
      lootTable,
    };
  }

  sellBottles(): NpcTask {
    const { npcTaskFactory, places } = this.deps;

    return new SellBottlesTask({
      npcTaskFactory,
      places,
    });
  }

  digThroughTrash(): NpcTask {
    const { npcTaskFactory, places, lootTable } = this.deps;

    return new DigThroughTrashTask({
      npcTaskFactory,
      places,
      lootTable,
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
