import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page">
          <div className="error-page-card">
            <h1>Something went wrong</h1>
            <p>
              AfyaSure Assist ran into an unexpected error. Your saved session is still on this
              device — try reloading the page.
            </p>
            <button type="button" className="continue-btn" onClick={() => window.location.reload()}>
              Reload page
            </button>
            <button type="button" className="mini-btn" onClick={this.handleRetry}>
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
