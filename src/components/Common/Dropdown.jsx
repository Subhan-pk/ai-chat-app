import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cx } from '../../utils/helpers';

/**
 * Accessible dropdown menu. `trigger` receives ({ open, toggle }).
 * items: [{ id, label, description?, badge?, danger?, active?, onSelect }]
 */
export function Dropdown({ trigger, items, align = 'left', menuLabel = 'Menu' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={rootRef}>
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      <AnimatePresence>
        {open && (
          <motion.ul
            className={cx('dropdown__menu', `dropdown__menu--${align}`)}
            role="menu"
            aria-label={menuLabel}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
          >
            {items.map((item) => (
              <li key={item.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={cx(
                    'dropdown__item',
                    item.danger && 'dropdown__item--danger',
                    item.active && 'dropdown__item--active',
                  )}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                >
                  <span className="dropdown__item-main">
                    <span>{item.label}</span>
                    {item.description && <span className="dropdown__item-desc">{item.description}</span>}
                  </span>
                  {item.badge && <span className="dropdown__badge">{item.badge}</span>}
                  {item.active && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
