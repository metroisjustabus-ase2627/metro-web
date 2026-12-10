import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  ActiveDisruption,
  ApiEnvelope,
  DisruptionScope,
  DisruptionType,
  InAppNotification,
  LoginTokens,
  NetworkLine,
  PagedResult,
  ScheduledTrip,
  ServiceDayType,
  StaffTripOccupancy,
  StopReference,
  Subscription,
  Ticket,
  TicketType,
  ValidationReport,
  ValidationResult,
  UserProfile,
} from './metro-api.models';

@Injectable({ providedIn: 'root' })
export class MetroApi {
  private readonly http = inject(HttpClient);

  login(email: string, password: string): Observable<LoginTokens> {
    return this.data(
      this.http.post<ApiEnvelope<LoginTokens>>('/api/v1/login', { email, password }),
    );
    return this.data(
      this.http.post<ApiEnvelope<LoginTokens>>('/api/v1/login', { email, password }),
    );
  }

  register(name: string, email: string, password: string): Observable<{ id: string }> {
    return this.data(
      this.http.post<ApiEnvelope<{ id: string }>>('/api/v1/users', { name, email, password }),
    );
  }

  currentUser(): Observable<UserProfile> {
    return this.data(this.http.get<ApiEnvelope<UserProfile>>('/api/v1/users/me'));
  }

  logout(refreshToken: string): Observable<unknown> {
    return this.http.post('/api/v1/login/logout', { refreshToken });
  }

  lines(): Observable<NetworkLine[]> {
    return this.data(this.http.get<ApiEnvelope<NetworkLine[]>>('/api/v1/lines'));
  }

  stops(): Observable<StopReference[]> {
    return this.data(this.http.get<ApiEnvelope<StopReference[]>>('/api/v1/stops'));
  }

  createStop(code: string, name: string): Observable<{ id: string }> {
    return this.data(this.http.post<ApiEnvelope<{ id: string }>>('/api/v1/stops', { code, name }));
  }

  createLine(
    code: string,
    name: string,
    defaultCapacity: number,
    stopIds: string[],
  ): Observable<{ id: string }> {
    return this.data(
      this.http.post<ApiEnvelope<{ id: string }>>('/api/v1/lines', {
        code,
        name,
        defaultCapacity,
        stopIds,
      }),
    );
  }

  upsertSchedule(
    lineId: string,
    serviceDayType: ServiceDayType,
    effectiveFrom: string,
    trips: Array<{
      capacityOverride: number | null;
      stopTimes: Array<{ stopId: string; expectedTime: string }>;
    }>,
  ): Observable<{ id: string }> {
    return this.data(
      this.http.put<ApiEnvelope<{ id: string }>>(
        `/api/v1/lines/${encodeURIComponent(lineId)}/schedules`,
        { serviceDayType, effectiveFrom, trips },
      ),
    );
  }

  lineTrips(lineId: string, date: string): Observable<ScheduledTrip[]> {
    const query = encodeURIComponent(date);
    return this.data(
      this.http.get<ApiEnvelope<ScheduledTrip[]>>(
        `/api/v1/lines/${encodeURIComponent(lineId)}/trips?date=${query}`,
      ),
    );
  }

  activeDisruptions(): Observable<ActiveDisruption[]> {
    return this.data(this.http.get<ApiEnvelope<ActiveDisruption[]>>('/api/v1/disruptions/active'));
  }

  createDisruption(disruption: {
    type: DisruptionType;
    scope: DisruptionScope;
    targetLineId: string | null;
    targetTripTemplateId: string | null;
    targetDate: string | null;
    startsAtUtc: string;
    endsAtUtc: string;
    delayMinutes: number | null;
    description: string;
    affectedStopIds: string[];
  }): Observable<{ id: string }> {
    return this.data(
      this.http.post<ApiEnvelope<{ id: string }>>('/api/v1/disruptions', disruption),
    );
  }

  closeDisruption(id: string): Observable<unknown> {
    return this.http.post(`/api/v1/disruptions/${encodeURIComponent(id)}/close`, {});
  }

  ticketTypes(includeWithdrawn = false): Observable<TicketType[]> {
    const query = includeWithdrawn ? '?includeWithdrawn=true' : '';
    return this.data(this.http.get<ApiEnvelope<TicketType[]>>(`/api/v1/ticket-types${query}`));
  }

  createTicketType(ticketType: {
    name: string;
    price: number;
    validityDurationMinutes: number;
    conditionsOfUse: string;
    permittedJourneys: number | null;
  }): Observable<{ id: string }> {
    return this.data(
      this.http.post<ApiEnvelope<{ id: string }>>('/api/v1/ticket-types', ticketType),
    );
  }

  myTickets(): Observable<Ticket[]> {
    return this.data(this.http.get<ApiEnvelope<Ticket[]>>('/api/v1/tickets/mine'));
  }

  acquireTicket(ticketTypeId: string, idempotencyKey: string): Observable<Ticket> {
    return this.data(
      this.http.post<ApiEnvelope<Ticket>>(
        '/api/v1/tickets/acquire',
        { ticketTypeId },
        { headers: new HttpHeaders({ 'Idempotency-Key': idempotencyKey }) },
      ),
    );
  }

  subscriptions(): Observable<Subscription[]> {
    return this.data(this.http.get<ApiEnvelope<Subscription[]>>('/api/v1/subscriptions'));
  }

  notifications(): Observable<InAppNotification[]> {
    return this.data(this.http.get<ApiEnvelope<InAppNotification[]>>('/api/v1/notifications'));
  }

  createSubscription(
    targetType: 1 | 2,
    targetId: string,
    emailEnabled: boolean,
    subscriberEmail: string | null,
  ): Observable<Subscription> {
    return this.data(
      this.http.post<ApiEnvelope<Subscription>>('/api/v1/subscriptions', {
        targetType,
        targetId,
        emailEnabled,
        inAppEnabled: true,
        isMuted: false,
        subscriberEmail,
      }),
    );
  }

  markNotificationRead(id: string): Observable<unknown> {
    return this.http.post(`/api/v1/notifications/${encodeURIComponent(id)}/read`, {});
  }

  updateSubscription(
    id: string,
    preferences: Pick<Subscription, 'emailEnabled' | 'inAppEnabled' | 'isMuted'>,
  ): Observable<unknown> {
    return this.http.put(`/api/v1/subscriptions/${encodeURIComponent(id)}`, preferences);
  }

  removeSubscription(id: string): Observable<unknown> {
    return this.http.delete(`/api/v1/subscriptions/${encodeURIComponent(id)}`);
  }

  staffOccupancy(tripTemplateId: string, date: string): Observable<StaffTripOccupancy> {
    return this.data(
      this.http.get<ApiEnvelope<StaffTripOccupancy>>(
        `/api/v1/staff/trips/${encodeURIComponent(tripTemplateId)}/${encodeURIComponent(date)}/occupancy`,
      ),
    );
  }

  validateTicket(
    ticketId: string,
    tripTemplateId: string,
    tripDate: string,
    timestampUtc: string,
  ): Observable<ValidationResult> {
    return this.data(
      this.http.post<ApiEnvelope<ValidationResult>>('/api/v1/validations', {
        ticketId,
        tripTemplateId,
        tripDate,
        timestampUtc,
      }),
    );
  }

  validationReport(from: string, to: string): Observable<ValidationReport> {
    const query = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
    return this.data(
      this.http.get<ApiEnvelope<ValidationReport>>(`/api/v1/staff/history/validations?${query}`),
    );
  }

  disruptionHistory(from: string, to: string): Observable<PagedResult<ActiveDisruption>> {
    const query = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
    return this.data(
      this.http.get<ApiEnvelope<PagedResult<ActiveDisruption>>>(
        `/api/v1/staff/history/disruptions?${query}`,
      ),
    );
  }

  private data<T>(response: Observable<ApiEnvelope<T>>): Observable<T> {
    return response.pipe(
      map((envelope) => {
        if (envelope.data === null || envelope.data === undefined) {
          throw new Error(envelope.message || 'The server returned an empty response.');
        }
        return envelope.data;
      }),
    );
  }
}
