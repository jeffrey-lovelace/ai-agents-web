import { DemoQuestionStore } from './demo-question-store';

describe('DemoQuestionStore', () => {
  it('gives a chosen question once', () => {
    const store = new DemoQuestionStore();
    expect(store.take()).toBe('');

    store.choose('¿Cuánto cuesta una limpieza?');

    expect(store.take()).toBe('¿Cuánto cuesta una limpieza?');
    expect(store.take()).toBe('');
  });
});
