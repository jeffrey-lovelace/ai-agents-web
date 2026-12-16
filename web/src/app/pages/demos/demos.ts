import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEMOS } from '../../content/site-content';

@Component({
  selector: 'app-demos',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container">
        <h1>{{ c.title }}</h1>
        <p class="lead">{{ c.intro }}</p>
        <div class="grid grid--2">
          @for (d of c.items; track d.title) {
            <article class="card">
              <span class="badge">{{ d.status }}</span>
              <h2>{{ d.title }}</h2>
              <p>{{ d.description }}</p>
            </article>
          }
        </div>
        <p class="actions">
          <a class="btn btn--primary" routerLink="/contacto">Quiero ver una demo</a>
        </p>
      </div>
    </section>
  `,
})
export class Demos {
  protected readonly c = DEMOS;
}
