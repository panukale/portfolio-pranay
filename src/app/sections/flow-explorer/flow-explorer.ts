import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { UiService } from '../../core/ui.service';
import { FLOWS, Flow, FlowEdge, FlowNode } from '../../data/portfolio.data';
import { Icon } from '../../shared/icon';
import { ScrollFx } from '../../shared/scroll-fx';

const W = 142;
const H = 58;

interface EdgeGeom {
  edge: FlowEdge;
  index: number;
  d: string;
  mx: number;
  my: number;
}

@Component({
  selector: 'app-flow-explorer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, ScrollFx],
  templateUrl: './flow-explorer.html',
  styleUrl: './flow-explorer.css',
})
export class FlowExplorer {
  private readonly ui = inject(UiService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly flows = FLOWS;
  protected readonly W = W;
  protected readonly H = H;

  protected readonly flowId = signal(FLOWS[0].id);
  protected readonly flow = computed<Flow>(() => FLOWS.find((f) => f.id === this.flowId()) ?? FLOWS[0]);
  protected readonly scenarioIdx = signal(0);
  protected readonly scenario = computed(() => this.flow().scenarios[this.scenarioIdx()]);
  protected readonly selected = signal<string | null>(null);
  protected readonly cursor = signal(-1);
  protected readonly playing = signal(false);
  protected readonly packet = signal<{ x: number; y: number } | null>(null);
  protected readonly litEdges = signal<ReadonlySet<number>>(new Set());

  protected readonly nodeMap = computed(() => new Map(this.flow().nodes.map((n) => [n.id, n])));
  protected readonly geoms = computed<EdgeGeom[]>(() =>
    this.flow().edges.map((edge, index) => this.geom(edge, index)),
  );
  protected readonly visited = computed(() => {
    const path = this.scenario().path;
    return new Set(path.slice(0, this.cursor() + 1));
  });
  protected readonly current = computed(() =>
    this.cursor() >= 0 ? this.scenario().path[this.cursor()] : null,
  );
  protected readonly done = computed(() => this.cursor() === this.scenario().path.length - 1);
  protected readonly inspected = computed<FlowNode | null>(() => {
    const id = this.selected() ?? this.current();
    return id ? (this.nodeMap().get(id) ?? null) : null;
  });

  private runToken = 0;

  constructor() {
    effect(() => {
      const req = this.ui.requestedFlow();
      if (req) {
        untracked(() => {
          this.pick(req);
          this.ui.requestedFlow.set(null);
        });
      }
    });
    inject(DestroyRef).onDestroy(() => this.runToken++);
  }

  protected pick(id: string): void {
    if (id === this.flowId()) return;
    this.flowId.set(id);
    this.scenarioIdx.set(0);
    this.selected.set(null);
    this.reset();
  }

  protected pickScenario(i: number): void {
    this.scenarioIdx.set(i);
    this.reset();
  }

  protected select(id: string): void {
    this.selected.set(this.selected() === id ? null : id);
  }

  protected reset(): void {
    this.runToken++;
    this.playing.set(false);
    this.cursor.set(-1);
    this.packet.set(null);
    this.litEdges.set(new Set());
  }

  protected async run(): Promise<void> {
    this.reset();
    const token = this.runToken;
    this.playing.set(true);
    this.selected.set(null);
    const path = this.scenario().path;
    await this.place(0);
    for (let i = 0; i < path.length - 1; i++) {
      await this.wait(380);
      if (token !== this.runToken) return;
      await this.travel(i, token);
      if (token !== this.runToken) return;
    }
    this.playing.set(false);
  }

  protected async step(): Promise<void> {
    if (this.playing()) return;
    this.selected.set(null);
    if (this.done()) this.reset();
    if (this.cursor() < 0) {
      await this.place(0);
      return;
    }
    const token = ++this.runToken;
    this.playing.set(true);
    await this.travel(this.cursor(), token);
    if (token === this.runToken) this.playing.set(false);
  }

  protected nodeShape(n: FlowNode): string {
    const x = n.x - W / 2;
    const y = n.y - H / 2;
    if (n.kind === 'store') {
      return `M${x} ${y + 8} Q${n.x} ${y - 6} ${x + W} ${y + 8} V${y + H} H${x} Z M${x} ${y + 8} Q${n.x} ${y + 22} ${x + W} ${y + 8}`;
    }
    return '';
  }

  protected edgeLabelWidth(label: string): number {
    return label.length * 7 + 14;
  }

  /* ---------- internals ---------- */

  private async place(index: number): Promise<void> {
    const node = this.nodeMap().get(this.scenario().path[index]);
    if (!node) return;
    this.cursor.set(index);
    this.packet.set({ x: node.x, y: node.y - H / 2 });
  }

  private async travel(i: number, token: number): Promise<void> {
    const path = this.scenario().path;
    const from = path[i];
    const to = path[i + 1];
    const edges = this.flow().edges;
    let index = edges.findIndex((e) => e.from === from && e.to === to);
    let reverse = false;
    if (index < 0) {
      index = edges.findIndex((e) => e.from === to && e.to === from);
      reverse = true;
    }
    const el = this.host.nativeElement.querySelector<SVGPathElement>(`[data-edge="${index}"]`);
    if (el && !this.ui.reducedMotion) {
      const len = el.getTotalLength();
      const duration = Math.max(520, len * 2.6);
      await new Promise<void>((resolve) => {
        const start = performance.now();
        const frame = (t: number) => {
          if (token !== this.runToken) return resolve();
          const k = Math.min(1, (t - start) / duration);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const p = el.getPointAtLength((reverse ? 1 - e : e) * len);
          this.packet.set({ x: p.x, y: p.y });
          if (k < 1) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
    }
    if (token !== this.runToken) return;
    this.litEdges.update((s) => new Set(s).add(index));
    await this.place(i + 1);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, this.ui.reducedMotion ? 120 : ms));
  }

  private geom(edge: FlowEdge, index: number): EdgeGeom {
    const a = this.nodeMap().get(edge.from)!;
    const b = this.nodeMap().get(edge.to)!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    let d: string;
    let sx: number, sy: number, ex: number, ey: number;
    if (Math.abs(dx) >= Math.abs(dy) * 1.2) {
      const s = Math.sign(dx) || 1;
      sx = a.x + (s * W) / 2;
      sy = a.y;
      ex = b.x - (s * W) / 2;
      ey = b.y;
      const c = (ex - sx) / 2;
      d = `M${sx} ${sy} C${sx + c} ${sy} ${ex - c} ${ey} ${ex} ${ey}`;
    } else {
      const s = Math.sign(dy) || 1;
      sx = a.x;
      sy = a.y + (s * H) / 2;
      ex = b.x;
      ey = b.y - (s * H) / 2;
      const c = (ey - sy) / 2;
      d = `M${sx} ${sy} C${sx} ${sy + c} ${ex} ${ey - c} ${ex} ${ey}`;
    }
    return { edge, index, d, mx: (sx + ex) / 2, my: (sy + ey) / 2 };
  }
}
