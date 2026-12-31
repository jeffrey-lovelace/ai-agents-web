import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FORM_LOADING_TEXT } from '../../content/form-loading';
import { SITE_CONTENT } from '../../content/site-content';
import { ContactReason } from '../../content/site-content.model';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { TypedValuesRestorer } from '../../core/forms/restore-typed-values';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { Alert } from '../../shared/ui/alert/alert';
import { Button } from '../../shared/ui/button/button';
import { ContactApi } from './contact-api';
import { PrivacyLink } from '../../shared/ui/privacy-link/privacy-link';

type SubmissionState = 'editing' | 'sending' | 'sent';

@Component({
  selector: 'app-contact-form',
  imports: [PrivacyLink, Alert, Button, ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.css',
})
export class ContactForm {
  private readonly contactApi = inject(ContactApi);
  private readonly draftStore = inject(ContactDraftStore);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly funnel = inject(FunnelCounter);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly typedValuesRestorer = inject(TypedValuesRestorer);
  private startedAt = 0;

  protected readonly countStart = this.funnel.once('formStarted');

  protected readonly content = SITE_CONTENT.contact;
  protected readonly loadingText = FORM_LOADING_TEXT;
  protected readonly state = signal<SubmissionState>('editing');
  protected readonly errorMessage = signal<string | null>(null);

  /** False in the prerendered page: without JavaScript the form could not be sent. */
  protected readonly ready = signal(false);

  // Keep these limits in step with ContactRequest in the API.
  protected readonly form = this.formBuilder.group({
    name: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(2),
        Validators.maxLength(100),
      ],
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    company: ['', Validators.maxLength(120)],
    // Only the guide writes drafts, and its visitors have not bought yet.
    reason: [
      (this.draftStore.read() ? 'BeforeBuying' : '') as ContactReason | '',
      Validators.required,
    ],
    message: [
      this.draftStore.read()?.message ?? '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    website: [''],
  });

  constructor() {
    this.typedValuesRestorer.restore(this.form, this.host.nativeElement);
    this.form.controls.message.valueChanges.pipe(takeUntilDestroyed()).subscribe((message) => {
      this.draftStore.edit(message);
    });
    afterNextRender(() => {
      // A visitor with a draft started to write before, and may need only a moment here.
      this.startedAt = this.draftStore.read()?.startedAt ?? Date.now();
      this.ready.set(true);
    });
  }

  protected isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected submit(): void {
    if (this.state() === 'sending') {
      return;
    }

    this.errorMessage.set(null);
    this.form.markAllAsTouched();
    const { reason, ...fields } = this.form.getRawValue();
    if (this.form.invalid || !reason) {
      this.host.nativeElement.querySelector<HTMLElement>('.field__control.ng-invalid')?.focus();
      return;
    }

    // Also here, for what was typed before the page was ready.
    this.countStart();
    this.state.set('sending');
    this.contactApi
      .submit({
        ...fields,
        reason,
        company: fields.company || null,
        elapsedMilliseconds: Date.now() - this.startedAt,
      })
      .subscribe({
        next: () => {
          this.funnel.count('formSent');
          this.draftStore.clear();
          this.state.set('sent');
        },
        error: (error: unknown) => {
          this.funnel.count('formFailed');
          this.state.set('editing');
          this.errorMessage.set(this.describeError(error));
        },
      });
  }

  private describeError(error: unknown): string {
    const status = error instanceof HttpErrorResponse ? error.status : undefined;
    switch (status) {
      case 400:
        return $localize`Algún dato no es válido. Revisa los campos y vuelve a enviar.`;
      case 429:
        return $localize`Recibimos varios envíos seguidos. Espera unos minutos y vuelve a intentar.`;
      default:
        return $localize`No pudimos enviar tu mensaje. Tus datos siguen aquí: intenta otra vez en un momento.`;
    }
  }
}
