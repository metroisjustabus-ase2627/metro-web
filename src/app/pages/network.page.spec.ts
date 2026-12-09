import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MetroApi } from '../core/metro-api.service';
import { NetworkPage } from './network.page';

describe('NetworkPage', () => {
  it('renders line and scheduled trip data returned by Metro Core', () => {
    const api = {
      lines: vi.fn().mockReturnValue(
        of([
          {
            id: 'line-1',
            code: 'L1',
            name: 'Central',
            defaultCapacity: 50,
            isActive: true,
            stops: [
              { stopId: 'stop-1', code: 'S1', name: 'Central Station', orderIndex: 1 },
              { stopId: 'stop-2', code: 'S2', name: 'City Hall', orderIndex: 2 },
            ],
          },
        ]),
      ),
      lineTrips: vi.fn().mockReturnValue(
        of([
          {
            tripTemplateId: 'trip-1',
            lineId: 'line-1',
            lineCode: 'L1',
            lineName: 'Central',
            date: '2026-12-09',
            serviceDayType: 'Weekday',
            isCancelled: false,
            effectiveDelayMinutes: null,
            occupancyLevel: 'Low',
            stopTimes: [
              {
                stopId: 'stop-1',
                stopCode: 'S1',
                stopName: 'Central Station',
                stopOrder: 1,
                scheduledTime: '09:00:00',
                expectedTime: '09:00:00',
                isSkipped: false,
              },
            ],
            activeDisruptions: [],
          },
        ]),
      ),
    };
    TestBed.configureTestingModule({
      imports: [NetworkPage],
      providers: [{ provide: MetroApi, useValue: api }],
    });

    const fixture = TestBed.createComponent(NetworkPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Central');
    expect(fixture.nativeElement.textContent).toContain('Central Station');
    expect(api.lineTrips).toHaveBeenCalledWith('line-1', expect.any(String));
  });
});
