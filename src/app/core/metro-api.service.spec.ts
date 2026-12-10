import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MetroApi } from './metro-api.service';

describe('MetroApi staff actions', () => {
  let api: MetroApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(MetroApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('preserves selected stop order when creating a line', () => {
    api.createLine('L1', 'Central', 50, ['stop-b', 'stop-a']).subscribe();

    const request = http.expectOne('/api/v1/lines');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      code: 'L1',
      name: 'Central',
      defaultCapacity: 50,
      stopIds: ['stop-b', 'stop-a'],
    });
    request.flush({ status: 0, message: 'Created', data: { id: 'line-1' } });
  });

  it('sends schedule time fields in the Core command shape', () => {
    api
      .upsertSchedule('line-1', 'Weekday', '2026-12-10', [
        {
          capacityOverride: null,
          stopTimes: [{ stopId: 'stop-1', expectedTime: '08:00:00' }],
        },
      ])
      .subscribe();

    const request = http.expectOne('/api/v1/lines/line-1/schedules');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      serviceDayType: 'Weekday',
      effectiveFrom: '2026-12-10',
      trips: [
        {
          capacityOverride: null,
          stopTimes: [{ stopId: 'stop-1', expectedTime: '08:00:00' }],
        },
      ],
    });
    request.flush({ status: 0, message: 'Saved', data: { id: 'schedule-1' } });
  });

  it('submits staff ticket validation with the Core endpoint and fields', () => {
    api.validateTicket('ticket-1', 'trip-1', '2026-12-10', '2026-12-10T08:00:00.000Z').subscribe();

    const request = http.expectOne('/api/v1/validations');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      ticketId: 'ticket-1',
      tripTemplateId: 'trip-1',
      tripDate: '2026-12-10',
      timestampUtc: '2026-12-10T08:00:00.000Z',
    });
    request.flush({
      status: 0,
      message: 'Accepted',
      data: {
        accepted: true,
        duplicate: false,
        reasonCode: null,
        remainingJourneys: 1,
        occupancy: 1,
        ticketState: 'Active',
      },
    });
  });
});
