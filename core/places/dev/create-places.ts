import { Geometry } from '@peetland/geometry';
import { TimeSpan } from '@peetland/timings';
import type { ITimeSpan } from '@peetland/timings';

import type { PlaceData } from '../src';
import { Places } from '../src/places';

/** Создаёт места с настоящей геометрией и интервалом времени */
export function createPlaces(
  places: readonly PlaceData[],
  timeSpan: ITimeSpan = new TimeSpan()
): Places {
  return new Places(
    { places },
    {
      geometry: new Geometry(),
      timeSpan,
    }
  );
}
