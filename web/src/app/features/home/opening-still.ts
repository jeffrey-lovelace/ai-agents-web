import { Component, inject, LOCALE_ID } from '@angular/core';
import { languageOf } from '../../core/i18n/language';

/**
 * The opening scene as a picture of our own render, shown until the canvas draws it and where it cannot.
 * It is decoration. Its pieces carry words, so there is one for each language.
 */
@Component({
  selector: 'app-opening-still',
  template: `
    <picture>
      <source [media]="wideScreen" [srcset]="wide" width="740" height="800" />
      <img [src]="phone" width="585" height="705" alt="" />
    </picture>
  `,
  styles: `
    :host {
      position: absolute;
      z-index: -2;
      inset: 0 0 auto;
      display: none;
      height: 55.7lvh;
      mask-image: linear-gradient(black 85%, transparent);
      pointer-events: none;
    }

    picture,
    img {
      width: 100%;
      height: 100%;
    }

    picture {
      display: block;
    }

    img {
      object-fit: cover;
      object-position: top;
    }

    /* A shorter screen has no room for it beside the text. */
    @media (min-height: 36rem) {
      :host {
        display: block;
      }
    }

    @media (min-width: 51.3125rem) {
      :host {
        inset: 0 0 auto auto;
        width: 57.8%;
        height: 100lvh;
        mask-image: linear-gradient(90deg, transparent, black 12%);
      }

      img {
        object-position: center;
      }
    }
  `,
})
export class OpeningStill {
  protected readonly wideScreen = '(min-width: 51.3125rem)';
  private readonly language = languageOf(inject(LOCALE_ID));
  protected readonly wide = `/scene/opening-wide-${this.language}.webp`;
  protected readonly phone = `/scene/opening-phone-${this.language}.webp`;
}
