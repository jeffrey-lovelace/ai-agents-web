import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../content/site-content';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container footer__inner">
        <p>© {{ site.year }} {{ site.brand }}. {{ site.tagline }}.</p>
        <p>
          <a [href]="'mailto:' + site.contactEmail">{{ site.contactEmail }}</a> ·
          <a routerLink="/contacto">Agenda una llamada</a>
        </p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly site = SITE;
}
