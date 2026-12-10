import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { apiErrorMessage } from '../core/api-error';
import { AuthSession } from '../core/auth-session';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-auth-page',
  styleUrl: './auth.page.scss',
  templateUrl: './auth.page.html',
})
export class AuthPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly session = inject(AuthSession);

  protected readonly mode = toSignal(
    this.route.data.pipe(
      map((data): 'login' | 'register' => (data['mode'] === 'register' ? 'register' : 'login')),
    ),
    {
      initialValue: this.route.snapshot.data['mode'] === 'register' ? 'register' : 'login',
    },
  );
  protected readonly notice = signal('');
  protected readonly submitting = signal(false);
  protected email = '';
  protected password = '';
  protected displayName = '';

  protected onSubmit(): void {
    this.notice.set('');
    this.submitting.set(true);

    const request =
      this.mode() === 'register'
        ? this.session.signUp(
            this.displayName.trim() || this.email.split('@')[0],
            this.email.trim(),
            this.password,
          )
        : this.session.signIn(this.email.trim(), this.password);

    request.subscribe({
      next: (user) => {
        const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination =
          requestedUrl?.startsWith('/') && !requestedUrl.startsWith('//')
            ? requestedUrl
            : user.role === 'Staff'
              ? '/staff'
              : '/';
        this.submitting.set(false);
        void this.router.navigateByUrl(destination);
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.notice.set(
          apiErrorMessage(
            error,
            this.mode() === 'register'
              ? 'We could not create your account. Check your details and try again.'
              : 'We could not sign you in. Check your details and try again.',
          ),
        );
      },
    });
  }
}
