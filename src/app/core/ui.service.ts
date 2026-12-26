import { Injectable, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly theme = signal<Theme>(this.readTheme());
  readonly paletteOpen = signal(false);
  readonly toast = signal<string | null>(null);
  /** Flow the explorer should show (set from projects / palette). */
  readonly requestedFlow = signal<string | null>(null);
  readonly reducedMotion =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  private toastTimer?: ReturnType<typeof setTimeout>;

  toggleTheme(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.dataset['theme'] = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable */
    }
  }

  notify(message: string): void {
    this.toast.set(message);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2600);
  }

  async copy(text: string, done = 'Copied'): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notify(done);
    } catch {
      this.notify('Copy failed. Select the text and copy it manually.');
    }
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({
      behavior: this.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  showFlow(id: string): void {
    this.requestedFlow.set(id);
    this.scrollTo('flows');
  }

  private readTheme(): Theme {
    if (typeof document === 'undefined') return 'light';
    return (document.documentElement.dataset['theme'] as Theme) || 'light';
  }
}
