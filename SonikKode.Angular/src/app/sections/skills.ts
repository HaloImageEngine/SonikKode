import { Component } from '@angular/core';
import { SKILLS } from '../data/site-data';

@Component({
  selector: 'app-skills',
  template: `
    <section class="section skills" id="skills" aria-labelledby="skills-title">
      <div class="shell">
        <div class="section-heading">
          <div><p class="eyebrow"><i></i> 04 · Toolkit</p><h2 id="skills-title">The stack behind the studio</h2></div>
          <p>C#, .NET and SQL Server at the core, with modern web front ends on top.</p>
        </div>
        <div class="skill-grid">
          @for (g of groups; track g.label) {
            <div class="skill-group glass">
              <h3>{{ g.label }}</h3>
              <ul class="tags">
                @for (s of g.items; track s) { <li>{{ s }}</li> }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Skills {
  protected readonly groups = SKILLS;
}
