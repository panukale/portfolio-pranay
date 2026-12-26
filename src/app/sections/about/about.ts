import { ScrollFx, Tilt } from '../../shared/scroll-fx';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRANSLATIONS } from '../../data/portfolio.data';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx, Tilt],
  template: `
    <section class="section wrap about" aria-labelledby="about-title">
      <div class="intro">
        <figure [tilt]="10">
          <img src="images/pranay-profile.webp" alt="Pranay Kale in profile, smiling" width="773" height="527" loading="lazy" decoding="async" />
        </figure>
        <div>
          <h2 id="about-title">A mechanical engineer who moved into software</h2>
          <p>
            I studied machines first: gears, flow, loads and why parts fail. When I moved into Java,
            those ideas came with me. A thread pool behaves a lot like a gear train, and a retry
            engine is just failure analysis written in code.
          </p>
          <p>
            Today I work on the backend at Route Mobile, where a slow query or a missing retry shows up
            as millions of undelivered messages. That’s the kind of pressure I like designing for.
          </p>
        </div>
      </div>

      <div class="map reveal" scrollFx>
        <div class="map-head" aria-hidden="true"><span>In a machine</span><span></span><span>In a backend</span></div>
        @for (t of items; track t.mech) {
          <div class="pair">
            <b>{{ t.mech }}</b>
            <svg viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12 H112 M104 5 L114 12 L104 19" /><circle cx="60" cy="12" r="4" /></svg>
            <b>{{ t.soft }}</b>
            <p>{{ t.why }}</p>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .intro { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(2rem, 5vw, 4rem); align-items: center; }
    figure { margin: 0; position: relative; }
    figure::after {
      content: ''; position: absolute; inset: 14px -14px -14px 14px; border: 1px solid var(--line-strong); border-radius: var(--radius); z-index: -1;
    }
    img { width: 100%; height: auto; aspect-ratio: 773 / 527; object-fit: cover; border-radius: var(--radius); filter: saturate(.85); }
    h2 { font-size: var(--step-3); margin-bottom: 1.2rem; }
    .intro p { color: var(--muted); font-size: 1.08rem; max-width: 60ch; }
    .intro p + p { margin-top: 1rem; }
    .map { margin-top: clamp(3rem, 7vw, 5rem); border-top: 1px solid var(--line-strong); }
    .map-head, .pair {
      display: grid; grid-template-columns: minmax(0, 1fr) 120px minmax(0, 1fr) minmax(0, 2fr); gap: 1.5rem; align-items: center;
    }
    .map-head { padding: .7rem 0; color: var(--muted); font-size: .82rem; border-bottom: 1px solid var(--line); }
    .pair { padding: 1.1rem 0; border-bottom: 1px solid var(--line); }
    .pair b { font-family: var(--font-display); font-stretch: 110%; font-weight: 600; font-size: 1.1rem; }
    .pair b:first-child { color: var(--muted); }
    .pair p { color: var(--muted); font-size: .95rem; }
    svg path { fill: none; stroke: var(--wire); stroke-width: 1.5; }
    svg circle { fill: var(--signal); }
    @media (max-width: 860px) {
      .intro { grid-template-columns: 1fr; }
      .map-head { display: none; }
      .pair { grid-template-columns: auto 60px 1fr; gap: .8rem; }
      .pair p { grid-column: 1 / -1; }
    }
  `,
})
export class About {
  protected readonly items = TRANSLATIONS;
}
