import { allowedAnswer, matchQuestion } from './faq.mjs?v=preview-6';

const initialized = new WeakSet();

export function initAsk(root) {
  const thread = root.querySelector('#chat-thread');
  const form = root.querySelector('#ask-form');
  const input = root.querySelector('#question');
  if (!thread || !form || !input || initialized.has(form)) return;
  initialized.add(form);

  function message(speaker, body, className) {
    const turn = document.createElement('div');
    turn.className = 'chat-turn ' + className;
    const label = document.createElement('span');
    label.className = 'chat-speaker';
    label.textContent = speaker;
    const bubble = document.createElement('p');
    bubble.className = 'chat-bubble';
    bubble.textContent = body;
    turn.append(label, bubble);
    return turn;
  }

  function ask(text, suggestedTopic) {
    const question = text.trim();
    if (!question || question.length > input.maxLength) return;
    const topic = suggestedTopic ?? matchQuestion(question);
    thread.append(
      message('You', question, 'chat-user'),
      message('Portfolio FAQ', allowedAnswer(topic), 'chat-reply')
    );
    thread.scrollTop = thread.scrollHeight;
    input.value = '';
    input.focus({ preventScroll: true });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(input.value);
  });

  for (const button of root.querySelectorAll('.chat-suggestions button')) {
    button.addEventListener('click', () => ask(button.dataset.question, button.dataset.topic));
  }
}

initAsk(document);
