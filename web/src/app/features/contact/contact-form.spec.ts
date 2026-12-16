import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactForm } from './contact-form';

const API_URL = 'https://api.example';

describe('ContactForm', () => {
  let fixture: ComponentFixture<ContactForm>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ContactForm);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    element.remove();
  });

  function fill(id: string, value: string): void {
    const control = element.querySelector<HTMLInputElement>(`#${id}`);
    if (!control) {
      throw new Error(`Missing field: ${id}`);
    }
    control.value = value;
    control.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();
  }

  async function submitValidForm(): Promise<void> {
    fill('name', 'Ana Rojas');
    fill('email', 'ana@example.com');
    fill('message', 'Quiero automatizar las citas.');
    await submit();
    http.expectOne('/app-config.json').flush({ apiBaseUrl: API_URL });
  }

  it('marks the invalid fields, focuses the first one and sends nothing', async () => {
    await submit();

    expect(element.querySelector('#name')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('#email-error')?.textContent).toContain('correo válido');
    expect(document.activeElement?.id).toBe('name');
  });

  it('sends the request to the configured API and confirms it', async () => {
    await submitValidForm();
    const call = http.expectOne(`${API_URL}/api/contact`);

    expect(call.request.method).toBe('POST');
    expect(call.request.body).toMatchObject({
      name: 'Ana Rojas',
      company: null,
      preferredDate: null,
      preferredTime: 'Any',
      website: '',
    });

    call.flush(null, { status: 202, statusText: 'Accepted' });
    await fixture.whenStable();
    expect(element.querySelector('[role=status]')?.textContent).toContain('Recibimos tu solicitud');
    expect(element.querySelector('form')).toBeNull();
  });

  it.each([
    [400, 'no es válido'],
    [429, 'Espera unos minutos'],
    [500, 'No pudimos enviar'],
  ])('explains a %i response and keeps the data', async (status, message) => {
    await submitValidForm();
    http.expectOne(`${API_URL}/api/contact`).flush(null, { status, statusText: 'Error' });
    await fixture.whenStable();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(message);
    expect(element.querySelector<HTMLInputElement>('#name')?.value).toBe('Ana Rojas');
  });
});
