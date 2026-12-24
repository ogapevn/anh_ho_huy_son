import { Component } from 'react'
import type { ErrorInfo, PropsWithChildren } from 'react'

export class ErrorBoundary extends Component<PropsWithChildren, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Do not log form values or customer records from an error boundary.
  }
  render() {
    if (this.state.failed)
      return (
        <main className="container section">
          <div className="empty-state">
            <h1>Trang chưa tải được đầy đủ.</h1>
            <p>Kiểm tra kết nối và tải lại để tiếp tục.</p>
            <button type="button" className="button" onClick={() => window.location.reload()}>
              Tải lại trang
            </button>
            <a className="text-button" href="/">
              Về trang chủ
            </a>
          </div>
        </main>
      )
    return this.props.children
  }
}
