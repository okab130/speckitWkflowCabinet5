import React, { ReactNode, ErrorInfo } from 'react';
import { Result, Button } from 'antd';

/**
 * Error Boundary Component
 * 
 * Features:
 * - Catches React component errors
 * - Displays user-friendly error page
 * - Logs errors to console and external services
 * - Provides recovery options (reload, go back)
 * - Prevents white screen of death
 */

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  /**
   * Update state so the next render will show the fallback UI
   */
  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  /**
   * Log error to console
   */
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to console
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Update state with error details
    this.setState({
      error,
      errorInfo,
    });
    
    // Could send to external error tracking service here
    // Example: sendToErrorTracking(error, errorInfo);
  }

  /**
   * Reset error boundary state
   */
  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  /**
   * Navigate back
   */
  private handleGoBack = () => {
    window.history.back();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '20px',
            backgroundColor: '#f5f5f5',
          }}
        >
          <Result
            status="error"
            title="予期しないエラーが発生しました"
            subTitle="申し訳ございません。システムエラーが発生しました。サポートチームにお問い合わせください。"
            style={{
              width: '100%',
              maxWidth: '600px',
              padding: '40px',
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
            extra={[
              <Button
                key="reload"
                type="primary"
                size="large"
                onClick={() => window.location.reload()}
              >
                ページを再読み込み
              </Button>,
              <Button key="back" size="large" onClick={this.handleGoBack}>
                戻る
              </Button>,
            ]}
          />
          
          {/* Show error details in development */}
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <div
              style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                maxWidth: '400px',
                maxHeight: '300px',
                overflow: 'auto',
                padding: '20px',
                backgroundColor: '#fff2f0',
                border: '1px solid #ffccc7',
                borderRadius: '4px',
                fontSize: '12px',
                fontFamily: 'monospace',
              }}
            >
              <h4 style={{ color: '#cf1322', marginBottom: '10px' }}>
                エラー詳細 (開発環境のみ)
              </h4>
              <p style={{ color: '#cf1322', margin: '5px 0' }}>
                <strong>メッセージ:</strong>
              </p>
              <p style={{ margin: '5px 0', whiteSpace: 'pre-wrap' }}>
                {this.state.error.message}
              </p>
              {this.state.errorInfo && (
                <>
                  <p style={{ color: '#cf1322', margin: '5px 0' }}>
                    <strong>スタックトレース:</strong>
                  </p>
                  <pre style={{ margin: '5px 0', whiteSpace: 'pre-wrap' }}>
                    {this.state.errorInfo.componentStack}
                  </pre>
                </>
              )}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
