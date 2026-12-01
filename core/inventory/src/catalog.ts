import { Item } from './item';
import { ItemTag } from './item-tag';

/**
 * Полная таблица тегов: у каждого тега — тип значения. Тег-группа значения не имеет, а у
 * тега-свойства значение описывает свойство предмета. Какое значение несёт тег, решается здесь
 * и только здесь — потребители работают с каталогом, а не со значениями напрямую
 */
export type ItemProperties = {
  [ItemTag.Recyclable]: true;
  [ItemTag.Booze]: true;
  [ItemTag.Satiety]: number;
};

/** Описание предмета: как он называется и какие у него теги */
export type ItemDefinition = {
  /** Название предмета */
  readonly name: string;
  /** Цена покупки в магазине. У предмета, который нельзя купить, поля нет */
  readonly basePrice?: number;
  /** Теги предмета */
  readonly properties: Partial<ItemProperties>;
};

/**
 * Описания всех предметов. Значения зеркалят текущие сущности: сытость еды — `FOOD_SATIETY` в
 * `@peetland/needs`, цена покупки еды — `FOOD_PRICES` в `@peetland/needs-tasks`, цена покупки
 * пойла — `BOOZE_PRICE` в `@peetland/addictions-tasks`, виды предметов — `ItemClassifier`.
 * При переводе функционала на каталог эти сущности удалятся, и данные останутся только здесь
 */
const ITEM_DEFINITIONS: Record<Item, ItemDefinition> = {
  [Item.Money]: {
    name: 'Деньги',
    properties: {},
  },
  [Item.Bottles]: {
    name: 'Бутылки',
    properties: {
      [ItemTag.Recyclable]: true,
    },
  },
  [Item.Booze]: {
    name: 'Пойло',
    basePrice: 100,
    properties: {
      [ItemTag.Booze]: true,
    },
  },
  [Item.RomashkaLoaf]: {
    name: 'Батон «Ромашка»',
    basePrice: 80,
    properties: {
      [ItemTag.Satiety]: 60,
    },
  },
  [Item.SmilePizza]: {
    name: 'Пицца «Смайл»',
    basePrice: 120,
    properties: {
      [ItemTag.Satiety]: 100,
    },
  },
};

/** Каталог предметов */
export interface IItemCatalog {
  /** Возвращает описание предмета */
  getDefinition(item: Item): ItemDefinition;
  /** Возвращает цену покупки предмета в магазине. У предмета, который нельзя купить, — 0 */
  getPrice(item: Item): number;
  /** Возвращает, есть ли у предмета тег */
  hasTag(item: Item, tag: ItemTag): boolean;
  /** Возвращает все предметы каталога с тегом */
  getItemsByTag(tag: ItemTag): Item[];
}

/**
 * Каталог предметов: единое место, где описаны теги и свойства всех предметов. Под капотом —
 * константа с данными. Пока ничего не заменяет: функционал ещё работает на старых сущностях,
 * переход на каталог — отдельная задача
 */
export class ItemCatalog implements IItemCatalog {
  /** Возвращает описание предмета */
  getDefinition(item: Item): ItemDefinition {
    return ITEM_DEFINITIONS[item];
  }

  /** Возвращает цену покупки предмета в магазине. У предмета, который нельзя купить, — 0 */
  getPrice(item: Item): number {
    return this.getDefinition(item).basePrice ?? 0;
  }

  /** Возвращает, есть ли у предмета тег */
  hasTag(item: Item, tag: ItemTag): boolean {
    return tag in this.getDefinition(item).properties;
  }

  /** Возвращает все предметы каталога с тегом */
  getItemsByTag(tag: ItemTag): Item[] {
    return Object.values(Item).filter((item) => this.hasTag(item, tag));
  }
}
