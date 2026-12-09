import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthSession } from './core/auth-session';

interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  badge?: string;
}

const publicNavigation: NavigationItem[] = [
  { label: 'Overview', path: '/', icon: '⌂' },
  { label: 'Network & trips', path: '/network', icon: '≋' },
];

const passengerNavigation: NavigationItem[] = [
  ...publicNavigation,
  { label: 'My tickets', path: '/tickets', icon: '▤' },
  { label: 'Updates', path: '/updates', icon: '◉' },
];

const staffNavigation: NavigationItem[] = [
  ...publicNavigation,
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
  protected readonly session = inject(AuthSession);
  protected readonly navigation = computed(() => {
    if (this.session.isStaff()) return staffNavigation;
    return this.session.isAuthenticated() ? passengerNavigation : publicNavigation;
  });

  protected signOut(): void {
    this.session.signOut().subscribe({
      error: () => this.session.clear(),
    });
  }
}
