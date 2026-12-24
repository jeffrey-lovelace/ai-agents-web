import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { DemoChat } from './demo-chat';

describe('DemoChat with a question from another page', () => {
  it('writes it in the field, focuses the field and does not send it', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(DemoQuestionStore).choose(DEMO_CHAT_CONTENT.suggestions[1]);
    const fixture = TestBed.createComponent(DemoChat);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();

    const field = element.querySelector<HTMLTextAreaElement>('#demo-message');
    expect(field?.value).toBe(DEMO_CHAT_CONTENT.suggestions[1]);
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    TestBed.inject(HttpTestingController).expectNone(() => true);
    element.remove();
  });
});
