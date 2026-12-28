import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ContactPage } from './contact-page';

describe('ContactPage', () => {
  it('puts the form before the frequent questions', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const fixture = TestBed.createComponent(ContactPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    const form = page.querySelector('app-contact-form') as Element;
    const questions = page.querySelector('app-frequent-questions') as Element;
    expect(form.compareDocumentPosition(questions)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
