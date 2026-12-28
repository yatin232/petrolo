import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}

function ErrorFallback() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center p-6 text-center">
      <h2 className="font-display text-2xl font-bold text-ink-900">Oops!</h2>
      <p className="mt-2 text-ink-600">Something went wrong while loading the page.</p>
      <Button className="mt-6" onClick={() => { window.location.href = '/'; }}>
        Return to Home
      </Button>
    </div>
  );
}
