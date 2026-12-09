import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { AuthSession } from '../core/auth-session';
import { InAppNotification, NetworkLine, StopReference, Subscription } from '../core/metro-api.models';
import { MetroApi } from '../core/metro-api.service';

@Component({
  imports: [DatePipe, FormsModule],
  selector: 'app-updates-page',
  styleUrl: './updates.page.scss',
  templateUrl: './updates.page.html',
})
export class UpdatesPage {
  private readonly api = inject(MetroApi);
  private readonly session = inject(AuthSession);
  protected readonly lines = signal<NetworkLine[]>([]);
  protected readonly stops = signal<StopReference[]>([]);
  protected readonly subscriptions = signal<Subscription[]>([]);
  protected readonly updates = signal<InAppNotification[]>([]);
  protected readonly selectedTarget = signal('');
  protected readonly emailEnabled = signal(false);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly busyId = signal('');

  protected readonly unreadCount = computed(
    () => this.updates().filter((update) => !update.readAtUtc).length,
  );

  constructor() {
    this.load();
  }

  protected createSubscription(): void {
    const [kind, targetId] = this.selectedTarget().split(':');
    if (!targetId || (kind !== 'Line' && kind !== 'Stop')) return;

    this.error.set('');
    this.notice.set('');
    this.busyId.set('create');
    this.api
      .createSubscription(
        kind === 'Line' ? 1 : 2,
        targetId,
        this.emailEnabled(),
        this.emailEnabled() ? this.session.user()?.email ?? null : null,
      )
      .subscribe({
        next: () => {
          this.selectedTarget.set('');
          this.notice.set('Subscription added.');
          this.busyId.set('');
          this.loadSubscriptions();
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'Could not add this subscription.'));
          this.busyId.set('');
        },
      });
  }

  protected toggleChannel(subscription: Subscription, channel: 'email' | 'inApp'): void {
    const preferences = {
      emailEnabled:
        channel === 'email' ? !subscription.emailEnabled : subscription.emailEnabled,
      inAppEnabled:
        channel === 'inApp' ? !subscription.inAppEnabled : subscription.inAppEnabled,
      isMuted: subscription.isMuted,
    };
    this.saveSubscription(subscription.id, preferences);
  }

  protected removeSubscription(subscription: Subscription): void {
    this.error.set('');
    this.notice.set('');
    this.busyId.set(subscription.id);
    this.api.removeSubscription(subscription.id).subscribe({
      next: () => {
        this.notice.set('Subscription removed.');
        this.busyId.set('');
        this.loadSubscriptions();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not remove this subscription.'));
        this.busyId.set('');
      },
    });
  }

  protected markRead(update: InAppNotification): void {
    if (update.readAtUtc || this.busyId()) return;
    this.busyId.set(update.id);
    this.api.markNotificationRead(update.id).subscribe({
      next: () => {
        this.updates.update((items) =>
          items.map((item) =>
            item.id === update.id ? { ...item, readAtUtc: new Date().toISOString() } : item,
          ),
        );
        this.busyId.set('');
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not mark this update as read.'));
        this.busyId.set('');
      },
    });
  }

  protected markAllRead(): void {
    const unread = this.updates().filter((update) => !update.readAtUtc);
    if (unread.length === 0 || this.busyId()) return;
    this.busyId.set('all');
    forkJoin(unread.map((update) => this.api.markNotificationRead(update.id))).subscribe({
      next: () => {
        const readAtUtc = new Date().toISOString();
        this.updates.update((items) => items.map((item) => ({ ...item, readAtUtc })));
        this.busyId.set('');
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not update all notifications.'));
        this.busyId.set('');
      },
    });
  }

  protected targetLabel(targetType: string, targetId: string): string {
    if (targetType === 'Line') {
      return this.lines().find((line) => line.id === targetId)?.code ?? 'Line';
    }
    if (targetType === 'Stop') {
      return this.stops().find((stop) => stop.id === targetId)?.name ?? 'Stop';
    }
    return 'Scheduled trip';
  }

  private saveSubscription(
    id: string,
    preferences: Pick<Subscription, 'emailEnabled' | 'inAppEnabled' | 'isMuted'>,
  ): void {
    this.error.set('');
    this.busyId.set(id);
    this.api.updateSubscription(id, preferences).subscribe({
      next: () => {
        this.busyId.set('');
        this.loadSubscriptions();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not save notification preferences.'));
        this.busyId.set('');
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.lines().subscribe({
      next: (lines) => this.lines.set(lines),
      error: (error: unknown) => this.error.set(apiErrorMessage(error, 'Could not load lines.')),
    });
    this.api.stops().subscribe({
      next: (stops) => this.stops.set(stops),
      error: (error: unknown) => this.error.set(apiErrorMessage(error, 'Could not load stops.')),
    });
    this.loadSubscriptions();
    this.api.notifications().subscribe({
      next: (updates) => {
        this.updates.set(updates);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Could not load your notifications.'));
        this.loading.set(false);
      },
    });
  }

  private loadSubscriptions(): void {
    this.api.subscriptions().subscribe({
      next: (subscriptions) => this.subscriptions.set(subscriptions),
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Could not load your subscriptions.')),
    });
  }
}
