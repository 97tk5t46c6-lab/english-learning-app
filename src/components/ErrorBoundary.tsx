import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  handleClearAndReset = () => {
    localStorage.clear();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="app" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: 20 }}>
          <h2>发生了错误</h2>
          <p style={{ color: '#999', marginBottom: 24 }}>应用遇到了意外错误。这可能是数据异常导致的。</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="confirm-btn" onClick={this.handleReset}>
              重试
            </button>
            <button className="modal-btn confirm" onClick={this.handleClearAndReset} style={{ background: '#e74c3c' }}>
              清除数据并重试
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
