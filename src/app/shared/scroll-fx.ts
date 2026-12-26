import {
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';

/**
 * Scroll-linked progress, Apple-style.
 * One passive scroll listener drives every registered element and writes `--p` (0 → 1).
 *
 *  mode 'view': 0 when the element's top enters the bottom of the viewport,
 *               1 when its bottom leaves the top.
 *  mode 'pin' : for tall sections with a sticky child. 0 when the section's top
 *               hits the viewport top, 1 when its bottom reaches the viewport bottom.
 */
@Injectable({ providedIn: 'root' })
export class ScrollFxService {
  private readonly items = new Set<ScrollFx>();
  private raf = 0;
  private listening = false;
  readonly reduced =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  add(item: ScrollFx): void {
    this.items.add(item);
    if (!this.listening) {
      this.listening = true;
      window.addEventListener('scroll', this.schedule, { passive: true });
      window.addEventListener('resize', this.schedule, { passive: true });
    }
    this.schedule();
  }

  remove(item: ScrollFx): void {
    this.items.delete(item);
  }

  private readonly schedule = (): void => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.update);
  };

  private readonly update = (): void => {
    const vh = window.innerHeight;
    for (const item of this.items) item.measure(vh);
  };
}

@Directive({ selector: '[scrollFx]' })
export class ScrollFx {
  readonly scrollFx = input<'view' | 'pin' | ''>('view');
  readonly progress = output<number>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly svc = inject(ScrollFxService);
  private last = -1;

  constructor() {
    afterNextRender(() => {
      if (this.svc.reduced) {
        this.set(1);
        return;
      }
      this.svc.add(this);
    });
    inject(DestroyRef).onDestroy(() => this.svc.remove(this));
  }

  measure(vh: number): void {
    const r = this.el.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
    let p: number;
    if (this.scrollFx() === 'pin') {
      const span = Math.max(1, r.height - vh);
      p = -r.top / span;
    } else {
      p = (vh - r.top) / (r.height + vh);
    }
    this.set(Math.min(1, Math.max(0, p)));
  }

  private set(p: number): void {
    const rounded = Math.round(p * 1000) / 1000;
    if (rounded === this.last) return;
    this.last = rounded;
    this.el.style.setProperty('--p', String(rounded));
    this.progress.emit(rounded);
  }
}

/** Pointer-follow 3D tilt for a single element. */
@Directive({
  selector: '[tilt]',
  host: {
    '(pointermove)': 'move($event)',
    '(pointerleave)': 'leave()',
    style: 'transition: transform .5s cubic-bezier(.2,.7,.2,1); transform-style: preserve-3d;',
  },
})
export class Tilt {
  readonly tilt = input(8);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly reduced = inject(ScrollFxService).reduced;

  protected move(e: PointerEvent): void {
    if (this.reduced || e.pointerType !== 'mouse') return;
    const r = this.el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const d = this.tilt();
    this.el.style.transform = `perspective(900px) rotateY(${x * d}deg) rotateX(${-y * d}deg)`;
  }

  protected leave(): void {
    this.el.style.transform = '';
  }
}
