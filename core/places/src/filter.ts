import type { PlaceFact } from '@peetland/memory';

import type { PlaceType } from './data';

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
