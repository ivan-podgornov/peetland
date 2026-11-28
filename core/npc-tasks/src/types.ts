import type { AchieveAngleOptions, GoToCoordsOptions } from '@peetland/game';
import type { ParallelTaskOptions, PrimitiveTask, Task } from '@peetland/htn';
import type { Booze, Food, Item } from '@peetland/inventory';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { PlaceData } from '@peetland/places';

import type { AddItemTaskOptions } from './add-item-task';
import type { AddictionsConsumeTaskOptions } from './addictions-consume-task';
import type { EnsurePlaceFreeTaskOptions } from './ensure-place-free-task';
import type { NeedsPerformTaskOptions } from './needs-perform-task';
import type { PlayAnimationTaskOptions } from './play-animation-task';
import type { PsycheReactTaskOptions } from './psyche-react-task';
import type { RememberFactTaskOptions } from './remember-fact-task';
import type { RemoveItemTaskOptions } from './remove-item-task';
import type { TryLuckTaskOptions } from './try-luck-task';

export type NpcPrimitiveTask = PrimitiveTask<NpcState, NpcContext>;

/** Создаёт задачи, которые нужны любому NPC. Через неё составные задачи собирают свои методы */
export interface INpcTaskFactory {
  /** Идти к координатам (см. GoToCoordsTask) */
  goToCoords(options: GoToCoordsOptions): NpcPrimitiveTask;
  /** Повернуться на угол (см. AchieveAngleTask) */
  achieveAngle(options: AchieveAngleOptions): NpcPrimitiveTask;
  /** Проиграть анимацию (см. PlayAnimationTask) */
  playAnimation(options: PlayAnimationTaskOptions): NpcPrimitiveTask;
  /** Добавить предмет в инвентарь (см. AddItemTask) */
  addItem(options: AddItemTaskOptions): NpcPrimitiveTask;
  /** Отнять предмет из инвентаря (см. RemoveItemTask) */
  removeItem(options: RemoveItemTaskOptions): NpcPrimitiveTask;
  /** Запомнить факт в память NPC (см. RememberFactTask) */
  rememberFact(options: RememberFactTaskOptions): NpcPrimitiveTask;
  /** Убедиться, что место свободно (см. EnsurePlaceFreeTask) */
  ensurePlaceFree(options: EnsurePlaceFreeTaskOptions): NpcPrimitiveTask;
  /** Подойти к месту, если оно свободно (см. ApproachPlaceTask) */
  approachPlace(options: ApproachPlaceTaskOptions): Task<NpcState, NpcContext>;
  /** Сообщить психике о поступке (см. PsycheReactTask) */
  psycheReact(options: PsycheReactTaskOptions): NpcPrimitiveTask;
  /** Сообщить потребностям о занятии (см. NeedsPerformTask) */
  needsPerform(options: NeedsPerformTaskOptions): NpcPrimitiveTask;
  /** Сообщить зависимостям об употреблении (см. AddictionsConsumeTask) */
  addictionsConsume(options: AddictionsConsumeTaskOptions): NpcPrimitiveTask;
  /** Пытать удачу, пока не повезёт (см. TryLuckTask) */
  tryLuck(options: TryLuckTaskOptions): NpcPrimitiveTask;
  /** Выполнять основную задачу и одновременно с ней фоновую (см. ParallelTask) */
  parallel(options: ParallelTaskOptions<NpcState, NpcContext>): NpcPrimitiveTask;
  /** Купить предмет там, где NPC стоит (см. PurchaseTask) */
  purchase(options: PurchaseTaskOptions): Task<NpcState, NpcContext>;
  /** Съесть еду из инвентаря там, где NPC стоит (см. EatTask) */
  eat(options: EatTaskOptions): Task<NpcState, NpcContext>;
  /** Выпить пойло из инвентаря там, где NPC стоит (см. DrinkTask) */
  drink(options: DrinkTaskOptions): Task<NpcState, NpcContext>;
}

/** Опции подхода к месту: финальный радиус — как у goToCoords, координаты, идентификатор и угол берутся из места */
export type ApproachPlaceTaskOptions = Omit<GoToCoordsOptions, 'coords'> & {
  /** Место, к которому нужно подойти */
  place: PlaceData;
  /** На каком расстоянии от места начинается проверка свободности, в метрах */
  approachRadius: number;
  /** На каком расстоянии от места проверка свободности повторяется, в метрах */
  confirmRadius: number;
  /** Допустимое отклонение от угла места, при котором можно считать, что NPC повернулся, в градусах */
  facingTolerance: number;
};

export type PurchaseTaskOptions = {
  /** Какой предмет купить */
  item: Exclude<Item, Item.Money>;
  /** Сколько предмета купить */
  count: number;
  /** Сколько заплатить, в долларах */
  price: number;
};

export type EatTaskOptions = {
  /** Что съесть */
  food: Food;
};

export type DrinkTaskOptions = {
  /** Что выпить */
  booze: Booze;
};
