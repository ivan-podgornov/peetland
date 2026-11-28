import type { AchieveAngleOptions, GoToCoordsOptions } from '@peetland/game';
import type { IGeometry } from '@peetland/geometry';
import { ParallelTask } from '@peetland/htn';
import type { ParallelTaskOptions, Task } from '@peetland/htn';
import type { NpcContext, NpcState } from '@peetland/npc';
import type { IRandom } from '@peetland/random';
import type { ITimer } from '@peetland/timings';

import { AchieveAngleTask } from './achieve-angle-task';
import { AddItemTask } from './add-item-task';
import type { AddItemTaskOptions } from './add-item-task';
import { AddictionsConsumeTask } from './addictions-consume-task';
import type { AddictionsConsumeTaskOptions } from './addictions-consume-task';
import { ApproachPlaceTask } from './approach-place-task';
import { DrinkTask } from './drink-task';
import { EatTask } from './eat-task';
import { EnsurePlaceFreeTask } from './ensure-place-free-task';
import type { EnsurePlaceFreeTaskOptions } from './ensure-place-free-task';
import { GoToCoordsTask } from './go-to-coords-task';
import { NeedsPerformTask } from './needs-perform-task';
import type { NeedsPerformTaskOptions } from './needs-perform-task';
import { PlayAnimationTask } from './play-animation-task';
import type { PlayAnimationTaskOptions } from './play-animation-task';
import { PsycheReactTask } from './psyche-react-task';
import type { PsycheReactTaskOptions } from './psyche-react-task';
import { PurchaseTask } from './purchase-task';
import { RememberFactTask } from './remember-fact-task';
import type { RememberFactTaskOptions } from './remember-fact-task';
import { RemoveItemTask } from './remove-item-task';
import type { RemoveItemTaskOptions } from './remove-item-task';
import { TryLuckTask } from './try-luck-task';
import type { TryLuckTaskOptions } from './try-luck-task';
import type {
  ApproachPlaceTaskOptions,
  DrinkTaskOptions,
  EatTaskOptions,
  INpcTaskFactory,
  NpcPrimitiveTask,
  PurchaseTaskOptions,
} from './types';

export type NpcTaskFactoryDeps = {
  geometry: IGeometry;
  random: IRandom;
  timer: ITimer;
};

export class NpcTaskFactory implements INpcTaskFactory {
  private readonly deps: NpcTaskFactoryDeps;

  constructor(deps: NpcTaskFactoryDeps) {
    this.deps = deps;
  }

  goToCoords(options: GoToCoordsOptions): NpcPrimitiveTask {
    return new GoToCoordsTask(options);
  }

  achieveAngle(options: AchieveAngleOptions): NpcPrimitiveTask {
    return new AchieveAngleTask(options, this.deps);
  }

  playAnimation(options: PlayAnimationTaskOptions): NpcPrimitiveTask {
    return new PlayAnimationTask(options);
  }

  addItem(options: AddItemTaskOptions): NpcPrimitiveTask {
    return new AddItemTask(options);
  }

  removeItem(options: RemoveItemTaskOptions): NpcPrimitiveTask {
    return new RemoveItemTask(options);
  }

  rememberFact(options: RememberFactTaskOptions): NpcPrimitiveTask {
    return new RememberFactTask(options);
  }

  ensurePlaceFree(options: EnsurePlaceFreeTaskOptions): NpcPrimitiveTask {
    const { geometry } = this.deps;

    return new EnsurePlaceFreeTask(options, { geometry });
  }

  psycheReact(options: PsycheReactTaskOptions): NpcPrimitiveTask {
    return new PsycheReactTask(options);
  }

  needsPerform(options: NeedsPerformTaskOptions): NpcPrimitiveTask {
    return new NeedsPerformTask(options);
  }

  addictionsConsume(options: AddictionsConsumeTaskOptions): NpcPrimitiveTask {
    return new AddictionsConsumeTask(options);
  }

  tryLuck(options: TryLuckTaskOptions): NpcPrimitiveTask {
    const { random, timer } = this.deps;

    return new TryLuckTask(options, {
      random,
      timer,
    });
  }

  parallel(options: ParallelTaskOptions<NpcState, NpcContext>): NpcPrimitiveTask {
    return new ParallelTask(options);
  }

  approachPlace(options: ApproachPlaceTaskOptions): Task<NpcState, NpcContext> {
    return new ApproachPlaceTask(options, { npcTaskFactory: this });
  }

  purchase(options: PurchaseTaskOptions): Task<NpcState, NpcContext> {
    return new PurchaseTask(options, { npcTaskFactory: this });
  }

  eat(options: EatTaskOptions): Task<NpcState, NpcContext> {
    return new EatTask(options, { npcTaskFactory: this });
  }

  drink(options: DrinkTaskOptions): Task<NpcState, NpcContext> {
    return new DrinkTask(options, { npcTaskFactory: this });
  }
}
