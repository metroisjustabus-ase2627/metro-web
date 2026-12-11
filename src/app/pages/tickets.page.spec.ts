import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MetroApi } from '../core/metro-api.service';
import { Ticket, TicketType } from '../core/metro-api.models';
import { TicketsPage } from './tickets.page';

const SAMPLE_TYPE: TicketType = {
  id: 'type-1',
  name: 'Single 1-ride',
  price: 1.5,
  validityDurationMinutes: 120,
  conditionsOfUse: 'Single journey',
  permittedJourneys: 1,
  isOnSale: true,
};

const SAMPLE_TICKET: Ticket = {
  id: '11111111-2222-4333-8444-555555555555',
  ticketTypeId: 'type-1',
  typeName: 'Single 1-ride',
  price: 1.5,
  validityDurationMinutes: 120,
  conditionsOfUse: 'Single journey',
  permittedJourneys: 1,
  remainingJourneys: 1,
  state: 'Active',
  purchasedAtUtc: '2026-12-11T18:00:00Z',
  expiresAtUtc: '2026-12-11T20:00:00Z',
};

describe('TicketsPage', () => {
  it('renders wallet ticket IDs and purchases tickets even without crypto.randomUUID (HTTP context)', () => {
    const api = {
      ticketTypes: vi.fn().mockReturnValue(of([SAMPLE_TYPE])),
      myTickets: vi
        .fn()
        .mockReturnValueOnce(of([]))
        .mockReturnValueOnce(of([SAMPLE_TICKET])),
      acquireTicket: vi.fn().mockReturnValue(of(SAMPLE_TICKET)),
    };

    const descriptor = Object.getOwnPropertyDescriptor(globalThis.crypto, 'randomUUID');
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      value: undefined,
      configurable: true,
    });

    try {
      TestBed.configureTestingModule({
        imports: [TicketsPage],
        providers: [{ provide: MetroApi, useValue: api }],
      });

      const fixture = TestBed.createComponent(TicketsPage);
      fixture.detectChanges();

      const buyButton = fixture.nativeElement.querySelector(
        '.offers-panel button',
      ) as HTMLButtonElement;
      buyButton.click();
      fixture.detectChanges();

      expect(api.acquireTicket).toHaveBeenCalledWith(
        'type-1',
        expect.stringMatching(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
        ),
      );
      expect(buyButton.textContent?.trim()).toBe('Buy');
      expect(fixture.nativeElement.textContent).toContain(SAMPLE_TICKET.id);
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis.crypto, 'randomUUID', descriptor);
      } else {
        delete (globalThis.crypto as { randomUUID?: unknown }).randomUUID;
      }
    }
  });

  it('reuses the same idempotency key when retrying a failed purchase', () => {
    const api = {
      ticketTypes: vi.fn().mockReturnValue(of([SAMPLE_TYPE])),
      myTickets: vi.fn().mockReturnValue(of([])),
      acquireTicket: vi
        .fn()
        .mockReturnValueOnce(throwError(() => new Error('Network error')))
        .mockReturnValueOnce(of(SAMPLE_TICKET)),
    };

    TestBed.configureTestingModule({
      imports: [TicketsPage],
      providers: [{ provide: MetroApi, useValue: api }],
    });

    const fixture = TestBed.createComponent(TicketsPage);
    fixture.detectChanges();

    const buyButton = fixture.nativeElement.querySelector(
      '.offers-panel button',
    ) as HTMLButtonElement;
    buyButton.click();
    fixture.detectChanges();
    buyButton.click();
    fixture.detectChanges();

    expect(api.acquireTicket).toHaveBeenCalledTimes(2);
    expect(api.acquireTicket.mock.calls[0][1]).toBe(api.acquireTicket.mock.calls[1][1]);
  });
});
