/**
 * API service layer.
 *
 * The app talks only to `sendChatMessage`, which delegates to the adapter for
 * the selected model. Swapping the mock for a real provider means implementing
 * an adapter with the same signature — no UI changes required.
 *
 * Adapter contract:
 *   send({ messages, signal, onToken }) -> Promise<string>
 *   - `messages`: [{ role: 'user' | 'assistant', content: string }]
 *   - `signal`:   AbortSignal to cancel generation
 *   - `onToken`:  called with the accumulated text as it streams in
 */

const CODE_REPLY = `Here's a clean way to do that in JavaScript:

\`\`\`js
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const onSearch = debounce((query) => {
  console.log('Searching for:', query);
}, 400);
\`\`\`

**How it works:**

1. Each call clears the previous timer, so rapid calls keep resetting it.
2. Only after \`delay\` ms of silence does the wrapped function run.
3. The \`...args\` spread preserves whatever arguments were passed last.

> Tip: use \`debounce\` for search inputs and \`throttle\` for scroll handlers — they solve different problems.`;

const TABLE_REPLY = `Great question! Here's a quick comparison:

| Approach | Best for | Trade-off |
| --- | --- | --- |
| Context API | App-wide state, low frequency | Re-renders consumers on change |
| Zustand | Medium apps, simple API | External dependency |
| Redux Toolkit | Large teams, devtools | More boilerplate |
| Local state | Component-only data | Prop drilling if shared |

For most portfolio-sized apps, **Context API + custom hooks** hits the sweet spot:

- No extra dependencies
- Easy to test
- Shows you understand React's primitives

Want me to sketch out a context setup for your use case?`;

const LIST_REPLY = `Here are the key things to focus on:

1. **Start with the data model.** Decide what a conversation and a message look like before writing UI.
2. **Keep components small.** If a file crosses ~150 lines, something probably wants to be extracted.
3. **Centralize side effects.** Local storage reads/writes belong in one hook, not scattered everywhere.
4. **Design empty states early.** They're the first thing users see, and the easiest thing to forget.

A few extras that make a big difference:

- Keyboard shortcuts (\`Ctrl+K\` search is a nice touch)
- Optimistic UI — show the user's message instantly
- Skeleton loaders instead of spinners

Anything specific you'd like me to expand on? I can go deeper on any of these with \`inline code\` examples.`;

const GENERAL_REPLIES = [
  `That's a thoughtful question. Let me break it down:

**The short answer** is that it depends on your constraints — but here's how I'd think about it.

First, consider what problem you're actually solving. Most complexity in software comes from solving problems you don't have yet. Start with the simplest thing that works, then iterate when real requirements show up.

Second, measure before optimizing. Intuition about performance is wrong often enough that profiling is always worth the ten minutes it takes.

Would you like me to go deeper on any part of this?`,
  `Interesting — here's my take.

There are usually two ways to approach this kind of problem:

1. **Top-down:** design the interface first, then implement toward it.
2. **Bottom-up:** build the primitives, then compose them.

In practice, the best results come from alternating between both: sketch the API you *wish* you had, build a rough version of the pieces, then reconcile.

> "Make it work, make it right, make it fast — in that order."

Let me know if you want a concrete example.`,
  `Good question! Here's a concise summary:

The core idea is **separation of concerns** — keep your data logic, presentation, and side effects in distinct layers so each one can change without breaking the others.

In a React app that typically means:

- **Services** handle external communication
- **Hooks** hold reusable stateful logic
- **Components** stay as close to pure rendering as possible

This is exactly the kind of structure that scales from a weekend project to a production app without a rewrite. Happy to elaborate on any layer!`,
];

function pickMockReply(prompt, seed) {
  const lower = prompt.toLowerCase();
  if (/(code|function|debounce|snippet|example|javascript|js\b|react)/.test(lower)) return CODE_REPLY;
  if (/(compare|table|vs\b|versus|difference|state management)/.test(lower)) return TABLE_REPLY;
  if (/(list|steps|tips|how (do|to)|advice|best practice)/.test(lower)) return LIST_REPLY;
  return GENERAL_REPLIES[seed % GENERAL_REPLIES.length];
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

/** Mock adapter — simulates network latency and token streaming. */
const mockAdapter = {
  async send({ messages, signal, onToken }) {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const reply = pickMockReply(lastUser?.content ?? '', messages.length);

    await wait(500 + Math.random() * 600, signal); // "thinking" latency

    const words = reply.split(/(?<=\s)/);
    let text = '';
    for (const word of words) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      text += word;
      onToken?.(text);
      await wait(12 + Math.random() * 30, signal);
    }
    return text;
  },
};

/** Placeholder adapters — wire real SDK calls here later. */
const notImplementedAdapter = (provider) => ({
  async send() {
    throw new Error(`${provider} integration is coming soon. Switch to another model to chat.`);
  },
});

const SYSTEM_PROMPT =
  'You are NovaChat, a helpful and concise AI assistant embedded in a portfolio demo app. ' +
  'Format code using fenced markdown code blocks with a language tag. Keep answers focused and well-structured.';

/**
 * Shared streaming client for OpenAI-compatible chat completion endpoints
 * (Groq, xAI, and most other providers all speak this same SSE format).
 */
async function streamOpenAICompatible({ url, apiKey, model, messages, signal, onToken, maxTokens = 800 }) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      stream: true,
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("We've hit the API rate limit. Please wait a moment and try again.");
    }
    const body = await response.text().catch(() => '');
    throw new Error(`Request failed (${response.status}): ${body.slice(0, 200) || response.statusText}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const data = trimmed.slice(5).trim();
      if (data === '[DONE]') continue;
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content;
        if (delta) {
          text += delta;
          onToken?.(text);
        }
      } catch {
        // Skip malformed SSE chunks (partial JSON at a stream boundary).
      }
    }
  }

  return text;
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const XAI_API_KEY = import.meta.env.VITE_XAI_API_KEY;

/** Groq — free-tier, no billing on file. Key ships in the client bundle for this static demo. */
const groqAdapter = {
  send(opts) {
    if (!GROQ_API_KEY) throw new Error('No Groq API key configured. Add VITE_GROQ_API_KEY and rebuild.');
    return streamOpenAICompatible({
      ...opts,
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: GROQ_API_KEY,
      model: 'llama-3.1-8b-instant',
      maxTokens: 1024,
    });
  },
};

/**
 * xAI (Grok) — prepaid/billed credits. Key ships in the client bundle for this static demo.
 * The "latest" model alias returned "Model not found" on this account; GET /v1/models
 * couldn't be checked either (account had no credits/license yet). Verify the correct
 * model id at https://console.x.ai once the account is funded, then update `model` below.
 */
const xaiAdapter = {
  send(opts) {
    if (!XAI_API_KEY) throw new Error('No xAI API key configured. Add VITE_XAI_API_KEY and rebuild.');
    return streamOpenAICompatible({
      ...opts,
      url: 'https://api.x.ai/v1/chat/completions',
      apiKey: XAI_API_KEY,
      model: 'grok-3-mini',
      maxTokens: 600, // capped to bound cost per request on a billed key
    });
  },
};

const ADAPTERS = {
  grok: xaiAdapter,
  'groq-llama': groqAdapter,
  'nova-pro': mockAdapter,
  'gpt-4o': notImplementedAdapter('OpenAI'),
  'claude-sonnet': notImplementedAdapter('Claude'),
  'gemini-pro': notImplementedAdapter('Gemini'),
};

export function sendChatMessage({ model = 'nova-pro', messages, signal, onToken }) {
  const adapter = ADAPTERS[model] ?? mockAdapter;
  return adapter.send({ messages, signal, onToken });
}
