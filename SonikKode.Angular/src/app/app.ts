import { Component } from '@angular/core';
import { SiteHeader } from './sections/site-header';
import { Hero } from './sections/hero';
import { Projects } from './sections/projects';
import { Founder } from './sections/founder';
import { Experience } from './sections/experience';
import { Skills } from './sections/skills';
import { SiteFooter } from './sections/site-footer';

@Component({
  selector: 'app-root',
  imports: [SiteHeader, Hero, Projects, Founder, Experience, Skills, SiteFooter],
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <span id="top"></span>
    <app-site-header />
    <main id="main">
      <app-hero />
      <app-projects />
      <app-founder />
      <app-experience />
      <app-skills />
    </main>
    <app-site-footer />
  `,
})
export class App {}
