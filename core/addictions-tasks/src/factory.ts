import type { IGeometry } from '@peetland/geometry';
import type { Task } from '@peetland/htn';
import { ItemCatalog } from '@peetland/inventory';
import type { IItemCatalog } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import { NpcTaskFactory } from '@peetland/npc-tasks';
import type { INpcTaskFactory } from '@peetland/npc-tasks';
import type { IPlaces } from '@peetland/places';
import type { IRandom } from '@peetland/random';
import type { ITimer } from '@peetland/timings';

import { AddictionsTask } from './addictions-task';
import { BuyBoozeTask } from './buy-booze-task';
import { SatisfyAlcoholismTask } from './satisfy-alcoholism-task';
import type { BuyBoozeTaskOptions, IAddictionsTaskFactory } from './types';

export type AddictionsTaskFactoryDeps = {
  geometry: IGeometry;
  /** Места мира, которые получают задачи */
  places: IPlaces;
  random: IRandom;
  timer: ITimer;
  /** Фабрика задач NPC, которую получают задачи. По умолчанию — NpcTaskFactory */
  npcTaskFactory?: INpcTaskFactory;
  /** Каталог предметов, из которого задачи узнают цену пойла. По умолчанию — ItemCatalog */
  itemCatalog?: IItemCatalog;
};

/** Создаёт задачи удовлетворения зависимостей. На каждый вызов задача новая */
export class AddictionsTaskFactory implements IAddictionsTaskFactory {
  private readonly places: IPlaces;
  private readonly npcTaskFactory: INpcTaskFactory;
  private readonly itemCatalog: IItemCatalog;

  constructor(deps: AddictionsTaskFactoryDeps) {
    const {
      geometry,
      places,
      random,
      timer,
      npcTaskFactory = new NpcTaskFactory({
        geometry,
        random,
        timer,
      }),
      itemCatalog = new ItemCatalog(),
    } = deps;

    this.places = places;
    this.npcTaskFactory = npcTaskFactory;
    this.itemCatalog = itemCatalog;
  }

  satisfyAddictions(): Task<NpcState, NpcContext> {
    return new AddictionsTask({ addictionsTaskFactory: this });
  }

  satisfyAlcoholism(): Task<NpcState, NpcContext> {
    const { places, npcTaskFactory, itemCatalog } = this;

    return new SatisfyAlcoholismTask({
      npcTaskFactory,
      addictionsTaskFactory: this,
      places,
      itemCatalog,
    });
  }

  buyBooze(options: BuyBoozeTaskOptions): Task<NpcState, NpcContext> {
    const { npcTaskFactory, itemCatalog } = this;

    return new BuyBoozeTask(options, {
      npcTaskFactory,
      itemCatalog,
    });
  }
}
