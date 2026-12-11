import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { apiErrorMessage } from '../core/api-error';
import { MetroApi } from '../core/metro-api.service';
import { Ticket, TicketType } from '../core/metro-api.models';

function createIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return `idemp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-tickets-page',
  styleUrl: './tickets.page.scss',
  templateUrl: './tickets.page.html',
})
export class TicketsPage {
  private readonly api = inject(MetroApi);
  private readonly purchaseKeys = new Map<string, string>();
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly ticketTypes = signal<TicketType[]>([]);
  protected readonly tickets = signal<Ticket[]>([]);
  protected readonly loading = signal(true);
  protected readonly purchasingId = signal('');

  protected readonly activeTickets = computed(
    () => this.tickets().filter((ticket) => ticket.state.toLowerCase() === 'active').length,
  );
  protected readonly remainingJourneys = computed(() => {
    const tickets = this.tickets().filter((ticket) => ticket.state.toLowerCase() === 'active');
    if (tickets.some((ticket) => ticket.remainingJourneys === null)) return 'Unlimited';
    return tickets.reduce((total, ticket) => total + (ticket.remainingJourneys ?? 0), 0).toString();
  });

  constructor() {
    this.load();
  }

  protected purchase(type: TicketType): void {
    if (this.purchasingId()) return;
    this.error.set('');
    this.notice.set('');
    this.purchasingId.set(type.id);
    const idempotencyKey = this.purchaseKeys.get(type.id) ?? createIdempotencyKey();
    this.purchaseKeys.set(type.id, idempotencyKey);
    this.api.acquireTicket(type.id, idempotencyKey).subscribe({
      next: (ticket) => {
        this.notice.set(`${ticket.typeName} purchased successfully.`);
        this.purchaseKeys.delete(type.id);
        this.purchasingId.set('');
        this.loadTickets();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not purchase this ticket.'));
        this.purchasingId.set('');
      },
    });
  }

  protected validityText(minutes: number): string {
    if (minutes % 1440 === 0) return `${minutes / 1440} days`;
    if (minutes % 60 === 0) return `${minutes / 60} hours`;
    return `${minutes} minutes`;
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.ticketTypes().subscribe({
      next: (types) => this.ticketTypes.set(types),
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Could not load ticket types.')),
    });
    this.loadTickets();
  }

  private loadTickets(): void {
    this.api.myTickets().subscribe({
      next: (tickets) => {
        this.tickets.set(tickets);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load your tickets.'));
        this.loading.set(false);
      },
    });
  }
}
