import type { IRandom, WeightedEntry } from './types';

/** Источник случайных чисел на Math.random */
export class Random implements IRandom {
  /**
   * Выбрасывает RangeError, если probability не число от 0 до 1
   * @inheritdoc
   */
  chance(probability: number): boolean {
    if (!(probability >= 0 && probability <= 1)) {
      throw new RangeError('Вероятность должна быть числом от 0 до 1');
    }

    // Math.random возвращает число из [0, 1), поэтому при 0 шанс не выпадает никогда, а при 1 — всегда
    return Math.random() < probability;
  }

  /**
   * Выбрасывает RangeError, если список пустой
   * @inheritdoc
   */
  pick<T>(items: readonly T[]): T {
    const item = items[Math.floor(Math.random() * items.length)];

    if (item === undefined) {
      throw new RangeError('Нельзя выбрать из пустого списка');
    }

    return item;
  }

  /**
   * Выбрасывает RangeError, если список пустой, вес не конечное неотрицательное число или все веса
   * нулевые
   * @inheritdoc
   */
  pickWeighted<T>(entries: readonly WeightedEntry<T>[]): T {
    this.assertEntries(entries);

    const weighted = entries.filter(({ weight }) => weight > 0);
    const first = weighted[0];

    if (!first) {
      throw new RangeError('Хотя бы один вес должен быть больше нуля');
    }

    const total = weighted.reduce((sum, { weight }) => sum + weight, 0);
    let roll = Math.random() * total;
    let last = first;

    for (const entry of weighted) {
      last = entry;
      roll -= entry.weight;

      if (roll < 0) {
        return entry.value;
      }
    }

    // Math.random меньше единицы, но из-за округления roll может не дойти до минуса ни на одном шаге.
    // Тогда случайное число попало на самый край, то есть выпал последний элемент с весом
    return last.value;
  }

  /** Выбрасывает RangeError, если список пуст или вес не конечное неотрицательное число */
  private assertEntries(entries: readonly WeightedEntry<unknown>[]): void {
    if (entries.length === 0) {
      throw new RangeError('Нельзя выбрать из пустого списка');
    }

    for (const { weight } of entries) {
      if (!Number.isFinite(weight) || weight < 0) {
        throw new RangeError(`Вес должен быть конечным неотрицательным числом, получено ${weight}`);
      }
    }
  }
}
