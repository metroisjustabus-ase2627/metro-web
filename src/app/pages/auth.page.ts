import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-auth-page',
  styleUrl: './auth.page.scss',
  templateUrl: './auth.page.html',
})
export class AuthPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly mode = toSignal(
    this.route.data.pipe(
      map((data): 'login' | 'register' => (data['mode'] === 'register' ? 'register' : 'login')),
    ),
    {
      initialValue: this.route.snapshot.data['mode'] === 'register' ? 'register' : 'login',
    },
  );
  protected readonly notice = signal('');
  protected email = '';
  protected password = '';
  protected displayName = '';

  protected onSubmit(): void {
    this.notice.set('Preview only. No account request was sent or saved.');
  }
}
