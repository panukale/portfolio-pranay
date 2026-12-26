import { ScrollFx } from '../../shared/scroll-fx';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { UiService } from '../../core/ui.service';
import { PROJECTS, Project } from '../../data/portfolio.data';
import { Icon } from '../../shared/icon';

type Filter = 'All' | Project['area'];

@Component({
  selector: 'app-projects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx, Icon],
  template: `
    <section class="section wrap" aria-labelledby="proj-title">
      <header class="head">
        <div class="section-head reveal" scrollFx>
          <h2 id="proj-title">Things I’ve shipped</h2>
          <p>Production systems at Route Mobile plus a few builds of my own. Ones with a diagram open in the explorer above.</p>
        </div>
        <div class="filters" role="group" aria-label="Filter projects">
          @for (f of filters; track f) {
            <button type="button" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">
              {{ f }} <span>{{ count(f) }}</span>
            </button>
          }
        </div>
      </header>

      <ul class="list">
        @for (p of shown(); track p.title) {
          <li>
            <span class="area">{{ p.area }}</span>
            <div class="main">
              <h3>{{ p.title }}</h3>
              <p>{{ p.blurb }}</p>
            </div>
            <div class="tags">
              @for (t of p.tags; track t) {
                <span class="chip">{{ t }}</span>
              }
            </div>
            <div class="act">
              @if (p.flowId) {
                <button type="button" class="btn" (click)="ui.showFlow(p.flowId)">
                  <app-icon name="flow" />See the flow
                </button>
              }
              @if (p.link) {
                <a class="btn" [href]="p.link" target="_blank" rel="noopener"><app-icon name="external" />Code</a>
              }
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    :host { display: block; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 1rem 2rem; margin-bottom: 2rem; }
    .head .section-head { margin: 0; }
    .filters { display: flex; flex-wrap: wrap; gap: .4rem; }
    .filters button {
      padding: .45rem .85rem; border: 1px solid var(--line); border-radius: 999px; background: transparent;
      color: var(--muted); font-size: .9rem; cursor: pointer; transition: all .2s;
    }
    .filters button span { margin-left: .3rem; font: 400 .75rem var(--font-mono); opacity: .8; }
    .filters button:hover { border-color: var(--line-strong); color: var(--ink); }
    .filters button[aria-pressed='true'] { background: var(--ink); border-color: var(--ink); color: var(--bg); }
    .list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line-strong); }
    .list li {
      display: grid; grid-template-columns: 6rem minmax(0, 1.6fr) minmax(0, 1fr) 10rem; gap: 1.5rem; align-items: center;
      padding: 1.35rem 0; border-bottom: 1px solid var(--line); animation: in .3s ease-out;
    }
    @keyframes in { from { opacity: 0; } }
    .area { color: var(--muted); font: 400 .8rem var(--font-mono); }
    h3 { font-size: var(--step-1); margin-bottom: .3rem; }
    .main p { color: var(--muted); }
    .tags { display: flex; flex-wrap: wrap; gap: .35rem; }
    .act { display: flex; justify-content: end; gap: .4rem; }
    .act .btn { min-height: 40px; padding: .45rem .8rem; font-size: .9rem; }
    @media (max-width: 900px) {
      .list li { grid-template-columns: 1fr; gap: .7rem; }
      .act { justify-content: start; }
    }
  `,
})
export class Projects {
  protected readonly ui = inject(UiService);
  protected readonly filters: Filter[] = ['All', 'Telecom', 'Platform', 'Web'];
  protected readonly filter = signal<Filter>('All');
  protected readonly shown = computed(() =>
    this.filter() === 'All' ? PROJECTS : PROJECTS.filter((p) => p.area === this.filter()),
  );
  protected count(f: Filter): number {
    return f === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.area === f).length;
  }
}
