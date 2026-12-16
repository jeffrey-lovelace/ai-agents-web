import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/site-content';

@Component({
  selector: 'app-services',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container">
        <h1>{{ c.title }}</h1>
        <p class="lead">{{ c.intro }}</p>
        <div class="grid grid--2">
          @for (s of c.items; track s.title) {
            <article class="card">
              <h2>{{ s.title }}</h2>
              <p>{{ s.description }}</p>
            </article>
          }
        </div>
        <p class="actions">
          <a class="btn btn--primary" routerLink="/contacto">Agenda una llamada</a>
        </p>
      </div>
    </section>
  `,
})
export class Services {
  protected readonly c = SERVICES;
}
