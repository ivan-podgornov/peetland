import type { PlaceFact } from '@peetland/memory';
import type { IReadonlyMemory } from '@peetland/memory';
import type { PlaceData, PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import type { ITimeSpan, TimeState } from '@peetland/timings';

import type { NpcState } from './types';

/** Правило фильтра мест: свежий факт такого типа про место исключает его */
export type PlaceFilterRule = {
  factType: PlaceFact;
  /** Факт, запомненный позже, чем столько минут назад, исключает место */
  laterThan: number;
};

/** Запрос мест: тип места и правила, по которым места исключаются */
export type PlaceQuery = {
  type: PlaceType;
  rules: readonly PlaceFilterRule[];
};

export type PlaceFilterDeps = {
  places: IPlaces;
  timeSpan: ITimeSpan;
};

/** Данные, по которым место проверяется на исключение */
type PlaceExclusionOptions = {
  place: PlaceData;
  rules: readonly PlaceFilterRule[];
  memory: IReadonlyMemory;
  time: TimeState;
};

/** Фильтрует места по памяти NPC: оставляет места запрошенного типа, не исключённые свежими фактами */
export class PlaceFilter {
  private readonly places: IPlaces;
  private readonly timeSpan: ITimeSpan;

  constructor(deps: PlaceFilterDeps) {
    this.places = deps.places;
    this.timeSpan = deps.timeSpan;
  }

  /** Возвращает места запрошенного типа, не исключённые свежими фактами */
  apply(query: PlaceQuery, state: NpcState): readonly PlaceData[] {
    const memory = state.self.memory;
    const time = state.world.time.getState();

    return this.places.ofType(query.type).filter(
      (place) =>
        !this.isExcluded({
          place,
          rules: query.rules,
          memory,
          time,
        })
    );
  }

  /** Свежий факт из правил про место исключает его */
  private isExcluded(options: PlaceExclusionOptions): boolean {
    const { place, rules, memory, time } = options;

    return rules.some((rule) =>
      memory
        .recall(rule.factType)
        .some(
          (fact) =>
            fact.details.placeId === place.id &&
            !this.timeSpan.hasPassed(fact.rememberedAt, time, rule.laterThan)
        )
    );
  }
}
