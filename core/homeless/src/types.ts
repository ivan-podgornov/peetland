import type { Task } from '@peetland/htn';
import type { NpcContext, NpcState } from '@peetland/npc';

type NpcTask = Task<NpcState, NpcContext>;

/**
 * Создаёт составные задачи бомжа. Через неё составные задачи собирают методы из других составных
 * задач, а примитивы берут у фабрики примитивов (см. INpcTaskFactory)
 */
export interface IHomelessTaskFactory {
  /** Сдать бутылки в ближайшей приёмке (см. SellBottlesTask) */
  sellBottles(): NpcTask;
  /** Копаться в случайной мусорке (см. DigThroughTrashTask) */
  digThroughTrash(): NpcTask;
  /** Попрошайничать у ближайшего места для попрошайничества (см. BegTask) */
  beg(): NpcTask;
}
