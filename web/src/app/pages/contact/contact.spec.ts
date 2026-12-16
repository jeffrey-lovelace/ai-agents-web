import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function fill(el: HTMLElement, id: string, value: string) {
    const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('no envía si el formulario es inválido', async () => {
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    http.expectNone(() => true);
    expect(el.querySelectorAll('.field__error').length).toBeGreaterThan(0);
  });

  it('envía los datos a /api/contact y muestra el mensaje de éxito', async () => {
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    fill(el, 'name', 'Ana Pérez');
    fill(el, 'email', 'ana@example.com');
    fill(el, 'message', 'Quiero automatizar la agenda de turnos.');
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();

    const req = http.expectOne((r) => r.url.endsWith('/api/contact'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.email).toBe('ana@example.com');
    expect(req.request.body.website).toBe('');
    req.flush({ id: 'abc' }, { status: 202, statusText: 'Accepted' });
    await fixture.whenStable();
    expect(el.querySelector('[role=status]')?.textContent).toContain('Gracias');
  });
});
