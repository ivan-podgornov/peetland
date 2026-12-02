import { describe, expect, it, vi } from 'vitest';

import { Random } from '../src';
import type { WeightedEntry } from '../src';

/** Создаёт элемент с весом для pickWeighted */
function entry(value: string, weight: number): WeightedEntry<string> {
  return {
    value,
    weight,
  };
}

/** Веса 1, 2 и 1: интервалы элементов — четверть, половина и четверть суммы */
const ENTRIES = [entry('a', 1), entry('b', 2), entry('c', 1)];

describe('Random', () => {
  describe('#pickWeighted', () => {
    it('Если случайное число наименьшее, возвращает первый элемент', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const random = new Random();

      expect(random.pickWeighted(ENTRIES)).toBe('a');
    });

    it('Если случайное число на границе интервала первого элемента, возвращает второй', () => {
      // Первый элемент занимает четверть интервала, поэтому его граница — 0.25
      vi.spyOn(Math, 'random').mockReturnValue(0.25);
      const random = new Random();

      expect(random.pickWeighted(ENTRIES)).toBe('b');
    });

    it('Если случайное число на границе интервала второго элемента, возвращает третий', () => {
      // Второй элемент занимает половину интервала, поэтому его граница — 0.75
      vi.spyOn(Math, 'random').mockReturnValue(0.75);
      const random = new Random();

      expect(random.pickWeighted(ENTRIES)).toBe('c');
    });

    it('Если случайное число наибольшее, возвращает последний элемент', () => {
      vi.spyOn(Math, 'random').mockReturnValue(1 - Number.EPSILON);
      const random = new Random();

      expect(random.pickWeighted(ENTRIES)).toBe('c');
    });

    it.each([
      {
        roll: 0,
        expected: 'a',
      },
      {
        roll: 0.74,
        expected: 'a',
      },
      {
        roll: 0.75,
        expected: 'b',
      },
      {
        roll: 0.99,
        expected: 'b',
      },
    ])(
      'Интервал элемента пропорционален его весу: при весах 3 и 1 случайное число $roll даёт $expected',
      ({ roll, expected }) => {
        vi.spyOn(Math, 'random').mockReturnValue(roll);
        const random = new Random();

        expect(random.pickWeighted([entry('a', 3), entry('b', 1)])).toBe(expected);
      }
    );

    it('Веса не обязаны суммироваться в единицу: доли считаются от суммы весов', () => {
      // Сумма весов 100: первые 60 — первый элемент, следующие 35 — второй, последние 5 — третий
      vi.spyOn(Math, 'random').mockReturnValue(0.96);
      const random = new Random();

      expect(random.pickWeighted([entry('a', 60), entry('b', 35), entry('c', 5)])).toBe('c');
    });

    it('Элемент с нулевым весом не выпадает: при наименьшем случайном числе возвращает следующий за ним', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const random = new Random();

      expect(random.pickWeighted([entry('a', 0), entry('b', 1)])).toBe('b');
    });

    it('Если список пустой, выбрасывает RangeError', () => {
      const random = new Random();

      expect(() => random.pickWeighted([])).toThrow(RangeError);
    });

    it.each([-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
      'Если вес %s, выбрасывает RangeError',
      (weight) => {
        const random = new Random();

        expect(() => random.pickWeighted([entry('a', weight)])).toThrow(RangeError);
      }
    );

    it('Если все веса нулевые, выбрасывает RangeError', () => {
      const random = new Random();

      expect(() => random.pickWeighted([entry('a', 0)])).toThrow(RangeError);
    });
  });
});
