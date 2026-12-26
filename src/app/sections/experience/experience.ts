import { ScrollFx } from '../../shared/scroll-fx';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TIMELINE } from '../../data/portfolio.data';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx],
  template: `
    <section class="section wrap" aria-labelledby="exp-title">
      <header class="section-head reveal" scrollFx>
        <h2 id="exp-title">Where I’ve done it</h2>
        <p>From machine design to message routing, most recent first.</p>
      </header>

      <ol class="timeline">
        @for (m of items; track m.title; let first = $first) {
          <li [class.now]="first">
            <p class="when">{{ m.when }}</p>
            <div class="body">
              <h3>{{ m.title }}</h3>
              <p class="where">{{ m.where }}</p>
              <ul>
                @for (p of m.points; track p) {
                  <li>{{ p }}</li>
                }
              </ul>
            </div>
          </li>
        }
      </ol>
    </section>
  `,
  styles: `
    :host { display: block; }
    .timeline { list-style: none; margin: 0; padding: 0; }
    .timeline > li {
      position: relative; display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: 2.5rem;
      padding-bottom: 2.6rem;
    }
    .timeline > li::before {
      content: ''; position: absolute; left: calc(11rem + 1.25rem - 0.5px); top: .55rem; bottom: 0;
      width: 1px; background: var(--line-strong);
    }
    .timeline > li:last-child::before { bottom: auto; height: 1rem; }
    .timeline > li::after {
      content: ''; position: absolute; left: calc(11rem + 1.25rem - 6px); top: .45rem;
      width: 12px; height: 12px; border-radius: 50%; background: var(--bg); border: 2px solid var(--wire);
    }
    .timeline > li.now::after { background: var(--signal); border-color: var(--signal); box-shadow: 0 0 0 5px color-mix(in srgb, var(--signal) 22%, transparent); }
    .when { color: var(--muted); font: 500 .9rem/1.6 var(--font-mono); text-align: right; padding-top: .1rem; }
    .body { padding-left: .25rem; max-width: 46rem; }
    h3 { font-size: var(--step-2); }
    .where { color: var(--muted); margin: .35rem 0 .9rem; }
    ul { margin: 0; padding-left: 1.1rem; display: grid; gap: .4rem; }
    ul li::marker { color: var(--wire); }
    @media (max-width: 700px) {
      .timeline > li { grid-template-columns: 1fr; gap: .3rem; padding-left: 1.8rem; }
      .timeline > li::before { left: 5.5px; }
      .timeline > li::after { left: 0; }
      .when { text-align: left; }
    }
  `,
})
export class Experience {
  protected readonly items = TIMELINE;
}
