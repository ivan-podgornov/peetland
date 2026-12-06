import type { Item } from '../item';
import { ItemTag } from '../item-tag';

/** Теги предметов и типы их значений: у тега-группы значения нет, у тега-свойства оно есть */
export type ItemProperties = {
  [ItemTag.Recyclable]: true;
  [ItemTag.Alcohol]: true;
  [ItemTag.Satiety]: number;
  [ItemTag.Book]: true;
};

type DisassemblyResult = Readonly<{ item: Item; count: number }>;

/** Описание предмета в каталоге */
export type ItemDefinition = Readonly<{
  name: string;
  /** Что получается при разборе одного экземпляра */
  disassembly: readonly DisassemblyResult[];
  /**
   * Базовая цена предмета: цена в магазине считается от неё и может быть выше. У предмета, который
   * нельзя купить, поля нет
   */
  basePrice?: number;
  /** Теги предмета */
  properties: Partial<ItemProperties>;
}>;

/** Каталог предметов: единое место, где описаны теги и свойства всех предметов */
export interface IItemCatalog {
  /** Возвращает описание предмета */
  getDefinition(item: Item): ItemDefinition;
  /** Возвращает базовую цену предмета. У предмета, который нельзя купить, — 0 */
  getBasePrice(item: Item): number;
  /** Возвращает, есть ли у предмета тег */
  hasTag(item: Item, tag: ItemTag): boolean;
  /** Возвращает все предметы каталога с тегом */
  getItemsByTag(tag: ItemTag): Item[];
}

export interface IItemDefinitionValidator {
  validateCount(count: number): void;
  validate(item: Item, definition: ItemDefinition): void;
}

export type ItemCatalogDeps = {
  validator?: IItemDefinitionValidator;
};
