import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { UiService } from '../core/ui.service';
import { FLOWS, PROFILE } from '../data/portfolio.data';

interface Command {
  label: string;
  group: string;
  run: () => void;
}

@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="scrim" (click)="close()"></div>
    <div class="panel" role="dialog" aria-modal="true" aria-label="Command menu">
      <input
        #search
        type="text"
        placeholder="Jump to a section, run a flow, copy email…"
        [value]="query()"
        (input)="query.set($any($event.target).value); index.set(0)"
        (keydown)="onKey($event)"
        aria-controls="cmd-list"
        [attr.aria-activedescendant]="'cmd-' + index()"
      />
      <ul id="cmd-list" role="listbox">
        @for (cmd of results(); track cmd.label; let i = $index) {
          <li
            [id]="'cmd-' + i"
            role="option"
            [attr.aria-selected]="i === index()"
            (mouseenter)="index.set(i)"
            (click)="exec(cmd)"
          >
            <span>{{ cmd.label }}</span>
            <small>{{ cmd.group }}</small>
          </li>
        } @empty {
          <li class="empty">No match. Try “flow”, “resume” or “email”.</li>
        }
      </ul>
      <p class="hint"><kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>Enter</kbd> to run, <kbd>Esc</kbd> to close</p>
    </div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 80; display: grid; justify-items: center; align-items: start; padding: 12vh 1rem 1rem; }
    .scrim { position: absolute; inset: 0; background: rgba(4, 12, 24, 0.6); backdrop-filter: blur(3px); }
    .panel { position: relative; width: min(560px, 100%); background: var(--bg-raise); border: 1px solid var(--line-strong);
      border-radius: 10px; box-shadow: var(--shadow); overflow: hidden; animation: pop .18s ease-out; }
    @keyframes pop { from { opacity: 0; transform: translateY(-6px) scale(.98); } }
    input { width: 100%; padding: 1.05rem 1.2rem; border: 0; border-bottom: 1px solid var(--line); background: transparent; font-size: 1.05rem; outline: none; }
    ul { list-style: none; margin: 0; padding: .4rem; max-height: 50vh; overflow: auto; }
    li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .65rem .8rem; border-radius: 6px; cursor: pointer; }
    li[aria-selected='true'] { background: color-mix(in srgb, var(--wire) 14%, transparent); }
    li small { color: var(--muted); font-size: .78rem; }
    .empty { color: var(--muted); cursor: default; }
    .hint { padding: .6rem 1rem; border-top: 1px solid var(--line); color: var(--muted); font-size: .78rem; }
    kbd { display: inline-block; padding: 0 .35rem; margin-right: .2rem; border: 1px solid var(--line); border-radius: 4px; font-size: .72rem; }
  `,
})
export class CommandPalette {
  private readonly ui = inject(UiService);
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('search');
  protected readonly query = signal('');
  protected readonly index = signal(0);

  private readonly commands: Command[] = [
    ...[
      ['top', 'Top of page'],
      ['capabilities', 'What I do'],
      ['flows', 'How it works'],
      ['experience', 'Experience'],
      ['work', 'Projects'],
      ['about', 'About'],
      ['contact', 'Contact'],
    ].map(([id, label]) => ({ label, group: 'Go to', run: () => this.ui.scrollTo(id) })),
    ...FLOWS.map((f) => ({ label: `Show the ${f.title} flow`, group: 'Flow', run: () => this.ui.showFlow(f.id) })),
    { label: 'Copy email address', group: 'Action', run: () => this.ui.copy(PROFILE.email, 'Email copied') },
    { label: 'Download résumé (PDF)', group: 'Action', run: () => this.open(PROFILE.resume, true) },
    { label: 'Open LinkedIn', group: 'Link', run: () => this.open(PROFILE.linkedin) },
    { label: 'Open GitHub', group: 'Link', run: () => this.open(PROFILE.github) },
    { label: 'Toggle light / dark theme', group: 'Action', run: () => this.ui.toggleTheme() },
  ];

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.commands;
    return this.commands.filter((c) => (c.label + ' ' + c.group).toLowerCase().includes(q));
  });

  constructor() {
    afterNextRender(() => this.input().nativeElement.focus());
  }

  protected onKey(e: KeyboardEvent): void {
    const n = this.results().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.index.update((i) => (i + 1) % Math.max(n, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.index.update((i) => (i - 1 + n) % Math.max(n, 1));
    } else if (e.key === 'Enter') {
      const cmd = this.results()[this.index()];
      if (cmd) this.exec(cmd);
    } else if (e.key === 'Escape') {
      this.close();
    }
  }

  protected exec(cmd: Command): void {
    this.close();
    cmd.run();
  }

  protected close(): void {
    this.ui.paletteOpen.set(false);
  }

  private open(url: string, download = false): void {
    const a = document.createElement('a');
    a.href = url;
    if (download) a.download = '';
    else {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    a.click();
  }
}
