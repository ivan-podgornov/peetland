import { Item } from '../item';
import { ItemTag } from '../item-tag';

import { ITEM_DEFINITIONS } from './constants';
import type { IItemCatalog, ItemCatalogDeps, ItemDefinition } from './types';
import { ItemDefinitionValidator } from './validator';

export class ItemCatalog implements IItemCatalog {
  constructor(deps: ItemCatalogDeps = {}) {
    const { validator = new ItemDefinitionValidator() } = deps;
    for (const item of Object.values(Item)) {
      validator.validate(item, ITEM_DEFINITIONS[item]);
    }
  }

  getDefinition(item: Item): ItemDefinition {
    return ITEM_DEFINITIONS[item];
  }

  getBasePrice(item: Item): number {
    return this.getDefinition(item).basePrice ?? 0;
  }

  hasTag(item: Item, tag: ItemTag): boolean {
    return tag in this.getDefinition(item).properties;
  }

  getItemsByTag(tag: ItemTag): Item[] {
    return Object.values(Item).filter((item) => this.hasTag(item, tag));
  }
}
