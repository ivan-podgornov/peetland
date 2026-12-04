import { ItemId } from '../item-id';
import { ItemTag } from '../item-tag';

import { ITEM_DEFINITIONS } from './constants';
import type { IItemCatalog, ItemDefinition } from './types';

export class ItemCatalog implements IItemCatalog {
  getDefinition(id: ItemId): ItemDefinition {
    return {
      id,
      ...ITEM_DEFINITIONS[id],
    };
  }

  getBasePrice(item: ItemId): number {
    return ITEM_DEFINITIONS[item].basePrice ?? 0;
  }

  hasTag(item: ItemId, tag: ItemTag): boolean {
    return tag in ITEM_DEFINITIONS[item].properties;
  }

  getItemsByTag(tag: ItemTag): ItemId[] {
    return Object.values(ItemId).filter((item) => this.hasTag(item, tag));
  }
}
