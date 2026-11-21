import { Component, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-site-header',
  template: `
    <header class="site-header" [class.scrolled]="scrolled()">
      <div class="shell bar">
        <a class="brand" href="#top" aria-label="SonikKode home">
          <img src="images/logo-wide.webp" width="168" height="56" alt="SonikKode">
        </a>
        <button class="menu-toggle" type="button" [attr.aria-expanded]="open()" aria-controls="site-nav" (click)="open.set(!open())">
          <span class="sr-only">Menu</span><i></i><i></i><i></i>
        </button>
        <nav id="site-nav" aria-label="Main navigation" [class.open]="open()" (click)="open.set(false)">
          @for (link of links; track link.href) {
            <a [href]="link.href">{{ link.label }}</a>
          }
        </nav>
      </div>
    </header>
  `,
})
export class SiteHeader {
  protected readonly open = signal(false);
  protected readonly scrolled = signal(false);
  protected readonly links = [
    { href: '#projects', label: 'Projects' },
    { href: '#founder', label: 'Founder' },
    { href: '#experience', label: 'Experience' },
    { href: '#skills', label: 'Skills' },
  ];

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 8);
  }
}
