import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { useLocation } from "react-router-dom";

const button = "rounded-xl px-5 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

/** Catches a page that fails while drawing, so one broken page shows a message with a way on instead of leaving the
 *  whole site blank. Going to another address starts afresh. */
export function PageErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Boundary resetKey={pathname}>{children}</Boundary>;
}

type BoundaryProps = { children: ReactNode; resetKey: string };
type BoundaryState = { hasFailed: boolean };

// React only catches rendering errors in a class component's error lifecycle; there is no hook for it.
class Boundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasFailed: true };
  }

  // Only the failure is cleared on a new address. Remounting the pages instead (a key) would also throw away the
  // state of pages that step through addresses, such as the kana character pages' chosen study mode.
  componentDidUpdate(previous: BoundaryProps) {
    if (this.state.hasFailed && previous.resetKey !== this.props.resetKey) this.setState({ hasFailed: false });
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // The learner sees the message below; the details are for whoever investigates.
    console.error("A page failed to draw", error, info.componentStack);
  }

  render() {
    if (!this.state.hasFailed) return this.props.children;
    return <main role="alert" className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 p-8 text-center text-gray-900">
      <p aria-hidden="true" className="text-5xl">🌊</p>
      <h1 className="text-2xl font-black">This page hit rough water</h1>
      <p className="text-gray-600">Something went wrong while showing it. Your progress is saved. Try loading it again, or head back to the map.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => window.location.reload()} className={`${button} bg-emerald-600 text-white hover:bg-emerald-700`}>Try again</button>
        <a href="/" className={`${button} border border-gray-200 bg-white hover:bg-gray-50`}>Back to the map</a>
      </div>
    </main>;
  }
}
