import React, { Component } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import 'leaflet/dist/leaflet.css';

class GlobalErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('CRITICAL REACT RENDER ERROR:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          backgroundColor: '#0B0B0B',
          color: '#FFFFFF',
          padding: '40px 20px',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <div style={{
            maxWidth: '800px',
            margin: '0 auto',
            backgroundColor: '#1E1E1E',
            borderRadius: '24px',
            padding: '32px',
            border: '1px solid rgba(214, 163, 74, 0.3)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
          }}>
            <h1 style={{ color: '#D6A34A', fontSize: '24px', marginBottom: '12px' }}>
              FoodWala Runtime Recovery Notice
            </h1>
            <p style={{ color: '#9CA3AF', marginBottom: '20px', fontSize: '14px' }}>
              An interface component encountered an error while mounting:
            </p>
            <pre style={{
              backgroundColor: '#111111',
              padding: '16px',
              borderRadius: '12px',
              color: '#F87171',
              fontSize: '13px',
              overflowX: 'auto',
              marginBottom: '20px'
            }}>
              {this.state.error?.toString()}
              {'\n'}
              {this.state.errorInfo?.componentStack}
            </pre>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              style={{
                backgroundColor: '#D6A34A',
                color: '#000000',
                fontWeight: 'bold',
                padding: '12px 24px',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Reset Session & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Global window error listener for unhandled rejections
window.addEventListener('error', (event) => {
  console.error('Unhandled Global Error:', event.error || event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise Rejection:', event.reason);
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </React.StrictMode>
);
