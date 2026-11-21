import { Component } from '@angular/core';
import { OWNER } from '../data/site-data';

@Component({
  selector: 'app-hero',
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="shell hero-grid">
        <div class="intro">
          <p class="eyebrow"><i></i> Independent software studio · Dallas, TX</p>
          <h1 id="hero-title">Software for<br>work and <em>play.</em></h1>
          <p class="lead">
            SonikKode builds web apps, creative tools and games. It’s run by {{ owner.name }},
            a full-stack .NET developer with more than fifteen years of enterprise experience.
          </p>
          <div class="actions">
            <a class="button" href="#projects">Explore projects <span aria-hidden="true">↘</span></a>
            <a class="button ghost" href="#experience">View experience</a>
          </div>
        </div>
        <div class="hero-art">
          <div class="halo" aria-hidden="true"></div>
          <img src="images/hero.webp" width="840" height="840" alt="SonikKode’s mirrored KK logo in blue glass">
        </div>
      </div>
      <div class="shell">
        <dl class="stats">
          @for (s of owner.stats; track s.label) {
            <div class="stat glass"><dt>{{ s.label }}</dt><dd>{{ s.value }}</dd></div>
          }
        </dl>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly owner = OWNER;
}
