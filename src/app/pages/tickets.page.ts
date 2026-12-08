import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tickets-page',
  styleUrl: './tickets.page.scss',
  templateUrl: './tickets.page.html',
})
export class TicketsPage {
  protected readonly notice = signal('');

  protected showPreviewNotice(): void {
    this.notice.set('Preview only: purchases will be connected to the backend later.');
  }
}
