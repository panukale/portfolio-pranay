import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ScrollFx } from '../../shared/scroll-fx';
import { PROFILE } from '../../data/portfolio.data';

const TEXT =
  'Every one of them is checked, charged, routed, delivered and confirmed. When something breaks, it retries or takes another road. Nobody on the other end notices. That is the job.';

@Component({
  selector: 'app-statement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollFx, DecimalPipe],
  template: `
    <section class="pin" scrollFx="pin" (progress)="p.set($event)" aria-label="Scale">
      <div class="sticky wrap">
        <p class="num" aria-hidden="true">{{ count() | number }}</p>
        <p class="unit">requests a day, through systems I build and run.</p>
        <p class="words" [style.--n]="words.length">
          @for (w of words; track $index; let i = $index) {
            <span [style.--i]="i">{{ w }} </span>
          }
        </p>
        <span class="sr-only">{{ text }}</span>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .pin { height: 260vh; position: relative; }
    .sticky {
      position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; justify-content: center;
      gap: 1.2rem;
    }
    .num {
      font-family: var(--font-display); font-stretch: 125%; font-weight: 700; letter-spacing: -0.04em; line-height: .9;
      font-size: clamp(3.4rem, 1rem + 11vw, 11rem); font-variant-numeric: tabular-nums;
      background: linear-gradient(100deg, var(--ink) 30%, var(--signal) 50%, var(--ink) 70%);
      background-size: 300% 100%; background-position: calc(100% - var(--p, 1) * 100%) 0;
      -webkit-background-clip: text; background-clip: text; color: transparent;
      transform: scale(calc(0.92 + var(--p, 1) * 0.08)); transform-origin: left center;
    }
    .unit { color: var(--muted); font-size: var(--step-2); }
    .words {
      margin-top: 1.5rem; max-width: 30ch; font-family: var(--font-display); font-stretch: 110%; font-weight: 600;
      font-size: clamp(1.6rem, 1rem + 2.4vw, 3rem); line-height: 1.15; letter-spacing: -0.015em;
    }
    .words span {
      opacity: clamp(0.14, calc((var(--p, 1) * 1.5 - 0.25) * var(--n) - var(--i)), 1);
      transition: opacity .15s linear;
    }
    @media (max-width: 640px) { .pin { height: 220vh; } }
  `,
})
export class Statement {
  protected readonly text = TEXT;
  protected readonly words = TEXT.split(' ');
  protected readonly p = signal(0);
  protected readonly count = computed(() => {
    const k = Math.min(1, this.p() * 2.2);
    const eased = 1 - Math.pow(1 - k, 3);
    return Math.round((PROFILE.dailyRequests * eased) / 1000) * 1000;
  });
}
