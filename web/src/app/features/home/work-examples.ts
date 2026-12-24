import { Component } from '@angular/core';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { SITE_CONTENT } from '../../content/site-content';
import { Icon } from '../../shared/ui/icon/icon';

type Service = (typeof SITE_CONTENT.services)[number];
type Example = 'answer' | 'booking' | 'document';

/**
 * What comes in and what is left done, drawn once for each package: an answer and a booking by the
 * conversational agent, and a document read. The services no package covers are only described.
 */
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
  private readonly services = SITE_CONTENT.services;
  protected readonly groups: readonly { service: Service; examples: readonly Example[] }[] = [
    { service: this.services[0], examples: ['answer', 'booking'] },
    { service: this.services[2], examples: ['document'] },
  ];
  protected readonly others: readonly Service[] = [this.services[1], this.services[3]];
}
