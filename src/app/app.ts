import { Component, computed, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

type UserRole = 'Passenger' | 'Staff';

interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  badge?: string;
}

const passengerNavigation: NavigationItem[] = [
  { label: 'Overview', path: '/', icon: '⌂' },
  { label: 'Network & trips', path: '/network', icon: '≋' },
  { label: 'My tickets', path: '/tickets', icon: '▤' },
  { label: 'Updates', path: '/updates', icon: '◉', badge: '2' },
];

const staffNavigation: NavigationItem[] = [
  { label: 'Overview', path: '/', icon: '⌂' },
  { label: 'Network & trips', path: '/network', icon: '≋' },
  { label: 'Operations', path: '/staff', icon: '▦' },
  { label: 'History & reports', path: '/history', icon: '▥' },
];

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly role = signal<UserRole>('Passenger');
  protected readonly navigation = computed(() =>
    this.role() === 'Staff' ? staffNavigation : passengerNavigation,
  );

  protected toggleRole(): void {
    this.role.update((role) => (role === 'Passenger' ? 'Staff' : 'Passenger'));
  }
}
