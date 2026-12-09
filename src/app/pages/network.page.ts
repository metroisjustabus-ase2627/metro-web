import { Component, computed, inject, signal } from '@angular/core';
import { apiErrorMessage } from '../core/api-error';
import { MetroApi } from '../core/metro-api.service';
import { NetworkLine, ScheduledTrip } from '../core/metro-api.models';

function localDate(): string {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

@Component({
  selector: 'app-network-page',
  styleUrl: './network.page.scss',
  templateUrl: './network.page.html',
})
export class NetworkPage {
  private readonly api = inject(MetroApi);
  protected readonly query = signal('');
  protected readonly selectedId = signal('');
  protected readonly selectedTripId = signal('');
  protected readonly date = signal(localDate());
  protected readonly lines = signal<NetworkLine[]>([]);
  protected readonly trips = signal<ScheduledTrip[]>([]);
  protected readonly loadingLines = signal(true);
  protected readonly loadingTrips = signal(false);
  protected readonly error = signal('');

  protected readonly filteredLines = computed(() => {
    const term = this.query().trim().toLowerCase();
    return this.lines().filter(
      (line) =>
        !term ||
        [line.code, line.name, ...line.stops.map((stop) => stop.name)].some((value) =>
          value.toLowerCase().includes(term),
        ),
    );
  });

  protected readonly selectedLine = computed(
    () => this.lines().find((line) => line.id === this.selectedId()) ?? null,
  );

  protected readonly selectedTrip = computed(
    () =>
      this.trips().find((trip) => trip.tripTemplateId === this.selectedTripId()) ??
      this.trips()[0] ??
      null,
  );

  constructor() {
    this.loadLines();
  }

  protected updateQuery(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.query.set(event.target.value);
  }

  protected selectLine(id: string): void {
    this.selectedId.set(id);
    this.loadTrips();
  }

  protected updateDate(event: Event): void {
    if (event.target instanceof HTMLInputElement && event.target.value) {
      this.date.set(event.target.value);
      this.loadTrips();
    }
  }

  protected selectTrip(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.selectedTripId.set(event.target.value);
    }
  }

  private loadLines(): void {
    this.loadingLines.set(true);
    this.api.lines().subscribe({
      next: (lines) => {
        this.lines.set(lines);
        this.loadingLines.set(false);
        const firstLine = lines[0];
        if (firstLine) {
          this.selectedId.set(firstLine.id);
          this.loadTrips();
        }
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load the network.'));
        this.loadingLines.set(false);
      },
    });
  }

  private loadTrips(): void {
    const lineId = this.selectedId();
    if (!lineId) return;

    this.loadingTrips.set(true);
    this.error.set('');
    this.trips.set([]);
    this.selectedTripId.set('');
    this.api.lineTrips(lineId, this.date()).subscribe({
      next: (trips) => {
        this.trips.set(trips);
        this.selectedTripId.set(trips[0]?.tripTemplateId ?? '');
        this.loadingTrips.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load trips for this date.'));
        this.loadingTrips.set(false);
      },
    });
  }
}
