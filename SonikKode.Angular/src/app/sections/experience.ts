import { Component, computed, signal } from '@angular/core';
import { JOBS } from '../data/site-data';

@Component({
  selector: 'app-experience',
  template: `
    <section class="section experience" id="experience" aria-labelledby="experience-title">
      <div class="shell">
        <div class="section-heading">
          <div><p class="eyebrow"><i></i> 03 · Experience</p><h2 id="experience-title">A history of shipping</h2></div>
          <p>Sixteen years of .NET work, from Web Forms to Blazor and from mainframes to REST APIs.</p>
        </div>

        <div class="filters" role="group" aria-label="Filter by industry">
          @for (f of filters(); track f) {
            <button type="button" [class.active]="filter() === f" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">{{ f }}</button>
          }
        </div>

        <ol class="timeline">
          @for (job of visible(); track job.company) {
            <li class="entry" [class.expanded]="isOpen(job.company)">
              <div class="when"><span>{{ job.end }}</span><span>{{ job.start }}</span></div>
              <div class="node" aria-hidden="true"></div>
              <article class="glass">
                <header>
                  <div>
                    <h3>{{ job.company }}</h3>
                    <p class="meta">{{ job.role }}@if (job.location) { · {{ job.location }} }</p>
                  </div>
                  <span class="industry">{{ job.industry }}</span>
                </header>
                <p class="summary">{{ job.summary }}</p>
                @if (isOpen(job.company)) {
                  <ul class="highlights">
                    @for (h of job.highlights; track h) { <li>{{ h }}</li> }
                  </ul>
                }
                <div class="entry-foot">
                  <ul class="tags" aria-label="Technologies">
                    @for (t of job.stack; track t) { <li>{{ t }}</li> }
                  </ul>
                  <button type="button" class="more" [attr.aria-expanded]="isOpen(job.company)" (click)="toggle(job.company)">
                    {{ isOpen(job.company) ? 'Less' : 'Details' }}
                  </button>
                </div>
              </article>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Experience {
  private readonly jobs = JOBS;
  protected readonly filter = signal('All');
  protected readonly filters = computed(() => ['All', ...new Set(this.jobs.map(j => j.industry))]);
  protected readonly visible = computed(() =>
    this.filter() === 'All' ? this.jobs : this.jobs.filter(j => j.industry === this.filter()));
  private readonly openSet = signal(new Set<string>([JOBS[0].company]));

  protected isOpen(company: string): boolean {
    return this.openSet().has(company);
  }

  protected toggle(company: string): void {
    const next = new Set(this.openSet());
    if (next.has(company)) {
      next.delete(company);
    } else {
      next.add(company);
    }
    this.openSet.set(next);
  }
}
