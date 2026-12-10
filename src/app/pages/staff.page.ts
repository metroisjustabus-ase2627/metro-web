import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import {
  ActiveDisruption,
  DisruptionScope,
  DisruptionType,
  NetworkLine,
  NetworkStop,
  ScheduledTrip,
  ServiceDayType,
  StopReference,
  StaffTripOccupancy,
  TicketType,
  ValidationResult,
} from '../core/metro-api.models';
import { MetroApi } from '../core/metro-api.service';

type StaffSection = 'network' | 'schedules' | 'tickets' | 'disruptions' | 'occupancy' | 'validator';

function localDate(): string {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function localDateTime(): string {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

@Component({
  imports: [DatePipe, DecimalPipe, FormsModule],
  selector: 'app-staff-page',
  styleUrl: './staff.page.scss',
  templateUrl: './staff.page.html',
})
export class StaffPage {
  private readonly api = inject(MetroApi);
  protected readonly section = signal<StaffSection>('network');
  protected readonly lines = signal<NetworkLine[]>([]);
  protected readonly stops = signal<StopReference[]>([]);
  protected readonly disruptions = signal<ActiveDisruption[]>([]);
  protected readonly ticketTypes = signal<TicketType[]>([]);
  protected readonly schedules = signal<ScheduledTrip[]>([]);
  protected readonly occupancies = signal<StaffTripOccupancy[]>([]);
  protected readonly date = signal(localDate());
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly busyAction = signal('');
  protected readonly scheduleTimes = signal<Record<string, string>>({});
  protected readonly validationResult = signal<ValidationResult | null>(null);
  protected readonly loading = signal(true);
  protected readonly schedulesLoading = signal(false);
  protected readonly occupancyLoading = signal(false);
  protected readonly schedulesLoaded = signal(false);
  protected readonly stopDraft = { code: '', name: '' };
  protected readonly lineDraft = {
    code: '',
    name: '',
    defaultCapacity: '50',
    stopToAdd: '',
    stopIds: [] as string[],
  };
  protected readonly scheduleDraft = {
    lineId: '',
    serviceDayType: 'Weekday' as ServiceDayType,
    effectiveFrom: localDate(),
    capacityOverride: '',
  };
  protected readonly disruptionDraft = {
    type: 'Delay' as DisruptionType,
    scope: 'Line' as DisruptionScope,
    targetLineId: '',
    targetTripTemplateId: '',
    targetDate: localDate(),
    startsAtLocal: localDateTime(),
    endsAtLocal: '',
    delayMinutes: '',
    description: '',
    affectedStopIds: [] as string[],
  };
  protected readonly ticketTypeDraft = {
    name: '',
    price: '',
    validityDurationMinutes: '60',
    conditionsOfUse: '',
    permittedJourneys: '',
  };
  protected readonly validatorDraft = {
    ticketId: '',
    tripTemplateId: '',
    tripDate: localDate(),
  };

  constructor() {
    this.loadOverview();
  }

  protected selectSection(section: StaffSection): void {
    this.section.set(section);
    if (section === 'schedules' && !this.schedulesLoaded()) this.loadSchedules();
    if ((section === 'disruptions' || section === 'validator') && !this.schedulesLoaded()) {
      this.loadSchedules();
    }
    if (section === 'occupancy' && this.occupancies().length === 0) this.loadOccupancy();
  }

  protected selectScheduleLine(): void {
    const line = this.lines().find((item) => item.id === this.scheduleDraft.lineId);
    this.scheduleTimes.set(
      Object.fromEntries((line?.stops ?? []).map((stop) => [stop.stopId, ''])),
    );
  }

  protected setScheduleTime(stopId: string, value: string): void {
    this.scheduleTimes.update((times) => ({ ...times, [stopId]: value }));
  }

  protected addLineStop(): void {
    const stopId = this.lineDraft.stopToAdd;
    if (!stopId || this.lineDraft.stopIds.includes(stopId)) return;
    this.lineDraft.stopIds = [...this.lineDraft.stopIds, stopId];
    this.lineDraft.stopToAdd = '';
  }

  protected moveLineStop(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= this.lineDraft.stopIds.length) return;
    const stopIds = [...this.lineDraft.stopIds];
    [stopIds[index], stopIds[target]] = [stopIds[target], stopIds[index]];
    this.lineDraft.stopIds = stopIds;
  }

  protected removeLineStop(index: number): void {
    this.lineDraft.stopIds = this.lineDraft.stopIds.filter((_, position) => position !== index);
  }

  protected lineCode(lineId: string | null): string {
    return this.lines().find((line) => line.id === lineId)?.code ?? 'Network';
  }

  protected stopName(stopId: string): string {
    return this.stops().find((stop) => stop.id === stopId)?.name ?? 'Stop';
  }

  protected lineForTrip(trip: ScheduledTrip): NetworkLine | undefined {
    return this.lines().find((line) => line.id === trip.lineId);
  }

  protected scheduleLine(): NetworkLine | undefined {
    return this.lines().find((line) => line.id === this.scheduleDraft.lineId);
  }

  protected orderedStops(line: NetworkLine): NetworkStop[] {
    return [...line.stops].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  protected createStop(): void {
    this.notice.set('');
    this.runAction(
      'stop',
      this.api.createStop(this.stopDraft.code.trim(), this.stopDraft.name.trim()),
      'Stop created.',
      () => {
        this.stopDraft.code = '';
        this.stopDraft.name = '';
        this.loadOverview();
      },
    );
  }

  protected createLine(): void {
    this.notice.set('');
    this.runAction(
      'line',
      this.api.createLine(
        this.lineDraft.code.trim(),
        this.lineDraft.name.trim(),
        Number(this.lineDraft.defaultCapacity),
        this.lineDraft.stopIds,
      ),
      'Line created.',
      () => {
        this.lineDraft.code = '';
        this.lineDraft.name = '';
        this.lineDraft.stopToAdd = '';
        this.lineDraft.stopIds = [];
        this.loadOverview();
      },
    );
  }

  protected createSchedule(): void {
    this.notice.set('');
    const line = this.lines().find((item) => item.id === this.scheduleDraft.lineId);
    if (!line) {
      this.error.set('Select a line for this schedule.');
      return;
    }
    const orderedStops = [...line.stops].sort((a, b) => a.orderIndex - b.orderIndex);
    const times = this.scheduleTimes();
    if (orderedStops.length < 2 || orderedStops.some((stop) => !times[stop.stopId])) {
      this.error.set('Enter a departure time for every stop on the selected line.');
      return;
    }
    const stopTimes = orderedStops.map((stop) => ({
      stopId: stop.stopId,
      expectedTime: `${times[stop.stopId]}:00`,
    }));

    this.runAction(
      'schedule',
      this.api.upsertSchedule(
        line.id,
        this.scheduleDraft.serviceDayType,
        this.scheduleDraft.effectiveFrom,
        [
          {
            capacityOverride: this.scheduleDraft.capacityOverride
              ? Number(this.scheduleDraft.capacityOverride)
              : null,
            stopTimes,
          },
        ],
      ),
      'Schedule saved.',
      () => {
        this.schedulesLoaded.set(false);
        this.schedules.set([]);
        this.occupancies.set([]);
        this.loadSchedules();
      },
    );
  }

  protected createDisruption(): void {
    this.notice.set('');
    const scope = this.disruptionDraft.scope;
    const targetLineId =
      scope === 'Line' || scope === 'PeriodOnLine'
        ? this.disruptionDraft.targetLineId || null
        : null;
    const targetTripTemplateId =
      scope === 'Trip' ? this.disruptionDraft.targetTripTemplateId || null : null;
    const targetDate = scope === 'Trip' ? this.disruptionDraft.targetDate : null;
    const affectedStopIds =
      scope === 'Stop' || this.disruptionDraft.type === 'Diversion'
        ? this.disruptionDraft.affectedStopIds
        : [];
    const disruption = {
      type: this.disruptionDraft.type,
      scope,
      targetLineId,
      targetTripTemplateId,
      targetDate,
      startsAtUtc: new Date(this.disruptionDraft.startsAtLocal).toISOString(),
      endsAtUtc: new Date(this.disruptionDraft.endsAtLocal).toISOString(),
      delayMinutes:
        this.disruptionDraft.type === 'Delay' ? Number(this.disruptionDraft.delayMinutes) : null,
      description: this.disruptionDraft.description.trim(),
      affectedStopIds,
    };

    this.runAction(
      'disruption',
      this.api.createDisruption(disruption),
      'Disruption registered.',
      () => this.loadOverview(),
    );
  }

  protected closeDisruption(id: string): void {
    this.notice.set('');
    this.runAction(id, this.api.closeDisruption(id), 'Disruption closed.', () =>
      this.loadOverview(),
    );
  }

  protected createTicketType(): void {
    this.notice.set('');
    this.runAction(
      'ticket-type',
      this.api.createTicketType({
        name: this.ticketTypeDraft.name.trim(),
        price: Number(this.ticketTypeDraft.price),
        validityDurationMinutes: Number(this.ticketTypeDraft.validityDurationMinutes),
        conditionsOfUse: this.ticketTypeDraft.conditionsOfUse.trim(),
        permittedJourneys: this.ticketTypeDraft.permittedJourneys
          ? Number(this.ticketTypeDraft.permittedJourneys)
          : null,
      }),
      'Ticket type created.',
      () => {
        this.ticketTypeDraft.name = '';
        this.ticketTypeDraft.price = '';
        this.ticketTypeDraft.conditionsOfUse = '';
        this.ticketTypeDraft.permittedJourneys = '';
        this.loadOverview();
      },
    );
  }

  protected validateTicket(): void {
    this.error.set('');
    this.notice.set('');
    this.validationResult.set(null);
    this.runAction(
      'validator',
      this.api.validateTicket(
        this.validatorDraft.ticketId.trim(),
        this.validatorDraft.tripTemplateId,
        this.validatorDraft.tripDate,
        new Date().toISOString(),
      ),
      'Validation request completed.',
      (result) => this.validationResult.set(result),
    );
  }

  private runAction<T>(
    action: string,
    request: Observable<T>,
    successMessage: string,
    onSuccess: (result: T) => void,
  ): void {
    if (this.busyAction()) return;
    this.error.set('');
    this.busyAction.set(action);
    request.subscribe({
      next: (result) => {
        this.notice.set(successMessage);
        this.busyAction.set('');
        onSuccess(result);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'The operation could not be completed.'));
        this.busyAction.set('');
      },
    });
  }

  private loadOverview(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      lines: this.api.lines(),
      stops: this.api.stops(),
      disruptions: this.api.activeDisruptions(),
      ticketTypes: this.api.ticketTypes(true),
    }).subscribe({
      next: ({ lines, stops, disruptions, ticketTypes }) => {
        this.lines.set(lines);
        this.stops.set(stops);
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
