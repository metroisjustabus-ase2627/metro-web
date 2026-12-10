import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { ActiveDisruption, ValidationReport } from '../core/metro-api.models';
import { MetroApi } from '../core/metro-api.service';

type ReportPeriod = 'Today' | 'Last 7 days' | 'Last 30 days';

function dateOnly(date: Date): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-history-page',
  styleUrl: './history.page.scss',
  templateUrl: './history.page.html',
})
export class HistoryPage {
  private readonly api = inject(MetroApi);
  protected readonly period = signal<ReportPeriod>('Today');
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly report = signal<ValidationReport | null>(null);
  protected readonly disruptions = signal<ActiveDisruption[]>([]);
  protected readonly rejectionReasons = computed(() =>
    Object.entries(this.report()?.rejectedByReason ?? {}).map(([reason, count]) => ({
      reason,
      count,
    })),
  );

  constructor() {
    this.load();
  }

  protected setPeriod(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const value = event.target.value;
    if (value !== 'Today' && value !== 'Last 7 days' && value !== 'Last 30 days') return;
    this.period.set(value);
    this.load();
  }

  private load(): void {
    const toDate = new Date();
    const days = this.period() === 'Today' ? 1 : this.period() === 'Last 7 days' ? 7 : 30;
    const fromDate = new Date(toDate);
    fromDate.setDate(fromDate.getDate() - days + 1);
    const from = dateOnly(fromDate);
    const to = dateOnly(toDate);

    this.loading.set(true);
    this.error.set('');
    forkJoin({
      report: this.api.validationReport(from, to),
      disruptions: this.api.disruptionHistory(from, to),
    }).subscribe({
      next: ({ report, disruptions }) => {
        this.report.set(report);
        this.disruptions.set(disruptions.items);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load history data.'));
        this.loading.set(false);
      },
    });
  }
}
