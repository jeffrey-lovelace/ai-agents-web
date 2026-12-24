import { Component } from '@angular/core';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { SITE_CONTENT } from '../../content/site-content';
import { Icon } from '../../shared/ui/icon/icon';

/** Each service next to one piece of its work: what comes in and what is left done. */
@Component({
  selector: 'app-work-examples',
  imports: [Icon],
  templateUrl: './work-examples.html',
  styleUrl: './work-examples.css',
})
export class WorkExamples {
  protected readonly demo = DEMO_CHAT_CONTENT;
  protected readonly work = HOME_CONTENT.work;
  protected readonly flow = SITE_CONTENT.fitDiagram;
  /** In the order of `SITE_CONTENT.services`. */
  protected readonly services = SITE_CONTENT.services;
}
