import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFilter } from '../../src';
import type { PlaceQuery } from '../../src';

/** Запрос мест типа магазин, не исключённых свежим фактом placeTaken */
const SHOP_QUERY: PlaceQuery = {
  type: PlaceType.Shop,
  block: [
    {
      factType: 'placeTaken',
      ttlHours: 2,
    },
  ],
};

describe('PlaceFilter', () => {
  describe('#filter', () => {
    it('Возвращает только места запрошенного типа', () => {
      const shop = createPlace({ id: 'place-1' });
      const mealSpot = createPlace({
        id: 'place-2',
        type: PlaceType.MealSpot,
      });
      const filter = new PlaceFilter({ places: createPlaces([shop, mealSpot]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(places).toEqual([shop]);
    });

    it('Если память содержит свежий факт о месте типа, которого нет в правилах, место проходит фильтр', () => {
      const now = {
        day: 2,
        hours: 14,
        minutes: 30,
      };
      const memory = new Memory();
      memory.remember({
        type: 'binSearched',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(places).toEqual([shop]);
    });

    it('Если память содержит свежий факт о другом месте, место проходит фильтр', () => {
      const now = {
        day: 2,
        hours: 14,
        minutes: 30,
      };
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-2' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const filter = new PlaceFilter({ places: createPlaces([shop]) });

      const places = filter.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(memory).withTime(now).build()
      );

      expect(places).toEqual([shop]);
    });
  });
});
