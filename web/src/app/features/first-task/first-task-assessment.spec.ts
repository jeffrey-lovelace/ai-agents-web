import { FirstTaskAssessment, TaskAnswers } from './first-task-assessment';

const READY: TaskAnswers = { hoursPerWeek: 6, steps: 'same', information: 'digital' };

function assess(changes: Partial<TaskAnswers>): FirstTaskAssessment {
  return new FirstTaskAssessment({ ...READY, ...changes });
}

describe('FirstTaskAssessment', () => {
  it('recommends a frequent, stable and digital task', () => {
    const assessment = assess({});

    expect(assessment.result).toBe('goodFirst');
    expect(assessment.reasons).toEqual(['ready']);
    expect(assessment.hoursPerYear).toBe(312);
  });

  it('accepts one hour a week and rejects less', () => {
    expect(assess({ hoursPerWeek: 1 }).result).toBe('goodFirst');
    expect(assess({ hoursPerWeek: 0.5 })).toMatchObject({
      result: 'notYet',
      reasons: ['littleTime'],
      hoursPerYear: 26,
    });
  });

  it.each([
    [{ steps: 'mostly' }, ['someStepsChange']],
    [{ steps: 'varies' }, ['stepsChange']],
    [{ information: 'partly' }, ['partlyOnPaper']],
    [{ information: 'paper' }, ['onPaper']],
    [{ steps: 'mostly', information: 'paper' }, ['someStepsChange', 'onPaper']],
  ] as const)('asks for preparation with %o', (changes, reasons) => {
    const assessment = assess(changes);

    expect(assessment.result).toBe('needsPreparation');
    expect(assessment.reasons).toEqual(reasons);
  });

  it('does not recommend a task that always changes and lives on paper', () => {
    expect(assess({ hoursPerWeek: 40, steps: 'varies', information: 'paper' }).result).toBe(
      'notYet',
    );
  });
});
