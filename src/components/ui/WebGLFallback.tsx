import { Component, type ErrorInfo, type ReactNode } from 'react';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';

interface WebGLFallbackProps {
  onOpenDossier: () => void;
}

export function WebGLFallbackView({ onOpenDossier }: WebGLFallbackProps) {
  const { profile } = PORTFOLIO_DATA;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(255,48,48,0.16),_#080a0f_65%)] p-6">
      <GlassPanel className="max-w-lg p-7 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ff5757]">
          3D Viewport Fallback
        </p>
        <h2 className="mt-2 font-display text-4xl tracking-tight text-white">
          {profile.fullName}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/75">
          Interactive WebGL rendering is unavailable on this device or browser
          session. You can still browse all portfolio sections, projects,
          certifications, and resume directly.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={onOpenDossier}>
            Open Portfolio Dossier
          </Button>
          <Button
            variant="secondary"
            href={profile.assets.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Resume
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
  onOpenDossier: () => void;
}

interface BoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D scene boundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallbackView onOpenDossier={this.props.onOpenDossier} />;
    }
    return this.props.children;
  }
}
