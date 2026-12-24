import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';

/** Each thing that comes in, the agent fitted into its dimension line, and what gets done with it. */
@Component({
  selector: 'app-fit-diagram',
  templateUrl: './fit-diagram.html',
  styleUrl: './fit-diagram.css',
})
export class FitDiagram {
  protected readonly content = SITE_CONTENT.fitDiagram;
}
