import { Component } from '@angular/core';
import { PROJECTS } from '../data/site-data';

@Component({
  selector: 'app-projects',
  template: `
    <section class="section" id="projects" aria-labelledby="projects-title">
      <div class="shell">
        <div class="section-heading">
          <div><p class="eyebrow"><i></i> 01 · Studio projects</p><h2 id="projects-title">What’s running, what’s next</h2></div>
          <p>Four projects across web apps, storytelling and games.</p>
        </div>
        <div class="grid">
          @for (p of projects; track p.title) {
            <article class="card glass" [class]="p.theme">
              <div class="card-art" aria-hidden="true">
                @switch (p.art) {
                  @case ('numbers') { @for (n of p.numbers; track n) { <span>{{ n }}</span> } }
                  @case ('symbol') { <strong>{{ p.symbol }}</strong> }
                  @case ('frames') { <div class="frames"><i></i><i></i><i></i></div> }
                }
                <em class="status" [attr.data-status]="p.status">{{ p.status }}</em>
              </div>
              <div class="card-copy">
                <p class="eyebrow">{{ p.eyebrow }}</p>
                <h3>{{ p.title }}</h3>
                <p>{{ p.description }}</p>
                <ul class="tags" aria-label="Built with">
                  @for (t of p.stack; track t) { <li>{{ t }}</li> }
                </ul>
                @if (p.link) {
                  <a class="card-link" [href]="p.link.url" target="_blank" rel="noopener">{{ p.link.label }} <span aria-hidden="true">↗</span></a>
                }
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly projects = PROJECTS;
}
