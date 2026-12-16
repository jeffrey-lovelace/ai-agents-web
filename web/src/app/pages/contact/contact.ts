import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../contact/contact.service';
import { CONTACT } from '../../content/site-content';

type Status = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule],
  templateUrl: './contact.html',
})
export class Contact {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly contactService = inject(ContactService);
  private readonly startedAt = Date.now();

  protected readonly c = CONTACT;
  protected readonly status = signal<Status>('idle');

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    company: ['', [Validators.maxLength(150)]],
    phone: ['', [Validators.maxLength(30), Validators.pattern(/^[0-9+().\s-]*$/)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    // Honeypot: oculto para las personas; los bots suelen completarlo.
    website: [''],
  });

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.status.set('sending');
    this.contactService
      .send({ ...this.form.getRawValue(), elapsedMs: Date.now() - this.startedAt })
      .subscribe({
        next: () => {
          this.status.set('sent');
          this.form.reset();
        },
        error: () => this.status.set('error'),
      });
  }
}
