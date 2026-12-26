import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { UiService } from './core/ui.service';
import { PROFILE } from './data/portfolio.data';
import { Icon } from './shared/icon';
import { Hero } from './sections/hero/hero';
import { Capabilities } from './sections/capabilities/capabilities';
import { FlowExplorer } from './sections/flow-explorer/flow-explorer';
import { Experience } from './sections/experience/experience';
import { Projects } from './sections/projects/projects';
import { About } from './sections/about/about';
import { Contact } from './sections/contact/contact';
import { CommandPalette } from './shared/command-palette';
import { Statement } from './sections/statement/statement';
import { Exploded } from './sections/exploded/exploded';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Hero, Statement, Exploded, Capabilities, FlowExplorer, Experience, Projects, About, Contact, CommandPalette],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(document:keydown)': 'onKey($event)',
  },
})
export class App {
  protected readonly ui = inject(UiService);
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();
  protected readonly menuOpen = signal(false);
  protected readonly active = signal('top');
  protected readonly scrolled = signal(false);
  protected readonly isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  protected readonly nav = [
    { id: 'capabilities', label: 'What I do' },
    { id: 'flows', label: 'How it works' },
    { id: 'experience', label: 'Experience' },
    { id: 'work', label: 'Projects' },
    { id: 'about', label: 'About' },
  ];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let raf = 0;
      const onScroll = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => this.spy());
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.spy();
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }

  protected go(id: string, event?: Event): void {
    event?.preventDefault();
    this.menuOpen.set(false);
    this.ui.scrollTo(id);
    history.replaceState(null, '', '#' + id);
  }

  protected onKey(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.ui.paletteOpen.update((v) => !v);
    } else if (e.key === 'Escape') {
      this.menuOpen.set(false);
    }
  }

  private spy(): void {
    this.scrolled.set(window.scrollY > 12);
    const line = window.innerHeight * 0.35;
    let current = 'top';
    for (const id of [...this.nav.map((n) => n.id), 'contact']) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) current = id;
    }
    this.active.set(current);
  }
}
