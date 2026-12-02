import { ItemTag } from '@peetland/inventory';

import { ActivityType } from './activity';
import type { Activity } from './activity';
import { BaseNeed } from './base-need';
import type { NeedDeps, NeedOptions } from './base-need';
import type { NeedRecord } from './types';

/** Сытость */
export class Satiety extends BaseNeed {
  static readonly OPTIONS: NeedOptions = {
    depletionMinutes: 24 * 60,
  };

  private readonly deps: NeedDeps;

  constructor(record: NeedRecord, deps: NeedDeps) {
    super(record, Satiety.OPTIONS, deps);
    this.deps = deps;
  }

  getGain(activity: Activity): number {
    switch (activity.type) {
      case ActivityType.Eat: {
        const { itemCatalog } = this.deps;

        return itemCatalog.getDefinition(activity.details.food).properties[ItemTag.Satiety] ?? 0;
      }
    }

    // Пока все занятия — еда, сюда не дойти. Остальные занятия сытость не меняют
    return 0;
  }
}
