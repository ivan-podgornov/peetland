import { describe, expect, it } from 'vitest';

import { Random } from '../../src';

describe('Random', () => {
  describe('#pickWeighted', () => {
    describe('Валидация входных данных', () => {
      it('Если список пустой, выбрасывает RangeError', () => {
        const random = new Random();

        expect(() => random.pickWeighted([])).toThrow(RangeError);
      });

      it.each([-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
        'Если вес %s, выбрасывает RangeError',
        (weight) => {
          const random = new Random();

          expect(() =>
            random.pickWeighted([
              {
                value: 'a',
                weight,
              },
            ])
          ).toThrow(RangeError);
        }
      );

      it('Если все веса нулевые, выбрасывает RangeError', () => {
        const random = new Random();

        expect(() =>
          random.pickWeighted([
            {
              value: 'a',
              weight: 0,
            },
          ])
        ).toThrow(RangeError);
      });
    });
  });
});
