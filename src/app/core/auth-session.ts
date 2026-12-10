import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { LoginTokens, UserProfile, UserRole } from './metro-api.models';
import { MetroApi } from './metro-api.service';

@Injectable({ providedIn: 'root' })
export class AuthSession {
  private readonly api = inject(MetroApi);
  private readonly tokens = signal<LoginTokens | null>(null);

  readonly user = signal<UserProfile | null>(null);
  readonly accessToken = computed(() => this.tokens()?.accessToken ?? null);
  readonly refreshToken = computed(() => this.tokens()?.refreshToken ?? null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isStaff = computed(() => this.user()?.role === 'Staff');

  signIn(email: string, password: string): Observable<UserProfile> {
    return this.api.login(email, password).pipe(
      tap((tokens) => this.tokens.set(tokens)),
      switchMap(() => this.api.currentUser()),
      tap((user) => {
        if (!this.isUserRole(user.role)) {
          throw new Error('The server returned an unsupported account role.');
        }
        this.user.set(user);
      }),
      catchError((error: unknown) => {
        this.clear();
        return throwError(() => error);
      }),
    );
  }

  signUp(name: string, email: string, password: string): Observable<UserProfile> {
    return this.api
      .register(name, email, password)
      .pipe(switchMap(() => this.signIn(email, password)));
  }

  signOut(): Observable<unknown> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) {
      this.clear();
      return of(undefined);
    }

    return this.api.logout(refreshToken).pipe(finalize(() => this.clear()));
  }

  clear(): void {
    this.tokens.set(null);
    this.user.set(null);
  }

  private isUserRole(role: string): role is UserRole {
    return role === 'Passenger' || role === 'Staff';
  }
}
