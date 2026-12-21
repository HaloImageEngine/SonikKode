import { Component } from '@angular/core';
import { PROJECTS } from '../data/site-data';

@Component({
  selector: 'app-projects',
  template: `
    <section class="section" id="projects" aria-labelledby="projects-title">
      <div class="shell">
        <div class="section-heading">
          <div><p class="eyebrow"><i></i> 01 · Studio projects</p><h2 id="projects-title">What’s running, what’s next</h2></div>
          <p>Ten projects across web apps, music, games, storytelling, electronics, advertising and investing.</p>
        </div>
        <div class="grid">
          @for (p of projects; track p.title) {
            <article class="card glass" [class]="p.theme">
              <div class="card-art" aria-hidden="true">
                @if (p.artImage) {
                  <img class="card-portrait" [src]="p.artImage" alt="">
                } @else if (p.logos) {
                  @for (logo of p.logos; track logo) { <img class="card-logo" [src]="logo" alt=""> }
                } @else {
                  @switch (p.art) {
                    @case ('numbers') { @for (n of p.numbers; track n) { <span>{{ n }}</span> } }
                    @case ('symbol') { <strong>{{ p.symbol }}</strong> }
                    @case ('frames') { <div class="frames"><i></i><i></i><i></i></div> }
                  }
                }
                <em class="status" [attr.data-status]="p.status">{{ p.status }}</em>
              </div>
              <div class="card-copy">
                <p class="eyebrow">{{ p.eyebrow }}</p>
                <div class="card-title">
                  @if (p.icon) { <img class="card-icon" [src]="p.icon" alt="" width="40" height="40" loading="lazy"> }
                  <h3>{{ p.title }}</h3>
                </div>
                <p>{{ p.description }}</p>
                @if (p.stack.length) {
                  <ul class="tags" aria-label="Built with">
                    @for (t of p.stack; track t) { <li>{{ t }}</li> }
                  </ul>
                }
                @if (p.links?.length) {
                  <ul class="card-links" aria-label="Web addresses">
                    @for (l of p.links; track l.url) {
                      <li><a class="card-link" [href]="l.url" target="_blank" rel="noopener">{{ l.text }} <span aria-hidden="true">↗</span></a></li>
                    }
                  </ul>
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
