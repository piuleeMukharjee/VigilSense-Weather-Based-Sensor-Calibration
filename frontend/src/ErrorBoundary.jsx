import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    this.setState({ error, info })
    // eslint-disable-next-line no-console
    console.error('Captured error in ErrorBoundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, color: '#fff', background: '#7a1f1f', minHeight: '100vh' }}>
          <h1>Application error</h1>
          <p>{this.state.error?.toString()}</p>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>{this.state.info?.componentStack}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
