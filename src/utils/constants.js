export const STORAGE_KEYS = {
  THEME: 'nova.theme',
  FONT_SIZE: 'nova.fontSize',
  CHATS: 'nova.chats',
  LAST_CHAT: 'nova.lastChat',
  MODEL: 'nova.model',
  SETTINGS: 'nova.settings',
};

export const AI_MODELS = [
  { id: 'nova-pro', name: 'Nova Pro', provider: 'Mock', badge: 'Default' },
  { id: 'grok', name: 'Grok', provider: 'xAI', badge: 'Needs credits' },
  { id: 'groq-llama', name: 'Llama 3.1 8B', provider: 'Groq', badge: 'Needs key' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', badge: 'Soon' },
  { id: 'claude-sonnet', name: 'Claude Sonnet', provider: 'Anthropic', badge: 'Soon' },
  { id: 'gemini-pro', name: 'Gemini Pro', provider: 'Google', badge: 'Soon' },
];

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const ACCEPTED_FILE_TYPES = [...ACCEPTED_IMAGE_TYPES, 'application/pdf'];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_ATTACHMENTS = 4;

// Images below this size are persisted as data URLs; larger ones keep metadata only.
export const MAX_PERSISTED_IMAGE_SIZE = 300 * 1024;

export const APP_INFO = {
  name: 'NovaChat',
  version: '1.0.0',
  developer: 'Subhan Qaiser',
  license: 'MIT',
};
