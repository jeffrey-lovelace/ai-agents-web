import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE_CONTENT } from '../../content/site-content';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { Alert } from '../../shared/ui/alert/alert';
import { Button } from '../../shared/ui/button/button';
import { ContactApi } from './contact-api';
import { ContactRequest, PreferredContactTime } from './contact-request';

type SubmissionState = 'editing' | 'sending' | 'sent';

@Component({
  selector: 'app-contact-form',
  imports: [Alert, Button, ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.css',
})
export class ContactForm {
  private readonly contactApi = inject(ContactApi);
  private readonly draftStore = inject(ContactDraftStore);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private startedAt = 0;

  protected readonly content = SITE_CONTENT.contact;
  protected readonly state = signal<SubmissionState>('editing');
  protected readonly errorMessage = signal<string | null>(null);

  /** False in the prerendered page: without JavaScript the form could not be sent. */
  protected readonly ready = signal(false);
  protected readonly earliestDate = signal<string | null>(null);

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
    phone: ['', Validators.pattern(/^[0-9+()\s.-]{6,30}$/)],
    message: [
      this.draftStore.read()?.message ?? '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.minLength(10),
        Validators.maxLength(2000),
      ],
    ],
    preferredDate: [''],
    preferredTime: ['Any' as PreferredContactTime],
    website: [''],
  });

  constructor() {
    this.form.controls.message.valueChanges.pipe(takeUntilDestroyed()).subscribe((message) => {
      this.draftStore.edit(message);
    });
    afterNextRender(() => {
      const now = new Date();
      // A visitor with a draft started to write before, and may need only a moment here.
      this.startedAt = this.draftStore.read()?.startedAt ?? now.getTime();
      this.earliestDate.set(this.toLocalIsoDate(now));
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
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('.field__control.ng-invalid')?.focus();
      return;
    }

    this.state.set('sending');
    this.contactApi.submit(this.buildRequest()).subscribe({
      next: () => {
        this.draftStore.clear();
        this.state.set('sent');
      },
      error: (error: unknown) => {
        this.state.set('editing');
        this.errorMessage.set(this.describeError(error));
      },
    });
  }

  private buildRequest(): ContactRequest {
    const value = this.form.getRawValue();
    return {
      ...value,
      company: value.company || null,
      phone: value.phone || null,
      preferredDate: value.preferredDate || null,
      elapsedMilliseconds: Date.now() - this.startedAt,
    };
  }

  private describeError(error: unknown): string {
    const status = error instanceof HttpErrorResponse ? error.status : undefined;
    switch (status) {
      case 400:
        return 'Algún dato no es válido. Revisa los campos y vuelve a enviar.';
      case 429:
        return 'Recibimos varios envíos seguidos. Espera unos minutos y vuelve a intentar.';
      default:
        return 'No pudimos enviar tu solicitud. Tus datos siguen aquí: intenta otra vez en un momento.';
    }
  }

  private toLocalIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
}
