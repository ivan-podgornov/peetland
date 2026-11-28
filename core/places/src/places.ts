import type { IGeometry, Vector3 } from '@peetland/geometry';
import type { IReadonlyMemory } from '@peetland/memory';
import type { NpcState } from '@peetland/npc';
import type { ITimeSpan, TimeState } from '@peetland/timings';

import type { PlaceData, PlaceType } from './data';
import type { PlaceFilterRule, PlaceQuery } from './filter';

/** Запросы к местам мира. Места уже загружены, поэтому запросы синхронные */
export interface IPlaces {
  /** Возвращает места указанного типа */
  ofType(type: PlaceType): readonly PlaceData[];

  /**
   * Возвращает место указанного типа, ближайшее к позиции. Если ближайших несколько, возвращает первое из них.
   * Если мест указанного типа нет, возвращает undefined
   */
  findNearest(position: Vector3, type: PlaceType): PlaceData | undefined;

  /**
   * Возвращает место из переданных мест, ближайшее к позиции. Если ближайших несколько, возвращает
   * первое из них. Если мест нет, возвращает undefined
   */
  findNearestAmong(position: Vector3, places: readonly PlaceData[]): PlaceData | undefined;

  /**
   * Возвращает места указанного типа из запроса, не исключённые свежими фактами из памяти NPC.
   * Без состояния возвращает все места указанного типа
   */
  filter(query: PlaceQuery, state?: NpcState): readonly PlaceData[];

  /** Проверяет, есть ли место указанного типа не дальше радиуса от позиции */
  isNear(position: Vector3, type: PlaceType, radius: number): boolean;
}

export type PlacesOptions = {
  /** Загруженные места мира */
  places: readonly PlaceData[];
};

export type PlacesDeps = {
  geometry: IGeometry;
  timeSpan: ITimeSpan;
};

/** Данные, по которым место проверяется на исключение */
type PlaceExclusionOptions = {
  place: PlaceData;
  rules: readonly PlaceFilterRule[];
  memory: IReadonlyMemory;
  time: TimeState;
};

export class Places implements IPlaces {
  private readonly places: readonly PlaceData[];
  private readonly deps: PlacesDeps;

  constructor(options: PlacesOptions, deps: PlacesDeps) {
    this.places = options.places;
    this.deps = deps;
  }

  ofType(type: PlaceType): readonly PlaceData[] {
    return this.filter({
      type,
      rules: [],
    });
  }

  findNearest(position: Vector3, type: PlaceType): PlaceData | undefined {
    return this.findNearestAmong(position, this.ofType(type));
  }

  findNearestAmong(position: Vector3, places: readonly PlaceData[]): PlaceData | undefined {
    const { geometry } = this.deps;
    const [first, ...rest] = places;

    if (!first) {
      return undefined;
    }

    return rest.reduce((nearest, place) => {
      const distance = geometry.getDistance3d(position, place.position);
      const nearestDistance = geometry.getDistance3d(position, nearest.position);

      return distance < nearestDistance ? place : nearest;
    }, first);
  }

  filter(query: PlaceQuery, state?: NpcState): readonly PlaceData[] {
    const places = this.places.filter((place) => place.type === query.type);

    if (!state) {
      return places;
    }

    const memory = state.self.memory;
    const time = state.world.time.getState();

    return places.filter(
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
    const { timeSpan } = this.deps;

    return rules.some((rule) =>
      memory
        .recall(rule.factType)
        .some(
          (fact) =>
            fact.details.placeId === place.id &&
            !timeSpan.hasPassed(fact.rememberedAt, time, rule.laterThan)
        )
    );
  }

  isNear(position: Vector3, type: PlaceType, radius: number): boolean {
    const { geometry } = this.deps;

    return this.ofType(type).some((place) =>
      geometry.isWithinRadius3d(position, place.position, radius)
    );
  }
}
