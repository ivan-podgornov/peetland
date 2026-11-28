import type { PlaceFact } from '@peetland/memory';
import type { PlaceData, PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import type { TimeState } from '@peetland/timings';
import { TimeSpan } from '@peetland/timings';

import type { NpcState } from './types';

/** Правило исключения места: свежий факт такого типа про место делает его неподходящим */
export type PlaceBlockRule = {
  factType: PlaceFact;
  /** Сколько часов с момента запоминания факт исключает место */
  ttlHours: number;
};

/** Запрос мест: тип места и факты, которые исключают места */
export type PlaceQuery = {
  type: PlaceType;
  block: readonly PlaceBlockRule[];
};

export type PlaceFilterDeps = {
  places: IPlaces;
};

/** Фильтрует места по памяти NPC: оставляет места запрошенного типа, не исключённые свежими фактами */
export class PlaceFilter {
  private readonly places: IPlaces;
  private readonly timeSpan = new TimeSpan();

  constructor(deps: PlaceFilterDeps) {
    this.places = deps.places;
  }

  /** Возвращает места запрошенного типа, не исключённые свежими фактами */
  filter(query: PlaceQuery, state: NpcState): readonly PlaceData[] {
    const time = state.world.time.getState();

    return this.places
      .ofType(query.type)
      .filter((place) => !this.isExcluded(place, query.block, state, time));
  }

  private isExcluded(
    place: PlaceData,
    block: readonly PlaceBlockRule[],
    state: NpcState,
    time: TimeState
  ): boolean {
    return block.some((rule) =>
      state.self.memory
        .recall(rule.factType)
        .some(
          (fact) =>
            fact.details.placeId === place.id &&
            !this.timeSpan.hasPassed(fact.rememberedAt, time, rule.ttlHours * 60)
        )
    );
  }
}
