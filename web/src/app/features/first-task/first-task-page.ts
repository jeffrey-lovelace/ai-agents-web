import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { FirstTaskGuide } from './first-task-guide';

@Component({
  selector: 'app-first-task-page',
  imports: [FirstTaskGuide, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container"><app-first-task-guide /></div>
  `,
})
export class FirstTaskPage {
  protected readonly page = SITE_CONTENT.pages.firstTask;
}
