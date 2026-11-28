import { vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { ITimeSpan } from '../src';

/**
 * Создаёт мок интервала времени. По умолчанию считает, что время не прошло ни на минуту:
 * elapsedMinutes возвращает 0, hasPassed — false. Через моки можно проверить, с чем их вызвали, и
 * переопределить результат
 */
export function createMockedTimeSpan(): Mocked<ITimeSpan> {
  return {
    elapsedMinutes: vi.fn(() => 0),
    hasPassed: vi.fn(() => false),
  };
}
