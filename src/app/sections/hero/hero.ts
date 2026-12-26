import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { UiService } from '../../core/ui.service';
import { PROFILE } from '../../data/portfolio.data';
import { Icon } from '../../shared/icon';
import { ScrollFx } from '../../shared/scroll-fx';

interface LogLine {
  id: number;
  time: string;
  msg: string;
  op: string;
  status: 'DELIVRD' | 'ACK' | 'RETRY' | 'FALLBACK';
  ms: number;
}

const OPS = ['Jio', 'Vi', 'Airtel', 'BSNL'];

/** Outline of a spur gear as an SVG path, centred on 0,0. */
function gear(r: number, teeth: number, depth: number): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const seq: [number, number][] = [
      [a, r - depth],
      [a + step * 0.12, r],
      [a + step * 0.42, r],
      [a + step * 0.54, r - depth],
    ];
    for (const [ang, rad] of seq) pts.push(`${(Math.cos(ang) * rad).toFixed(1)} ${(Math.sin(ang) * rad).toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, DecimalPipe, ScrollFx],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {
  protected readonly ui = inject(UiService);
  protected readonly profile = PROFILE;
  protected readonly perSecond = PROFILE.dailyRequests / 86_400;

  protected readonly stages = [
    { x: 100, label: 'Client app', sub: 'POST /send' },
    { x: 335, label: 'REST API', sub: 'Spring Boot' },
    { x: 570, label: 'Router', sub: 'credit + rules' },
    { x: 805, label: 'SMPP box', sub: 'Kannel bind' },
    { x: 1040, label: 'Operator', sub: 'Jio, Vi, Airtel' },
  ];
  protected readonly wires = [
    { x1: 175, x2: 260, label: 'HTTPS' },
    { x1: 410, x2: 495, label: 'Redis' },
    { x1: 645, x2: 730, label: 'URL' },
    { x1: 880, x2: 965, label: 'submit_sm' },
  ];
  protected readonly packets = [0, 0.8, 1.6, 2.4, 3.2];
  protected readonly gearBig = gear(150, 18, 22);
  protected readonly gearSmall = gear(70, 9, 18);

  private readonly startedAt = signal(Date.now());
  private readonly now = signal(Date.now());
  protected readonly moved = computed(() =>
    Math.floor(((this.now() - this.startedAt()) / 1000) * this.perSecond),
  );
  protected readonly log = signal<LogLine[]>([]);
  private seq = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    for (let i = 0; i < 4; i++) this.pushLine();
    afterNextRender(() => {
      const tick = setInterval(() => this.now.set(Date.now()), 250);
      const logTick = setInterval(() => this.pushLine(), this.ui.reducedMotion ? 4000 : 1100);
      destroyRef.onDestroy(() => {
        clearInterval(tick);
        clearInterval(logTick);
      });
    });
  }

  protected cos(deg: number): number {
    return Math.cos((deg * Math.PI) / 180);
  }

  protected sin(deg: number): number {
    return Math.sin((deg * Math.PI) / 180);
  }

  private pushLine(): void {
    const r = Math.random();
    const status: LogLine['status'] =
      r < 0.72 ? 'DELIVRD' : r < 0.88 ? 'ACK' : r < 0.96 ? 'RETRY' : 'FALLBACK';
    const d = new Date();
    const line: LogLine = {
      id: this.seq++,
      time: d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0'),
      msg: Math.random().toString(16).slice(2, 8),
      op: OPS[Math.floor(Math.random() * OPS.length)],
      status,
      ms: Math.round(18 + Math.random() * (status === 'RETRY' ? 220 : 60)),
    };
    this.log.update((l) => [line, ...l].slice(0, 5));
  }
}
