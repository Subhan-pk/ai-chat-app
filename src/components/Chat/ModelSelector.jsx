import { Dropdown } from '../Common/Dropdown';
import { useChat } from '../../context/ChatContext';
import { AI_MODELS } from '../../utils/constants';

export function ModelSelector() {
  const { model, setModel } = useChat();
  const current = AI_MODELS.find((m) => m.id === model) ?? AI_MODELS[0];

  return (
    <Dropdown
      menuLabel="Select AI model"
      items={AI_MODELS.map((m) => ({
        id: m.id,
        label: m.name,
        description: m.provider,
        badge: m.badge,
        active: m.id === model,
        onSelect: () => setModel(m.id),
      }))}
      trigger={({ open, toggle }) => (
        <button
          type="button"
          className="model-selector"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span className="model-selector__dot" aria-hidden="true" />
          {current.name}
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 0.15s' }}
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    />
  );
}
