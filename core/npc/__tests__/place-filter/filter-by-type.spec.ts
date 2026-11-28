import { Memory } from '@peetland/memory';
import { PlaceType } from '@peetland/places';
import { createPlace, createPlaces } from '@peetland/places/dev';
import { createMockedTimeSpan } from '@peetland/timings/dev';
import { describe, expect, it } from 'vitest';

import { NpcStateBuilder } from '../../dev';
import { PlaceFilter } from '../../src';
import type { PlaceQuery } from '../../src';

/** Запрос мест типа магазин, не исключённых свежим фактом placeTaken */
const SHOP_QUERY: PlaceQuery = {
  type: PlaceType.Shop,
  rules: [
    {
      factType: 'placeTaken',
      laterThan: 120,
    },
  ],
};

describe('PlaceFilter', () => {
  describe('#apply', () => {
    it('Возвращает только места запрошенного типа', () => {
      const shop = createPlace({ id: 'place-1' });
      const mealSpot = createPlace({
        id: 'place-2',
        type: PlaceType.MealSpot,
      });
      const filter = new PlaceFilter({
        places: createPlaces([shop, mealSpot]),
        timeSpan: createMockedTimeSpan(),
      });

      const places = filter.apply(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(places).toStrictEqual([shop]);
    });

    it('Если память содержит свежий факт о месте типа, которого нет в правилах, место проходит фильтр', () => {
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
      const filter = new PlaceFilter({
        places: createPlaces([shop]),
        timeSpan: createMockedTimeSpan(),
      });

      const places = filter.apply(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(places).toStrictEqual([shop]);
    });

    it('Если память содержит свежий факт о другом месте, место проходит фильтр', () => {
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
      const filter = new PlaceFilter({
        places: createPlaces([shop]),
        timeSpan: createMockedTimeSpan(),
      });

      const places = filter.apply(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(places).toStrictEqual([shop]);
    });
  });
});
