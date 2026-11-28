import type { FactAboutPlace } from '@peetland/memory';
import type { PlaceData, PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import type { IRandom } from '@peetland/random';
import type { TimeState } from '@peetland/timings';
import { TimeSpan } from '@peetland/timings';

import type { NpcState } from './types';

/** Правило исключения места: свежий факт такого типа про место делает его неподходящим */
export type PlaceBlockRule = {
  factType: FactAboutPlace;
  /** Сколько часов с момента запоминания факт исключает место */
  ttlHours: number;
};

/** Запрос места: тип места и факты, которые исключают места */
export type PlaceQuery = {
  type: PlaceType;
  block: readonly PlaceBlockRule[];
};

export type PlaceFinderDeps = {
  places: IPlaces;
  random: IRandom;
};

/**
 * Подбирает место по памяти NPC: ближайшее к актору или случайное из мест, не исключённых свежими
 * фактами
 */
export class PlaceFinder {
  private readonly places: IPlaces;
  private readonly random: IRandom;
  private readonly timeSpan = new TimeSpan();

  constructor(deps: PlaceFinderDeps) {
    this.places = deps.places;
    this.random = deps.random;
  }

  /**
   * Возвращает место из запроса, ближайшее к актору и не исключённое свежими фактами. Таких мест
   * нет — undefined
   */
  findNearestPlace(query: PlaceQuery, state: NpcState): PlaceData | undefined {
    return this.places.findNearestAmong(
      state.self.actor.position,
      this.findCandidates(query, state)
    );
  }

  /**
   * Возвращает случайное место из запроса, не исключённое свежими фактами. Таких мест нет —
   * undefined
   */
  findRandomPlace(query: PlaceQuery, state: NpcState): PlaceData | undefined {
    const candidates = this.findCandidates(query, state);

    return candidates.length > 0 ? this.random.pick(candidates) : undefined;
  }

  private findCandidates(query: PlaceQuery, state: NpcState): readonly PlaceData[] {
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
