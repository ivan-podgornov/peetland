import { describe, expect, it } from 'vitest';

import { createPlace } from '../dev';
import { createPlaces } from '../dev';

const ORIGIN = {
  x: 0,
  y: 0,
  z: 0,
};

describe('Places', () => {
  describe('#findNearestAmong', () => {
    it('Возвращает место из переданных, ближайшее к позиции', () => {
      const near = createPlace({
        id: 'near',
        position: {
          x: 5,
          y: 0,
          z: 0,
        },
      });
      const far = createPlace({
        id: 'far',
        position: {
          x: -10,
          y: 0,
          z: 0,
        },
      });

      expect(createPlaces([far, near]).findNearestAmong(ORIGIN, [far, near])).toBe(near);
    });

    it('Если ближайших мест несколько, возвращает первое из них', () => {
      const first = createPlace({
        id: 'first',
        position: {
          x: 5,
          y: 0,
          z: 0,
        },
      });
      const second = createPlace({
        id: 'second',
        position: {
          x: -5,
          y: 0,
          z: 0,
        },
      });

      expect(createPlaces([first, second]).findNearestAmong(ORIGIN, [first, second])).toBe(first);
    });

    it('Если мест нет, возвращает undefined', () => {
      expect(createPlaces([]).findNearestAmong(ORIGIN, [])).toBeUndefined();
    });
  });
});
