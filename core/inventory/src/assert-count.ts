export function assertCount(count: number): void {
  if (!Number.isFinite(count) || count < 0) {
    throw new RangeError(
      `Количество должно быть конечным неотрицательным числом, получено ${count}`
    );
  }
}
