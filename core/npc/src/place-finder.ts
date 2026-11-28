import type { IGeometry, Vector3 } from '@peetland/geometry';
import type { PlaceIdFactType } from '@peetland/memory';
import type { PlaceData, PlaceType } from '@peetland/places';
import type { IPlaces } from '@peetland/places';
import type { IRandom } from '@peetland/random';
import { TimeSpan } from '@peetland/timings';

import type { NpcState } from './types';

/** Правило исключения: свежий факт такого типа про место делает место неподходящим */
export type PlaceBlockRule = {
  /** Тип факта, у которого в деталях есть placeId (см. PlaceIdFactType) */
  factType: PlaceIdFactType;
  /** Сколько часов с момента запоминания факт портит место */
  ttlHours: number;
};

/** Запрос места: тип, режим выбора и какие факты исключают места */
export type PlaceQuery = {
  /** Тип места */
  type: PlaceType;
  /** Как выбирать из подходящих мест: ближайшее к актору или случайное */
  mode: 'nearest' | 'random';
  /** Свежие факты этих типов делают место неподходящим */
  block: readonly PlaceBlockRule[];
};

export type PlaceFinderDeps = {
  /** Места мира */
  places: IPlaces;
  /** Источник случайных чисел для режима random */
  random: IRandom;
  /** Геометрия: расстояния до мест для режима nearest */
  geometry: IGeometry;
};

/**
 * Подбирает место по критериям памяти: выкидывает места, испорченные свежими фактами, из
 * подходящих возвращает ближайшее к актору или случайное. Механика без доменных знаний: какие
 * факты с каким TTL портят место и в каком режиме выбирать, приезжает с вызывающим
 */
export class PlaceFinder {
  private readonly places: IPlaces;
  private readonly random: IRandom;
  private readonly geometry: IGeometry;
  private readonly timeSpan = new TimeSpan();

  constructor(deps: PlaceFinderDeps) {
    this.places = deps.places;
    this.random = deps.random;
    this.geometry = deps.geometry;
  }

  /**
   * Возвращает место по запросу: среди мест типа из запроса, не испорченных свежими фактами, —
   * ближайшее к актору или случайное. Подходящих нет или мест такого типа нет — undefined, тогда
   * задача не составляется
   */
  find(query: PlaceQuery, state: NpcState): PlaceData | undefined {
    const candidates = this.places
      .ofType(query.type)
      .filter((place) => !this.isBlocked(place, query.block, state));

    if (query.mode === 'random') {
      return candidates.length > 0 ? this.random.pick(candidates) : undefined;
    }

    return this.findNearest(candidates, state.self.actor.position);
  }

  /** Свежий факт из правил про это место делает место неподходящим */
  private isBlocked(place: PlaceData, block: readonly PlaceBlockRule[], state: NpcState): boolean {
    const time = state.world.time.getState();
    const memory = state.self.memory;

    return block.some((rule) =>
      memory
        .recall(rule.factType)
        .some(
          (fact) =>
            fact.details.placeId === place.id &&
            !this.timeSpan.hasPassed(fact.rememberedAt, time, rule.ttlHours * 60)
        )
    );
  }

  /** Возвращает место из кандидатов, ближайшее к position. Кандидатов нет — undefined */
  private findNearest(candidates: readonly PlaceData[], position: Vector3): PlaceData | undefined {
    const [first, ...rest] = candidates;

    if (!first) {
      return undefined;
    }

    return rest.reduce((nearest, place) => {
      const distance = this.geometry.getDistance3d(position, place.position);
      const nearestDistance = this.geometry.getDistance3d(position, nearest.position);

      return distance < nearestDistance ? place : nearest;
    }, first);
  }
}
