import { TimeStateValidator } from './time-state-validator';
import type { ITimeSpan, TimeState } from './types';

/** Считает, сколько игрового времени прошло между двумя моментами, в том числе через полночь */
export class TimeSpan implements ITimeSpan {
  private static readonly MINUTES_PER_HOUR = 60;
  private static readonly MINUTES_PER_DAY = 24 * TimeSpan.MINUTES_PER_HOUR;

  private readonly validator = new TimeStateValidator();

  elapsedMinutes(from: TimeState, to: TimeState): number {
    return this.toMinutes(to) - this.toMinutes(from);
  }

  hasPassed(from: TimeState, to: TimeState, minutes: number): boolean {
    return this.elapsedMinutes(from, to) >= minutes;
  }

  /** Переводит момент в минуты от начала первого дня */
  private toMinutes(state: TimeState): number {
    this.validator.validate(state);

    const { day, hours, minutes } = state;

    return (day - 1) * TimeSpan.MINUTES_PER_DAY + hours * TimeSpan.MINUTES_PER_HOUR + minutes;
  }
}
