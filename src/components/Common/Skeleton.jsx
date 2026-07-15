import { memo } from 'react';
import { cx } from '../../utils/helpers';

export const Skeleton = memo(function Skeleton({ width, height = '1em', className, rounded }) {
  return (
    <span
      className={cx('skeleton', rounded && 'skeleton--rounded', className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
});

/** Placeholder for a chat exchange while content loads. */
export const MessageSkeleton = memo(function MessageSkeleton() {
  return (
    <div className="message-skeleton" aria-label="Loading messages" role="status">
      {[64, 88, 72].map((w, i) => (
        <div key={i} className={cx('message-skeleton__row', i % 2 === 0 && 'message-skeleton__row--right')}>
          <Skeleton rounded width="32px" height="32px" />
          <Skeleton width={`${w}%`} height="56px" />
        </div>
      ))}
    </div>
  );
});
