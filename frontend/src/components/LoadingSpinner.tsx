import React from 'react';
import { Spin, Empty } from 'antd';

/**
 * Loading Spinner Component
 * 
 * Features:
 * - Reusable Ant Design spinner
 * - Multiple size variants
 * - Custom tip text
 * - Full screen and inline modes
 * - Loading overlay
 */

interface LoadingSpinnerProps {
  /**
   * Whether the component is loading
   */
  loading?: boolean;
  
  /**
   * Size variant: small, default, large
   */
  size?: 'small' | 'default' | 'large';
  
  /**
   * Custom tip text
   */
  tip?: string;
  
  /**
   * Full screen mode
   */
  fullScreen?: boolean;
  
  /**
   * Show spinner inline with children
   */
  inline?: boolean;
  
  /**
   * Custom delay before showing (in ms)
   */
  delay?: number;
  
  /**
   * Children to display when not loading
   */
  children?: React.ReactNode;
}

/**
 * LoadingSpinner Component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  loading = false,
  size = 'default',
  tip,
  fullScreen = false,
  inline = false,
  delay = 0,
  children,
}) => {
  const [showSpinner, setShowSpinner] = React.useState(!loading);

  React.useEffect(() => {
    if (!loading) {
      setShowSpinner(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowSpinner(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [loading, delay]);

  if (fullScreen && loading) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          zIndex: 9999,
        }}
      >
        <Spin
          size={size}
          tip={tip || 'ローディング中...'}
          style={{ marginTop: '-50px' }}
        />
      </div>
    );
  }

  if (inline && loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '40px 20px',
          minHeight: '200px',
        }}
      >
        <Spin
          size={size}
          tip={tip || 'ローディング中...'}
        />
      </div>
    );
  }

  if (loading && showSpinner) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px',
        }}
      >
        <Spin
          size={size}
          tip={tip}
        />
      </div>
    );
  }

  if (loading && !showSpinner) {
    return null;
  }

  return <>{children}</>;
};

/**
 * Table Loading Skeleton
 */
export const TableLoadingSkeleton: React.FC<{
  rows?: number;
}> = ({ rows = 5 }) => {
  return (
    <div style={{ padding: '20px' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '10px',
            opacity: 0.6,
          }}
        >
          <div
            style={{
              flex: 1,
              height: '40px',
              backgroundColor: '#e0e0e0',
              borderRadius: '4px',
            }}
          />
          <div
            style={{
              flex: 1,
              height: '40px',
              backgroundColor: '#e0e0e0',
              borderRadius: '4px',
            }}
          />
          <div
            style={{
              flex: 1,
              height: '40px',
              backgroundColor: '#e0e0e0',
              borderRadius: '4px',
            }}
          />
        </div>
      ))}
    </div>
  );
};

/**
 * Empty State Component
 */
export const EmptyState: React.FC<{
  description?: string;
  message?: string;
}> = ({ description = 'データがありません', message }) => {
  return (
    <Empty
      description={description}
      style={{ padding: '40px 20px' }}
    >
      {message && <p>{message}</p>}
    </Empty>
  );
};

export default LoadingSpinner;
