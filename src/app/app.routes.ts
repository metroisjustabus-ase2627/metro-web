import { Routes } from '@angular/router';
import { passengerGuard, staffGuard } from './core/auth.guards';
import { AuthPage } from './pages/auth.page';
import { DashboardPage } from './pages/dashboard.page';
import { HistoryPage } from './pages/history.page';
import { NetworkPage } from './pages/network.page';
import { StaffPage } from './pages/staff.page';
import { TicketsPage } from './pages/tickets.page';
import { UpdatesPage } from './pages/updates.page';

export const routes: Routes = [
  { path: '', component: DashboardPage, title: 'Overview | Metro' },
  { path: 'network', component: NetworkPage, title: 'Network & trips | Metro' },
  {
    path: 'tickets',
    component: TicketsPage,
    canActivate: [passengerGuard],
    title: 'Tickets | Metro',
  },
  {
    path: 'updates',
    component: UpdatesPage,
    canActivate: [passengerGuard],
    title: 'Your updates | Metro',
  },
  { path: 'staff', component: StaffPage, canActivate: [staffGuard], title: 'Operations | Metro' },
  {
    path: 'history',
    component: HistoryPage,
    canActivate: [staffGuard],
    title: 'History & reports | Metro',
  },
  { path: 'login', component: AuthPage, data: { mode: 'login' }, title: 'Sign in | Metro' },
  {
    path: 'register',
    component: AuthPage,
    data: { mode: 'register' },
    title: 'Create account | Metro',
  },
  { path: '**', redirectTo: '' },
];
