import type { Item } from '../item';

import type { IItemDefinitionValidator, ItemDefinition } from './types';

export class ItemDefinitionValidator implements IItemDefinitionValidator {
  validate(item: Item, definition: ItemDefinition): void {
    const seen = new Set<Item>();
    for (const result of definition.disassembly) {
      if (result.item === item) {
        throw new Error(`Рецепт разбора предмета ${item} содержит исходный предмет`);
      }
      if (seen.has(result.item)) {
        throw new Error(`Предмет ${result.item} повторяется в рецепте разбора предмета ${item}`);
      }
      this.validateCount(result.count);
      seen.add(result.item);
    }
  }

  validateCount(count: number): void {
    if (!Number.isFinite(count) || count < 0) {
      throw new RangeError(
        `Количество должно быть конечным неотрицательным числом, получено ${count}`
      );
    }
  }
}
