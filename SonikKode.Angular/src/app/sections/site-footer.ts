import { Component } from '@angular/core';
import { OWNER } from '../data/site-data';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="site-footer">
      <div class="shell bar">
        <a class="brand" href="#top"><img src="images/logo-wide.webp" width="144" height="48" alt="SonikKode"></a>
        <p>© {{ year }} SonikKode · Built by William D Beaty</p>
        <div class="footer-links">
          <a [href]="owner.linkedin" target="_blank" rel="noopener">LinkedIn ↗</a>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly owner = OWNER;
  protected readonly year = new Date().getFullYear();
}
