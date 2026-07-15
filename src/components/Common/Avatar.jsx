import { memo } from 'react';
import { cx } from '../../utils/helpers';

export const Avatar = memo(function Avatar({ role = 'user', size = 'md' }) {
  const isAI = role === 'assistant';
  return (
    <div
      className={cx('avatar', `avatar--${size}`, isAI ? 'avatar--ai' : 'avatar--user')}
      aria-hidden="true"
    >
      {isAI ? (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4L12 2z" strokeLinejoin="round" />
        </svg>
      ) : (
        'S'
      )}
    </div>
  );
});
