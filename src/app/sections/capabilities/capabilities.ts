import { ScrollFx } from '../../shared/scroll-fx';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CAPABILITIES } from '../../data/portfolio.data';

@Component({
  selector: 'app-capabilities',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx],
  template: `
    <section class="section wrap" aria-labelledby="cap-title">
      <header class="section-head reveal" scrollFx>
        <h2 id="cap-title">What I can build for your team</h2>
        <p>Six things I do in production every week, each backed by a system that’s running right now.</p>
      </header>

      <div class="spec" role="list">
        <div class="spec-head" aria-hidden="true">
          <span>Capability</span><span>What it means</span><span>Where it’s proven</span>
        </div>
        @for (c of items; track c.title) {
          <article class="row" role="listitem">
            <h3>{{ c.title }}</h3>
            <p class="detail">{{ c.detail }}</p>
            <div class="proof">
              <p>{{ c.proof }}</p>
              <div class="tools">
                @for (t of c.tools; track t) {
                  <span class="chip">{{ t }}</span>
                }
              </div>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .spec { border-top: 1px solid var(--line-strong); }
    .spec-head, .row {
      display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr) minmax(0, 1fr);
      gap: 2rem; padding: 1.5rem 0; border-bottom: 1px solid var(--line);
    }
    .spec-head { padding: 0.7rem 0; color: var(--muted); font-size: 0.82rem; }
    .row { transition: background-color .2s; }
    .row:hover { background: linear-gradient(90deg, color-mix(in srgb, var(--wire) 6%, transparent), transparent 70%); }
    h3 { font-size: var(--step-1); font-weight: 620; }
    .detail { color: var(--muted); }
    .proof p { font-weight: 500; margin-bottom: .7rem; }
    .tools { display: flex; flex-wrap: wrap; gap: .35rem; }
    @media (max-width: 860px) {
      .spec-head { display: none; }
      .row { grid-template-columns: 1fr; gap: .7rem; }
    }
  `,
})
export class Capabilities {
  protected readonly items = CAPABILITIES;
}
