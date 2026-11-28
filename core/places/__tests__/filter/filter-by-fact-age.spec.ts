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
    it('Если с момента запоминания факта прошло меньше laterThan, место отфильтровывается', () => {
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const timeSpan = createMockedTimeSpan();
      timeSpan.hasPassed.mockReturnValue(false);
      const places = createPlaces([shop], timeSpan);

      const result = places.filter(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(result).toEqual([]);
    });

    it('Если с момента запоминания факта прошло не меньше laterThan, место проходит фильтр', () => {
      const memory = new Memory();
      memory.remember({
        type: 'placeTaken',
        details: { placeId: 'place-1' },
        rememberedAt: {
          day: 2,
          hours: 13,
          minutes: 30,
        },
      });
      const shop = createPlace({ id: 'place-1' });
      const timeSpan = createMockedTimeSpan();
      timeSpan.hasPassed.mockReturnValue(true);
      const places = createPlaces([shop], timeSpan);

      const result = places.filter(SHOP_QUERY, new NpcStateBuilder().withMemory(memory).build());

      expect(result).toEqual([shop]);
    });
  });
});
