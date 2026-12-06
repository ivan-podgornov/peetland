import { assertCount } from '../assert-count';
import type { Item } from '../item';

import type { IItemDefinitionValidator, ItemDefinition } from './types';

export class ItemDefinitionValidator implements IItemDefinitionValidator {
  validate(item: Item, definition: ItemDefinition): void {
    const seen = new Set<Item>();
    for (const result of definition.disassembly) {
      if (result.item === item) {
        throw new Error(`Рецепт ${item} содержит исходный предмет`);
      }
      if (seen.has(result.item)) {
        throw new Error(`Предмет ${result.item} повторяется в рецепте ${item}`);
      }
      assertCount(result.count);
      seen.add(result.item);
    }
  }
}
