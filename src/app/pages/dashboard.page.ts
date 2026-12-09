import { DatePipe, UpperCasePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { ActiveDisruption, NetworkLine, ScheduledTrip } from '../core/metro-api.models';
import { MetroApi } from '../core/metro-api.service';

interface Departure {
  lineCode: string;
  lineName: string;
  stopName: string;
  departureTime: string;
  occupancyLevel: string;
}

function localDate(): string {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

@Component({
  imports: [DatePipe, RouterLink, UpperCasePipe],
  selector: 'app-dashboard-page',
  styleUrl: './dashboard.page.scss',
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly api = inject(MetroApi);
  protected readonly today = new Date();
  protected readonly lines = signal<NetworkLine[]>([]);
  protected readonly disruptions = signal<ActiveDisruption[]>([]);
  protected readonly departures = signal<Departure[]>([]);
  protected readonly error = signal('');
  protected readonly loading = signal(true);

  constructor() {
    forkJoin({
      lines: this.api.lines(),
      disruptions: this.api.activeDisruptions(),
    }).subscribe({
      next: ({ lines, disruptions }) => {
        this.lines.set(lines);
        this.disruptions.set(disruptions);
        this.loadDepartures(lines);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load Metro service information.'));
        this.loading.set(false);
      },
    });
  }

  private loadDepartures(lines: NetworkLine[]): void {
    const availableLines = lines.slice(0, 6);
    if (availableLines.length === 0) {
      this.loading.set(false);
      return;
    }

    forkJoin(
      availableLines.map((line) => this.api.lineTrips(line.id, localDate())),
    ).subscribe({
      next: (tripsByLine: ScheduledTrip[][]) => {
        const departures = tripsByLine
          .flat()
          .filter((trip) => !trip.isCancelled)
          .map((trip) => ({
            lineCode: trip.lineCode,
            lineName: trip.lineName,
            stopName: trip.stopTimes[0]?.stopName ?? 'First stop',
            departureTime: trip.stopTimes[0]?.expectedTime ?? '',
            occupancyLevel: trip.occupancyLevel,
          }))
          .filter((departure) => departure.departureTime)
          .sort((left, right) => left.departureTime.localeCompare(right.departureTime))
          .slice(0, 3);
        this.departures.set(departures);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load upcoming departures.'));
        this.loading.set(false);
      },
    });
  }
}
