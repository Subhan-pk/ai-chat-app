import { memo } from 'react';
import { cx } from '../../utils/helpers';

export const SettingsSection = memo(function SettingsSection({ title, description, children }) {
  return (
    <section className="settings-section">
      <div className="settings-section__intro">
        <h2 className="settings-section__title">{title}</h2>
        {description && <p className="settings-section__description">{description}</p>}
      </div>
      <div className="settings-section__body">{children}</div>
    </section>
  );
});

export const SettingsRow = memo(function SettingsRow({ label, hint, children, stacked }) {
  return (
    <div className={cx('settings-row', stacked && 'settings-row--stacked')}>
      <div className="settings-row__label">
        <span>{label}</span>
        {hint && <span className="settings-row__hint">{hint}</span>}
      </div>
      <div className="settings-row__control">{children}</div>
    </div>
  );
});

/** Segmented control used for theme / font-size choices. */
export const SegmentedControl = memo(function SegmentedControl({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          className={cx('segmented__option', value === opt.value && 'segmented__option--active')}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon && <span aria-hidden="true">{opt.icon}</span>}
          {opt.label}
        </button>
      ))}
    </div>
  );
});
