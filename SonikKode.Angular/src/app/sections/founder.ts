import { Component, signal } from '@angular/core';
import { OWNER } from '../data/site-data';

@Component({
  selector: 'app-founder',
  template: `
    <section class="section founder" id="founder" aria-labelledby="founder-title">
      <div class="shell founder-grid">
        <div class="founder-badge glass" [class.has-photo]="photoOk()">
          @if (photoOk()) {
            <img class="portrait" [src]="owner.photo" width="640" height="640" [alt]="'Portrait of ' + owner.name" (error)="photoOk.set(false)">
          } @else {
            <img src="images/kk-logo.webp" width="640" height="640" alt="">
          }
          <span class="badge-line">Owner · Primary developer</span>
        </div>
        <div>
          <p class="eyebrow"><i></i> 02 · The founder</p>
          <h2 id="founder-title">{{ owner.name }}</h2>
          <p class="role">{{ owner.title }}, SonikKode</p>
          <p class="body">{{ owner.summary }}</p>
          <p class="body">
            He designs, builds and runs every SonikKode project, from the database schema and C# APIs
            to the Angular, React and Blazor front ends. He also uses AI-assisted tools across his
            workflow for coding, research, documentation and visual design.
          </p>
          <ul class="industries" aria-label="Industries served">
            @for (i of industries; track i) { <li>{{ i }}</li> }
          </ul>
          <div class="actions founder-actions">
            <a class="button" [href]="owner.linkedin" target="_blank" rel="noopener">
              <span class="li-badge" aria-hidden="true">in</span> Connect on LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a class="button ghost" href="#experience">See the full history</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Founder {
  protected readonly owner = OWNER;
  /** Falls back to the KK logo if public/images/william-beaty.jpg is missing. */
  protected readonly photoOk = signal(true);
  protected readonly industries = ['Insurance', 'Logistics', 'Aerospace', 'Healthcare', 'Legal', 'Media', 'Energy'];
}
