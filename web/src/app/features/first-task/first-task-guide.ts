import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FORM_LOADING_TEXT } from '../../content/form-loading';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { TypedValuesRestorer } from '../../core/forms/restore-typed-values';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { Button } from '../../shared/ui/button/button';
import {
  DigitalState,
  FirstTaskAssessment,
  packageForTask,
  StepStability,
} from './first-task-assessment';
import { hoursPerWeekValidator, parseHoursPerWeek } from './hours-per-week';

@Component({
  selector: 'app-first-task-guide',
  imports: [Button, PageLinkPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './first-task-guide.html',
  styleUrl: './first-task-guide.css',
})
export class FirstTaskGuide {
  private readonly draftStore = inject(ContactDraftStore);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly typedValuesRestorer = inject(TypedValuesRestorer);
  private readonly injector = inject(Injector);
  private readonly funnel = inject(FunnelCounter);
  private readonly countFinish = this.funnel.once('guideFinished');
  /** The hours go into a message the visitor reads, so they use the decimal mark of the page: 0,5 or 0.5. */
  private readonly hoursFormat = new Intl.NumberFormat(inject(LOCALE_ID), {
    maximumFractionDigits: 2,
  });
  private shownAt = 0;

  protected readonly countStart = this.funnel.once('guideStarted');

  protected readonly content = SITE_CONTENT.firstTask;
  protected readonly loadingText = FORM_LOADING_TEXT;
  protected readonly assessment = signal<FirstTaskAssessment | null>(null);

  /** False in the prerendered page: the guide needs JavaScript. */
  protected readonly ready = signal(false);

  protected readonly form = this.formBuilder.group({
    task: ['', Validators.required],
    hoursPerWeek: ['', hoursPerWeekValidator],
    steps: ['' as StepStability | '', Validators.required],
    information: ['' as DigitalState | '', Validators.required],
  });

  constructor() {
    this.typedValuesRestorer.restore(this.form, this.host.nativeElement);
    afterNextRender(() => {
      this.shownAt = Date.now();
      this.ready.set(true);
    });
    // A result only describes the answers it came from.
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.assessment.set(null);
    });
  }

  /** The name of the package that does the chosen task, or null where none does. */
  protected packageName(): string | null {
    const id = packageForTask(this.form.controls.task.value);
    return id && PACKAGE_TEXTS[id].name;
  }

  protected isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected showResult(): void {
    this.form.markAllAsTouched();
    const { hoursPerWeek: typedHours, steps, information } = this.form.getRawValue();
    const hoursPerWeek = parseHoursPerWeek(typedHours);
    if (this.form.invalid || hoursPerWeek === null || steps === '' || information === '') {
      this.focusFirstInvalidField();
      return;
    }

    // Also here, for what was typed before the page was ready.
    this.countStart();
    this.countFinish();
    this.assessment.set(new FirstTaskAssessment({ hoursPerWeek, steps, information }));
    // Focus moves to the result, so screen readers announce it and the page scrolls to it.
    this.focusAfterRender('.result h2');
  }

  protected startAgain(): void {
    this.form.reset();
    this.focusAfterRender('#task');
  }

  protected prepareMessage(assessment: FirstTaskAssessment): void {
    this.draftStore.save({ message: this.writeMessage(assessment), startedAt: this.shownAt });
  }

  private writeMessage(assessment: FirstTaskAssessment): string {
    const { task, steps, information } = this.form.getRawValue();
    const { hoursPerWeek } = assessment;
    const { message, questions, results } = this.content;
    const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
      options.find((option) => option.value === value)?.label ?? '';

    return [
      `${message.task}: ${labelOf(questions.task.options, task)}`,
      `${message.hoursPerWeek}: ${this.hoursFormat.format(hoursPerWeek)}`,
      `${message.steps}: ${labelOf(questions.steps.options, steps)}`,
      `${message.information}: ${labelOf(questions.information.options, information)}`,
      `${message.result}: ${
        this.packageName() ? results[assessment.result].heading : this.content.noPackage.heading
      }`,
    ].join('\n');
  }

  private focusFirstInvalidField(): void {
    // Ask the form and not the CSS classes, which are late when Enter follows the last key.
    const invalid = Object.entries(this.form.controls).find(([, control]) => control.invalid);
    if (invalid) {
      this.focusAfterRender(`[formcontrolname="${invalid[0]}"]`);
    }
  }

  /** Waits for the render, so the error or the result is there when a screen reader arrives. */
  private focusAfterRender(selector: string): void {
    afterNextRender(
      () => {
        this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus();
      },
      { injector: this.injector },
    );
  }
}
