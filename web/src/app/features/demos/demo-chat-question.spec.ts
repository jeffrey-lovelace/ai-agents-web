import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { DemoChat } from './demo-chat';

describe('DemoChat with a question from another page', () => {
  const scrolled: Element[] = [];
  let element: HTMLElement;

  beforeEach(async () => {
    // jsdom has no scrolling: record which element the page was scrolled to.
    HTMLElement.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(DemoQuestionStore).choose(DEMO_CHAT_CONTENT.suggestions[1]);
    const fixture = TestBed.createComponent(DemoChat);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  afterEach(() => {
    element.remove();
    scrolled.length = 0;
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  });

  it('writes it in the field and does not send it', () => {
    const field = element.querySelector<HTMLTextAreaElement>('#demo-message');
    expect(field?.value).toBe(DEMO_CHAT_CONTENT.suggestions[1]);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('lands on the notice, which comes before the field, without the suggestions between', async () => {
    const notice = element.querySelector('.notice') as HTMLElement;
    const field = element.querySelector('#demo-message') as HTMLElement;

    await vi.waitFor(() => expect(document.activeElement).toBe(notice));

    expect(scrolled).toEqual([notice]);
    expect(notice.textContent).toBe(DEMO_CHAT_CONTENT.notice);
    expect(notice.compareDocumentPosition(field)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(element.querySelector('.suggestions')).toBeNull();
  });
});
