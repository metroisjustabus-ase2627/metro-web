import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import {
  ActiveDisruption,
  NetworkLine,
  ScheduledTrip,
  StaffTripOccupancy,
  TicketType,
} from '../core/metro-api.models';
import { MetroApi } from '../core/metro-api.service';

type StaffSection = 'network' | 'schedules' | 'tickets' | 'disruptions' | 'occupancy';

function localDate(): string {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-staff-page',
  styleUrl: './staff.page.scss',
  templateUrl: './staff.page.html',
})
export class StaffPage {
  private readonly api = inject(MetroApi);
  protected readonly section = signal<StaffSection>('network');
  protected readonly lines = signal<NetworkLine[]>([]);
  protected readonly disruptions = signal<ActiveDisruption[]>([]);
  protected readonly ticketTypes = signal<TicketType[]>([]);
  protected readonly schedules = signal<ScheduledTrip[]>([]);
  protected readonly occupancies = signal<StaffTripOccupancy[]>([]);
  protected readonly date = signal(localDate());
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly schedulesLoading = signal(false);
  protected readonly occupancyLoading = signal(false);
  protected readonly schedulesLoaded = signal(false);

  constructor() {
    this.loadOverview();
  }

  protected selectSection(section: StaffSection): void {
    this.section.set(section);
    if (section === 'schedules' && !this.schedulesLoaded()) this.loadSchedules();
    if (section === 'occupancy' && this.occupancies().length === 0) this.loadOccupancy();
  }

  protected lineCode(lineId: string | null): string {
    return this.lines().find((line) => line.id === lineId)?.code ?? 'Network';
  }

  protected lineForTrip(trip: ScheduledTrip): NetworkLine | undefined {
    return this.lines().find((line) => line.id === trip.lineId);
  }

  private loadOverview(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      lines: this.api.lines(),
      disruptions: this.api.activeDisruptions(),
      ticketTypes: this.api.ticketTypes(true),
    }).subscribe({
      next: ({ lines, disruptions, ticketTypes }) => {
        this.lines.set(lines);
        this.disruptions.set(disruptions);
        this.ticketTypes.set(ticketTypes);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load operations data.'));
        this.loading.set(false);
      },
    });
  }

  private loadSchedules(onLoaded?: () => void): void {
    const lines = this.lines();
    if (lines.length === 0) {
      this.schedules.set([]);
      this.schedulesLoaded.set(true);
      onLoaded?.();
      return;
    }

    this.schedulesLoading.set(true);
    forkJoin(lines.map((line) => this.api.lineTrips(line.id, this.date()))).subscribe({
      next: (results) => {
        this.schedules.set(results.flat());
        this.schedulesLoaded.set(true);
        this.schedulesLoading.set(false);
        onLoaded?.();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load schedules.'));
        this.schedulesLoading.set(false);
        if (onLoaded) this.occupancyLoading.set(false);
      },
    });
  }

  private loadOccupancy(): void {
    this.occupancyLoading.set(true);
    const load = () => {
      const trips = this.schedules().slice(0, 20);
      if (trips.length === 0) {
        this.occupancies.set([]);
        this.occupancyLoading.set(false);
        return;
      }
      forkJoin(
        trips.map((trip) => this.api.staffOccupancy(trip.tripTemplateId, this.date())),
      ).subscribe({
        next: (occupancies) => {
          this.occupancies.set(occupancies);
          this.occupancyLoading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'Could not load trip occupancy.'));
          this.occupancyLoading.set(false);
        },
      });
    };

    if (this.schedulesLoaded()) load();
    else this.loadSchedules(load);
  }
}
