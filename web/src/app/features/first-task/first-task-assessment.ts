import { PackageId } from '../../core/pricing/package-catalog';

export type StepStability = 'same' | 'mostly' | 'varies';
export type DigitalState = 'digital' | 'partly' | 'paper';
export type AssessmentResult = 'goodFirst' | 'needsPreparation' | 'notYet';
export type AssessmentReason =
  'ready' | 'littleTime' | 'someStepsChange' | 'stepsChange' | 'partlyOnPaper' | 'onPaper';

export interface TaskAnswers {
  readonly hoursPerWeek: number;
  readonly steps: StepStability;
  readonly information: DigitalState;
}

/** The package that does each task of the guide. The other tasks have none. */
const PACKAGE_OF_TASK: Readonly<Record<string, PackageId>> = {
  enquiries: 'enquiry',
  appointments: 'appointment',
  invoices: 'documents',
};

export function packageForTask(task: string): PackageId | null {
  return PACKAGE_OF_TASK[task] ?? null;
}

const WEEKS_PER_YEAR = 52;
const MINIMUM_HOURS_PER_WEEK = 1;

/** Decides whether a task is a good one to automate first. The page shows these same rules to the visitor. */
export class FirstTaskAssessment {
  readonly result: AssessmentResult;
  readonly reasons: readonly AssessmentReason[];
  readonly hoursPerWeek: number;
  readonly hoursPerYear: number;

  constructor(private readonly answers: TaskAnswers) {
    this.hoursPerWeek = answers.hoursPerWeek;
    this.hoursPerYear = Math.round(answers.hoursPerWeek * WEEKS_PER_YEAR);
    this.reasons = this.findReasons();
    this.result = this.decide();
  }

  private decide(): AssessmentResult {
    const { steps, information } = this.answers;
    if (this.takesLittleTime || (steps === 'varies' && information === 'paper')) {
      return 'notYet';
    }
    return steps === 'same' && information === 'digital' ? 'goodFirst' : 'needsPreparation';
  }

  private findReasons(): readonly AssessmentReason[] {
    const { steps, information } = this.answers;
    const reasons: AssessmentReason[] = [];
    if (this.takesLittleTime) {
      reasons.push('littleTime');
    }
    if (steps !== 'same') {
      reasons.push(steps === 'varies' ? 'stepsChange' : 'someStepsChange');
    }
    if (information !== 'digital') {
      reasons.push(information === 'paper' ? 'onPaper' : 'partlyOnPaper');
    }
    return reasons.length > 0 ? reasons : ['ready'];
  }

  private get takesLittleTime(): boolean {
    return this.answers.hoursPerWeek < MINIMUM_HOURS_PER_WEEK;
  }
}
