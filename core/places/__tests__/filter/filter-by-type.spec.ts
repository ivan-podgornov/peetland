import { Memory } from '@peetland/memory';
import { NpcStateBuilder } from '@peetland/npc/dev';
import { createMockedTimeSpan } from '@peetland/timings/dev';
import { describe, expect, it } from 'vitest';

import { createPlace, createPlaces } from '../../dev';
import { PlaceType } from '../../src';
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

describe('Places', () => {
  describe('#filter', () => {
    it('Возвращает только места указанного типа', () => {
      const shop = createPlace({ id: 'place-1' });
      const mealSpot = createPlace({
        id: 'place-2',
        type: PlaceType.MealSpot,
      });
      const places = createPlaces([shop, mealSpot], createMockedTimeSpan());

      const result = places.filter(
        SHOP_QUERY,
        new NpcStateBuilder().withMemory(new Memory()).build()
      );

      expect(result).toStrictEqual([shop]);
    });

    it('Если состояние не передано, возвращает все места указанного типа', () => {
      const shop = createPlace({ id: 'place-1' });
      const places = createPlaces([shop]);

      const result = places.filter(SHOP_QUERY);

      expect(result).toStrictEqual([shop]);
    });

    it('Если память содержит свежий факт типа, которого нет в правилах, место проходит фильтр', () => {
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
      const places = createPlaces([shop], createMockedTimeSpan());

      const result = places.filter(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(result).toStrictEqual([shop]);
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
      const places = createPlaces([shop], createMockedTimeSpan());

      const result = places.filter(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(result).toStrictEqual([shop]);
    });
  });
});
