import React from 'react';
import { formatClock } from '../game/quests';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  title?: string;
  message?: string;
  elapsedSeconds?: number;
  characterName?: string;
  onPlayAgain?: () => void;
  resetKey?: string | number;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Safety boundary so unexpected errors in the ending animation, WebGL teardown,
 * or results overlay never collapse the app into a blank blue screen.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : null,
    };
  }

  public componentDidCatch(error: unknown): void {
    console.error('[ErrorBoundary]', error);
  }

  public componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  private handlePlayAgain = (): void => {
    this.setState({ hasError: false, errorMessage: null });
    if (this.props.onPlayAgain) {
      try {
        this.props.onPlayAgain();
        return;
      } catch {
        // Fall back to full page reload if state reset callback throws
      }
    }
    window.location.reload();
  };

  public render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.title ?? 'Veselé Vánoce!';
    const message =
      this.props.message ??
      'Závěrečnou 3D animaci se nepodařilo zobrazit, ale všechny úkoly byly úspěšně splněny.';
    const hasValidTime =
      typeof this.props.elapsedSeconds === 'number' &&
      Number.isFinite(this.props.elapsedSeconds) &&
      this.props.elapsedSeconds > 0;

    return (
      <div
        role="alertdialog"
        aria-modal="true"
        data-testid="error-boundary-fallback"
        className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#162238]/96 text-[#f7f0e2]"
      >
        <div
          className="w-full max-w-md rounded-xl p-6 text-center shadow-2xl"
          style={{
            backgroundColor: '#1c2b47',
            border: '1.5px solid rgba(240, 198, 108, 0.72)',
          }}
        >
          <h2
            className="text-2xl font-bold text-[#ffe699] mb-2"
            style={{ fontFamily: 'Fraunces, Georgia, serif' }}
          >
            {title}
          </h2>
          <p className="text-sm text-[#dce6f5] mb-4">{message}</p>

          {(hasValidTime || this.props.characterName) && (
            <div className="flex justify-center gap-4 mb-5 text-sm tabular-nums">
              {this.props.characterName && (
                <div className="rounded-lg px-3 py-2 bg-white/5 border border-white/10">
                  <div className="text-[11px] text-[#f1cc78]">Postava</div>
                  <div className="font-semibold text-[#f7f0e2]">{this.props.characterName}</div>
                </div>
              )}
              {hasValidTime && (
                <div className="rounded-lg px-3 py-2 bg-white/5 border border-white/10">
                  <div className="text-[11px] text-[#f1cc78]">Čas</div>
                  <div className="font-semibold text-[#f7f0e2]">
                    {formatClock(this.props.elapsedSeconds!)}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              data-testid="error-boundary-play-again"
              onClick={this.handlePlayAgain}
              className="w-full rounded-lg py-2.5 px-5 text-sm font-semibold cursor-pointer hover:brightness-110"
              style={{
                backgroundColor: '#b53235',
                color: '#fff8ea',
                border: '1.5px solid #f0c66c',
              }}
            >
              Hrát znovu
            </button>
          </div>
        </div>
      </div>
    );
  }
}
