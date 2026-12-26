import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { UiService } from '../../core/ui.service';
import { PROFILE } from '../../data/portfolio.data';
import { Icon } from '../../shared/icon';
import { ScrollFx, Tilt } from '../../shared/scroll-fx';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, ScrollFx, Tilt],
  template: `
    <section class="section wrap contact" aria-labelledby="contact-title">
      <div class="left reveal" scrollFx>
        <h2 id="contact-title">Hiring for a backend role?</h2>
        <p class="lede">
          I’m looking for Java backend work on high-volume APIs, messaging or anything where reliability
          matters. The fastest way to reach me is email.
        </p>

        <div class="email">
          <a [href]="'mailto:' + profile.email">{{ profile.email }}</a>
          <button type="button" class="btn" (click)="ui.copy(profile.email, 'Email copied')">
            <app-icon name="copy" />Copy
          </button>
        </div>

        <div class="links">
          <a class="btn" [href]="profile.resume" download><app-icon name="download" />Resume, full (PDF)</a>
          <a class="btn" [href]="profile.resumeShort" download><app-icon name="download" />Resume, 2 pages</a>
          <a class="btn" [href]="profile.linkedin" target="_blank" rel="noopener"><app-icon name="linkedin" />LinkedIn</a>
        </div>
      </div>

      <form class="composer" [tilt]="4" (submit)="send($event)" novalidate>
        <h3>Write me a note</h3>
        <p class="hint">This opens your email app with the message filled in.</p>
        <label>
          <span>Your name</span>
          <input name="name" autocomplete="name" [value]="name()" (input)="name.set(val($event))" required />
        </label>
        <label>
          <span>Company or role</span>
          <input name="company" autocomplete="organization" [value]="company()" (input)="company.set(val($event))" />
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" rows="5" [value]="message()" (input)="message.set(val($event))" required
            placeholder="We’re hiring a backend engineer for…"></textarea>
        </label>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="btn btn-primary"><app-icon name="mail" />Open in email</button>
      </form>
    </section>
  `,
  styles: `
    :host { display: block; }
    .contact { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: clamp(2rem, 6vw, 5rem); align-items: start; }
    h2 { font-size: clamp(2.2rem, 1.3rem + 3vw, 3.75rem); font-stretch: 118%; letter-spacing: -0.03em; line-height: 1; }
    .lede { color: var(--muted); font-size: var(--step-1); margin: 1.4rem 0 2rem; max-width: 34rem; }
    .email { display: flex; flex-wrap: wrap; align-items: center; gap: .8rem 1.2rem; padding: 1.1rem 0; border-block: 1px solid var(--line-strong); }
    .email a { font-family: var(--font-display); font-stretch: 108%; font-size: clamp(1.2rem, 1rem + 1.2vw, 1.75rem); font-weight: 600; text-decoration-color: var(--signal); text-underline-offset: 6px; word-break: break-all; }
    .links { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.4rem; }
    .composer { display: grid; gap: 1rem; padding: 1.6rem; border: 1px solid var(--line-strong); border-radius: var(--radius); background: var(--bg-raise); box-shadow: var(--shadow); }
    .composer h3 { font-size: var(--step-1); }
    .hint { color: var(--muted); font-size: .9rem; margin-top: -.6rem; }
    label { display: grid; gap: .35rem; }
    label span { font-size: .88rem; font-weight: 500; }
    input, textarea {
      width: 100%; padding: .7rem .8rem; border: 1px solid var(--line-strong); border-radius: var(--radius);
      background: var(--bg); transition: border-color .2s;
    }
    input:focus, textarea:focus { outline: none; border-color: var(--signal); box-shadow: 0 0 0 3px color-mix(in srgb, var(--signal) 22%, transparent); }
    textarea { resize: vertical; min-height: 7rem; }
    .error { color: var(--fail); font-size: .9rem; }
    .composer .btn-primary { justify-self: start; }
    @media (max-width: 900px) { .contact { grid-template-columns: 1fr; } }
  `,
})
export class Contact {
  protected readonly ui = inject(UiService);
  protected readonly profile = PROFILE;
  protected readonly name = signal('');
  protected readonly company = signal('');
  protected readonly message = signal('');
  protected readonly error = signal('');

  protected val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected send(e: Event): void {
    e.preventDefault();
    if (!this.name().trim() || !this.message().trim()) {
      this.error.set('Add your name and a message, then try again.');
      return;
    }
    this.error.set('');
    const subject = `Hello from ${this.name().trim()}${this.company().trim() ? ' (' + this.company().trim() + ')' : ''}`;
    const body = `${this.message().trim()}\n\n— ${this.name().trim()}`;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    this.ui.notify('Opening your email app');
  }
}
