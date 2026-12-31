// The browser keeps the conversation in memory and sends it whole with each message. Everything is written with
// textContent, so an answer or a message with HTML shows as plain text.
class Chat {
  #form = document.querySelector('#chat');
  #input = document.querySelector('#message');
  #log = document.querySelector('#messages');
  #status = document.querySelector('#status');
  #failure = document.querySelector('#failure');

  #conversation = null;
  #messages = [];
  #isWaiting = false;

  start() {
    this.#form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.#send();
    });
    this.#input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        this.#form.requestSubmit();
      }
    });
    document.querySelector('#restart').addEventListener('click', () => this.#restart());
  }

  async #send() {
    const text = this.#input.value.trim();
    if (this.#isWaiting || text === '') {
      return;
    }

    this.#setWaiting(true);
    this.#showFailure('');
    const message = { role: 'visitor', text };
    const bubble = this.#show(message);
    try {
      const answer = await this.#ask([...this.#messages, message]);
      const reply = { role: 'agent', text: answer.reply };
      this.#show(reply);
      this.#input.value = '';
      // Without a conversation the provider's filter stopped the turn, and it stays out of the history.
      if (answer.conversation) {
        this.#conversation = answer.conversation;
        this.#messages.push(message, reply);
      }
    } catch (error) {
      // What was typed stays in the field, to try again or copy it.
      bubble.remove();
      this.#showFailure(error instanceof Refusal ? error.message : this.#form.dataset.unavailable);
    } finally {
      this.#setWaiting(false);
      this.#input.focus();
    }
  }

  async #ask(messages) {
    const response = await fetch(this.#form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: this.#conversation, messages }),
    });
    const body = await response.json();
    if (!response.ok) {
      throw new Refusal(body.detail ?? this.#form.dataset.unavailable);
    }
    return body;
  }

  #restart() {
    if (this.#isWaiting) {
      return;
    }
    this.#conversation = null;
    this.#messages = [];
    this.#log.replaceChildren();
    this.#showFailure('');
    this.#input.focus();
  }

  #show({ role, text }) {
    const author = document.createElement('strong');
    author.textContent =
      role === 'visitor' ? this.#log.dataset.visitorName : this.#log.dataset.agentName;
    const content = document.createElement('p');
    content.textContent = text;
    const bubble = document.createElement('div');
    bubble.className = `message ${role}`;
    bubble.append(author, content);
    this.#log.append(bubble);
    this.#form.scrollIntoView({ block: 'end' });
    return bubble;
  }

  #setWaiting(isWaiting) {
    this.#isWaiting = isWaiting;
    // Read-only and not disabled, so the field keeps the focus and screen readers keep their place.
    this.#input.readOnly = isWaiting;
    this.#status.textContent = isWaiting ? this.#form.dataset.waiting : '';
  }

  #showFailure(text) {
    this.#failure.textContent = text;
    this.#failure.hidden = text === '';
  }
}

/** The server said why there is no answer, in the visitor's language. */
class Refusal extends Error {}

new Chat().start();
