import { ItemCatalog } from '@peetland/inventory';
import { vi } from 'vitest';
import type { Mocked } from 'vitest';

import { Need, Needs, NeedStatus } from '../src';
import type { INeeds, INeedsValidator, NeedsDeps, NeedsState, NeedValues } from '../src';
import { NeedFactory } from '../src/need-factory';

/** Создаёт валидатор, который пропускает любые значения */
export function createMockedNeedsValidator(): Mocked<INeedsValidator> {
  return { validateValue: vi.fn() };
}

/**
 * Создаёт зависимости потребностей с настоящей фабрикой, валидатор которой пропускает любые
 * значения, и настоящим каталогом предметов
 */
export function createNeedsDeps(deps: Partial<NeedsDeps> = {}): NeedsDeps {
  return {
    needFactory: new NeedFactory({
      validator: createMockedNeedsValidator(),
      itemCatalog: new ItemCatalog(),
    }),
    ...deps,
  };
}

/**
 * Создаёт значения потребностей. Потребности, которые не переданы, удовлетворены полностью
 */
export function createNeedValues(values: Partial<NeedValues> = {}): NeedValues {
  return {
    [Need.Satiety]: Needs.MAX_NEED,
    ...values,
  };
}

/**
 * Создаёт состояние потребностей. Потребности, которые не переданы, удовлетворены полностью с
 * полуночи первого дня
 */
export function createNeedsState(state: Partial<NeedsState> = {}): NeedsState {
  return {
    [Need.Satiety]: {
      value: Needs.MAX_NEED,
      since: {
        day: 1,
        hours: 0,
        minutes: 0,
      },
    },
    ...state,
  };
}

/** Создаёт мок потребностей. Копия из clone() — новый такой же мок */
export function createMockedNeeds(): Mocked<INeeds> {
  return {
    get: vi.fn(() => Needs.MAX_NEED),
    getAll: vi.fn(() => createNeedValues()),
    getStatus: vi.fn(() => NeedStatus.Calm),
    getState: vi.fn(() => createNeedsState()),
    getGain: vi.fn(() => 0),
    clone: vi.fn(() => createMockedNeeds()),
    perform: vi.fn(),
  };
}
