import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-history-page',
  styleUrl: './history.page.scss',
  templateUrl: './history.page.html',
})
export class HistoryPage {
  protected readonly period = signal('Today');
  protected readonly notice = signal('');

  protected setPeriod(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.period.set(event.target.value);
    }
  }
}
