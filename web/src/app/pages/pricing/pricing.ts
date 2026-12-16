import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRICING } from '../../content/site-content';

@Component({
  selector: 'app-pricing',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container">
        <h1>{{ c.title }}</h1>
        <p class="lead">{{ c.intro }}</p>
        <div class="grid grid--3">
          @for (p of c.plans; track p.name) {
            <article class="card plan" [class.plan--highlighted]="p.highlighted">
              <h2>{{ p.name }}</h2>
              <p class="plan__price">
                {{ p.price }}
                @if (p.period) {
                  <small>{{ p.period }}</small>
                }
              </p>
              <p>{{ p.description }}</p>
              <ul>
                @for (f of p.features; track f) {
                  <li>{{ f }}</li>
                }
              </ul>
              <a class="btn" [class.btn--primary]="p.highlighted" routerLink="/contacto"
                >Consultar</a
              >
            </article>
          }
        </div>
        <p class="note">{{ c.note }}</p>
      </div>
    </section>
  `,
})
export class Pricing {
  protected readonly c = PRICING;
}
