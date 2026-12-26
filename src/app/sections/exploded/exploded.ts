import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ScrollFx } from '../../shared/scroll-fx';

const LAYERS = [
  { name: 'MySQL and Oracle', sub: 'record of truth', text: 'Every message, status and delivery report is stored here for reporting and reconciliation.' },
  { name: 'Redis', sub: 'fast path', text: 'Balances, queues and hot config live in memory so the request path never waits on disk.' },
  { name: 'Worker threads', sub: 'pooled, parallel', text: 'Tuned thread pools with pooled HTTP connections push messages out to operators in parallel.' },
  { name: 'Spring Boot API', sub: 'Tomcat nodes', text: 'Validates, authenticates and charges every request, then hands it to the router.' },
  { name: 'HAProxy', sub: 'load balancer', text: 'Spreads traffic across nodes and pulls unhealthy ones out of rotation automatically.' },
  { name: 'Clients and operators', sub: 'the edges', text: 'Banks, insurers and brands send traffic in. Jio, Vi, Airtel and BSNL carry it out.' },
];

@Component({
  selector: 'app-exploded',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx],
  template: `
    <section class="pin" scrollFx="pin" (progress)="p.set($event)" aria-labelledby="ex-title">
      <div class="sticky wrap">
        <div class="copy">
          <h2 id="ex-title">One system, taken apart</h2>
          <p class="lede">Mechanical drawings use an exploded view to show how an assembly fits together. Here is the same idea for a messaging backend. Keep scrolling.</p>
          <ol class="layers">
            @for (l of top; track l.name; let i = $index) {
              <li [class.on]="active() === i">
                <b>{{ l.name }}</b>
                <p>{{ l.text }}</p>
              </li>
            }
          </ol>
        </div>

        <div class="scene" aria-hidden="true">
          <div class="assembly">
            <div class="shadow"></div>
            @for (l of layers; track l.name; let i = $index) {
              <div class="plate" [style.--i]="i" [class.on]="active() === layers.length - 1 - i">
                <span class="pn">{{ l.name }}</span>
                <span class="ps">{{ l.sub }}</span>
                <i class="bolt b1"></i><i class="bolt b2"></i><i class="bolt b3"></i><i class="bolt b4"></i>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .pin { position: relative; height: 340vh; }
    .sticky {
      position: sticky; top: 0; height: 100vh; display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
      align-items: center; gap: 2rem;
    }
    h2 { font-size: var(--step-3); margin-bottom: 1rem; }
    .lede { color: var(--muted); font-size: 1.08rem; max-width: 40ch; margin-bottom: 1.6rem; }
    .layers { list-style: none; margin: 0; padding: 0; display: grid; gap: .15rem; }
    .layers li { padding: .55rem 0 .55rem 1rem; border-left: 2px solid var(--line); transition: border-color .3s; }
    .layers b { font-weight: 600; color: var(--muted); transition: color .3s; }
    .layers p { display: grid; grid-template-rows: 0fr; overflow: hidden; color: var(--muted); font-size: .95rem;
      max-height: 0; opacity: 0; transition: max-height .4s ease, opacity .3s ease, margin .3s; }
    .layers li.on { border-left-color: var(--signal); }
    .layers li.on b { color: var(--ink); }
    .layers li.on p { max-height: 5rem; opacity: 1; margin-top: .25rem; }

    .scene {
      --e: clamp(0, calc(var(--p, 1) * 1.7 - 0.1), 1);
      height: min(90vh, 760px); display: grid; place-items: center; perspective: 2400px;
    }
    .assembly {
      position: relative; width: 420px; height: 270px; transform-style: preserve-3d;
      transform: rotateX(58deg) rotateZ(calc(-42deg + var(--p, 1) * 26deg)) translateZ(-40px);
    }
    .plate, .shadow { position: absolute; inset: 0; border-radius: 10px; }
    .shadow {
      transform: translateZ(calc(-2.5 * (12px + var(--e) * 78px) - 30px));
      background: color-mix(in srgb, var(--ink) 30%, transparent); filter: blur(28px); opacity: .5;
    }
    .plate {
      transform: translateZ(calc((var(--i) - 2.5) * (12px + var(--e) * 78px)));
      background:
        linear-gradient(var(--grid-major) 1px, transparent 1px) 0 0 / 22px 22px,
        linear-gradient(90deg, var(--grid-major) 1px, transparent 1px) 0 0 / 22px 22px,
        color-mix(in srgb, var(--bg-raise) 97%, transparent);
      border: 1.5px solid var(--wire);
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--wire) 20%, transparent), 0 18px 40px -20px rgba(16, 35, 59, .45);
      padding: 1.1rem 1.3rem; display: flex; flex-direction: column; justify-content: flex-end;
      transition: border-color .3s, background-color .3s;
    }
    .plate.on { border-color: var(--signal); background-color: color-mix(in srgb, var(--signal) 14%, var(--bg-raise)); }
    .pn { font-family: var(--font-display); font-stretch: 112%; font-weight: 650; font-size: 1.5rem; color: var(--ink); }
    .ps { font: 400 .8rem var(--font-mono); color: var(--muted); }
    .bolt { position: absolute; width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid var(--wire); background: var(--bg); }
    .plate.on .bolt { border-color: var(--signal); }
    .b1 { top: 10px; left: 10px; } .b2 { top: 10px; right: 10px; } .b3 { bottom: 10px; right: 10px; } .b4 { top: 10px; left: 50%; }
    @media (max-width: 900px) {
      .pin { height: 300vh; }
      .sticky { grid-template-columns: 1fr; grid-template-rows: auto 1fr; align-content: start; gap: 0; padding-top: 80px; }
      .lede { display: none; }
      h2 { font-size: 1.6rem; margin-bottom: .6rem; }
      .scene { height: 52vh; }
      .assembly { width: 240px; height: 155px; }
      .plate { transform: translateZ(calc((var(--i) - 2.5) * (8px + var(--e) * 40px))); }
      .layers li:not(.on) { display: none; }
      .pn { font-size: 1rem; }
    }
  `,
})
export class Exploded {
  protected readonly layers = LAYERS;
  protected readonly top = [...LAYERS].reverse();
  protected readonly p = signal(0);
  protected readonly active = computed(() =>
    Math.max(0, Math.min(LAYERS.length - 1, Math.floor((this.p() - 0.08) * LAYERS.length * 1.15))),
  );
}
