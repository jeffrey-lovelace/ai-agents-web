import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME } from '../../content/site-content';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="container">
        <h1>{{ c.title }}</h1>
        <p class="lead">{{ c.subtitle }}</p>
        <div class="actions">
          <a class="btn btn--primary" routerLink="/contacto">{{ c.primaryCta }}</a>
          <a class="btn btn--ghost" routerLink="/servicios">{{ c.secondaryCta }}</a>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container grid grid--3">
        @for (b of c.benefits; track b.title) {
          <article class="card">
            <h2>{{ b.title }}</h2>
            <p>{{ b.description }}</p>
          </article>
        }
      </div>
    </section>
    <section class="section section--alt">
      <div class="container">
        <h2 class="section__title">Cómo trabajamos</h2>
        <div class="grid grid--3">
          @for (s of c.steps; track s.title) {
            <article class="card">
              <h3>{{ s.title }}</h3>
              <p>{{ s.description }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Home {
  protected readonly c = HOME;
}
