import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';

/** The logo at full size: an agent fitted exactly between what comes in and what gets done. */
@Component({
  selector: 'app-fit-diagram',
  templateUrl: './fit-diagram.html',
  styleUrl: './fit-diagram.css',
})
export class FitDiagram {
  protected readonly content = SITE_CONTENT.fitDiagram;
}
