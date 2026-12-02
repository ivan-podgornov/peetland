import { vi } from 'vitest';
import type { Mock } from 'vitest';

import type { IRandom, WeightedEntry } from '../src';

/**
 * Создаёт источник случайных чисел, методы которого — моки. По умолчанию chance всегда выпадает или
 * всегда не выпадает, в зависимости от isLucky, а pick и pickWeighted возвращают первый элемент списка.
 * Через моки можно проверить, с чем их вызвали, и переопределить результат
 */
export function createMockedRandom(isLucky: boolean) {
  return {
    chance: vi.fn(() => isLucky),
    // Мок vitest теряет параметр типа, поэтому его сигнатуру возвращаем пересечением с IRandom['pick']
    pick: vi.fn((items: readonly unknown[]) => items[0]) as Mock<
      (items: readonly unknown[]) => unknown
    > &
      IRandom['pick'],
    pickWeighted: vi.fn((entries: readonly WeightedEntry<unknown>[]) => entries[0]?.value) as Mock<
      (entries: readonly WeightedEntry<unknown>[]) => unknown
    > &
      IRandom['pickWeighted'],
  } satisfies IRandom;
}
