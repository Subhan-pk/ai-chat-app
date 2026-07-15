# NovaChat — AI Chat Application

A modern, ChatGPT-style AI chat application built as a frontend portfolio project. Streaming responses, rich markdown, file attachments, theming, and a clean API-ready architecture — all running entirely in the browser with no backend.

## Features

- **ChatGPT-style chat** — multiple conversations, streamed responses with a live cursor, stop generation, typing indicator, auto-scroll that respects manual scrolling
- **Markdown rendering** — code blocks with language label + copy button, tables, lists, quotes, inline code (react-markdown + GFM)
- **Sidebar** — new chat, date-grouped history, rename inline, delete with confirmation, active highlight, mobile drawer with backdrop
- **Attachments** — image (PNG/JPG/WEBP) and PDF upload with previews, validation, drag & drop, remove
- **Search** — `Ctrl+K` searches conversation titles and message content
- **Keyboard shortcuts** — `Ctrl+K` search, `Ctrl+Shift+O` new chat, `Enter` send / `Shift+Enter` newline
- **Settings page** — theme (dark / light / system), font size, clear history, clear storage, JSON export, model selector, about section
- **Theming** — CSS variables, persisted to local storage, respects `prefers-color-scheme` and `prefers-reduced-motion`
- **Landing page** — hero with animated app preview, feature grid, polished 404
- **Toasts** — feedback for copy, delete, theme changes, and upload errors
- **API-ready** — `services/api.js` uses an adapter pattern; swapping the mock for OpenAI / Claude / Gemini is a single-file change

## Tech stack

React 19 · Vite · React Router · Context API · Framer Motion · react-markdown · plain CSS with design tokens

## Getting started

```bash
npm install
npm run dev       # start dev server
npm run build     # production build
npm run preview   # serve the production build
```

## Architecture

```text
src/
  components/     # Sidebar, Chat, Message, Settings, Upload, Common (Button, Modal, …)
  pages/          # Home (landing), Chat, Settings, NotFound — lazy-loaded routes
  context/        # ThemeContext, ChatContext, ToastContext
  hooks/          # useLocalStorage, useAutoScroll, useUpload, useTheme, useChat
  services/       # api.js — mock adapter + placeholders for real providers
  utils/          # constants, helpers
  styles/         # design system (CSS variables, both themes)
  routes/         # route table with Suspense code splitting
```

**State** lives in three contexts (theme, chat, toasts) backed by a `useLocalStorage` hook, so conversations, preferences, and the last-open chat survive reloads. **Messages stream** through an `onToken` callback from the service layer into the active conversation, with `AbortController` powering the stop button.

### Plugging in a real AI provider

Implement the adapter contract in `src/services/api.js`:

```js
send({ messages, signal, onToken }) => Promise<string>
```

and register it in the `ADAPTERS` map. The UI (streaming, stop, errors) works unchanged.

## Author

**Subhan Qaiser** — MIT License
