import { Component, signal } from '@angular/core';

interface Subscription {
  id: number;
  kind: 'Line' | 'Stop';
  name: string;
  detail: string;
  channels: string;
}

interface ServiceUpdate {
  id: number;
  line: string;
  title: string;
  description: string;
  time: string;
  kind: 'delay' | 'info';
}

@Component({
  selector: 'app-updates-page',
  styleUrl: './updates.page.scss',
  templateUrl: './updates.page.html',
})
export class UpdatesPage {
  protected readonly emailEnabled = signal(true);
  protected readonly inAppEnabled = signal(true);
  protected readonly subscriptions = signal<Subscription[]>([
    {
      id: 1,
      kind: 'Line',
      name: '28E',
      detail: 'Martim Moniz · Campo Ourique',
      channels: 'In-app, Email',
    },
    {
      id: 2,
      kind: 'Stop',
      name: 'Praça do Comércio',
      detail: 'Your saved stop',
      channels: 'In-app',
    },
    {
      id: 3,
      kind: 'Line',
      name: '15E',
      detail: 'Cais do Sodré · Algés',
      channels: 'In-app, Email',
    },
  ]);
  protected readonly updates = signal<ServiceUpdate[]>([
    {
      id: 1,
      line: '28E',
      title: 'Minor delays near Graça',
      description: 'Road works may add a few minutes to trips through Graça.',
      time: '08:30',
      kind: 'delay',
    },
    {
      id: 2,
      line: '15E',
      title: 'Stop change at Belém',
      description: 'Please use temporary stop 311 while works are underway.',
      time: '08:07',
      kind: 'info',
    },
  ]);
  protected readonly readUpdates = signal<number[]>([]);
  protected readonly notice = signal('');

  protected toggleChannel(channel: 'email' | 'inApp'): void {
    if (channel === 'email') {
      this.emailEnabled.update((enabled) => !enabled);
      return;
    }
    this.inAppEnabled.update((enabled) => !enabled);
  }

  protected removeSubscription(id: number): void {
    this.subscriptions.update((items) => items.filter((item) => item.id !== id));
    this.notice.set('Removed in this preview only. Changes are not saved to an account.');
  }

  protected markRead(id: number): void {
    this.readUpdates.update((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  protected markAllRead(): void {
    this.readUpdates.set(this.updates().map((update) => update.id));
  }

  protected isRead(id: number): boolean {
    return this.readUpdates().includes(id);
  }
}
