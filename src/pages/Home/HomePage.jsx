import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../../components/Common/Button';
import { APP_INFO } from '../../utils/constants';

const FEATURES = [
  {
    icon: '⚡',
    title: 'Instant conversations',
    text: 'Streamed responses with a polished typing experience, markdown rendering, and code blocks with one-click copy.',
  },
  {
    icon: '📎',
    title: 'Rich attachments',
    text: 'Drop in images or PDFs. Previews, validation, and upload states are handled for you.',
  },
  {
    icon: '🎨',
    title: 'Your theme, your pace',
    text: 'Dark, light, or system theme with adjustable font size — remembered between visits.',
  },
  {
    icon: '🔒',
    title: 'Private by design',
    text: 'Conversations live in your browser via local storage. Nothing leaves your device.',
  },
  {
    icon: '⌨️',
    title: 'Keyboard first',
    text: 'Ctrl+K to search chats, Ctrl+Shift+O for a new conversation. Fully keyboard navigable.',
  },
  {
    icon: '🔌',
    title: 'API ready',
    text: 'A clean adapter layer means plugging in OpenAI, Claude, or Gemini is a single file change.',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.08 } }),
};

export default function HomePage() {
  return (
    <div className="landing">
      <header className="landing__nav">
        <span className="landing__brand">
          <span className="landing__brand-mark" aria-hidden="true">✦</span>
          {APP_INFO.name}
        </span>
        <nav className="landing__nav-links" aria-label="Main navigation">
          <Link to="/settings" className="landing__nav-link">
            Settings
          </Link>
          <Link to="/chat">
            <Button variant="primary" size="sm">
              Open app
            </Button>
          </Link>
        </nav>
      </header>

      <main>
        <section className="landing__hero">
          <motion.div variants={fadeUp} initial="hidden" animate="visible">
            <span className="landing__badge">v{APP_INFO.version} · Frontend showcase</span>
            <h1 className="landing__title">
              Conversations that feel
              <span className="landing__title-accent"> effortless</span>
            </h1>
            <p className="landing__subtitle">
              A modern AI chat experience with streaming responses, rich markdown, file attachments,
              and a design system built for focus. All running entirely in your browser.
            </p>
            <div className="landing__cta">
              <Link to="/chat">
                <Button variant="primary" size="lg">
                  Start chatting →
                </Button>
              </Link>
              <a href="#features">
                <Button variant="secondary" size="lg">
                  Explore features
                </Button>
              </a>
            </div>
          </motion.div>

          <motion.div
            className="landing__preview"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            aria-hidden="true"
          >
            <div className="landing__preview-window">
              <div className="landing__preview-bar">
                <span /><span /><span />
              </div>
              <div className="landing__preview-chat">
                <div className="landing__preview-msg landing__preview-msg--user">
                  How do I structure a scalable React app?
                </div>
                <div className="landing__preview-msg landing__preview-msg--ai">
                  Great question! Start by separating concerns into three layers: <strong>services</strong> for
                  data, <strong>hooks</strong> for logic, and <strong>components</strong> for rendering…
                </div>
                <div className="landing__preview-typing">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section id="features" className="landing__features" aria-label="Features">
          {FEATURES.map((f, i) => (
            <motion.article
              key={f.title}
              className="feature-card"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              custom={i}
            >
              <span className="feature-card__icon" aria-hidden="true">{f.icon}</span>
              <h2 className="feature-card__title">{f.title}</h2>
              <p className="feature-card__text">{f.text}</p>
            </motion.article>
          ))}
        </section>
      </main>

      <footer className="landing__footer">
        <p>
          Built by {APP_INFO.developer} · {APP_INFO.license} License
        </p>
      </footer>
    </div>
  );
}
