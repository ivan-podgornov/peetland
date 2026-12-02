import type { Task } from '@peetland/htn';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import type { IPlaces } from '@peetland/places';

import { BegTask } from './beg-task';
import { DigThroughTrashTask } from './dig-through-trash-task';
import { SellBottlesTask } from './sell-bottles-task';
import type { IHomelessTaskFactory } from './types';

type NpcTask = Task<NpcState, NpcContext>;

export type HomelessTaskFactoryDeps = {
  /** Фабрика примитивов, которую получают создаваемые задачи */
  npcTaskFactory: INpcTaskFactory;
  /** Места мира, которые получают создаваемые задачи */
  places: IPlaces;
};

export class HomelessTaskFactory implements IHomelessTaskFactory {
  private readonly deps: HomelessTaskFactoryDeps;

  constructor(deps: HomelessTaskFactoryDeps) {
    this.deps = deps;
  }

  sellBottles(): NpcTask {
    const { npcTaskFactory, places } = this.deps;

    return new SellBottlesTask({
      npcTaskFactory,
      places,
    });
  }

  digThroughTrash(): NpcTask {
    const { npcTaskFactory, places } = this.deps;

    return new DigThroughTrashTask({
      npcTaskFactory,
      places,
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
