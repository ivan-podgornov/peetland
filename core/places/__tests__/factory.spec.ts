import { Geometry } from '@peetland/geometry';
import { TimeSpan } from '@peetland/timings';
import { describe, expect, it } from 'vitest';

import { PlacesFactory } from '../src';
import { Places } from '../src/places';

describe('PlacesFactory', () => {
  describe('#create', () => {
    it('Возвращает экземпляр Places', () => {
      const factory = new PlacesFactory({
        geometry: new Geometry(),
        timeSpan: new TimeSpan(),
      });

      expect(factory.create({ places: [] })).toBeInstanceOf(Places);
    });
  });
});
