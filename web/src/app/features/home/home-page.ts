import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { Icon } from '../../shared/ui/icon/icon';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';
import { FitDiagram } from './fit-diagram';

@Component({
  selector: 'app-home-page',
  imports: [
    Button,
    CallToAction,
    FitDiagram,
    GuideInvitation,
    Icon,
    PageLinkPipe,
    RouterLink,
    SectionHeading,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  protected readonly content = SITE_CONTENT;
}
