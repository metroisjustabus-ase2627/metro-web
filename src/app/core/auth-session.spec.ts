import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthSession } from './auth-session';

describe('AuthSession', () => {
  let http: HttpTestingController;
  let session: AuthSession;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(AuthSession);
  });

  afterEach(() => http.verify());

  it('loads the signed-in user and sends the access token to the profile endpoint', () => {
    let signedInRole: string | undefined;
    session.signIn('rider@example.com', 'correct-password').subscribe((user) => {
      signedInRole = user.role;
    });

    http.expectOne('/api/v1/login').flush({
      status: 0,
      message: 'OK',
      data: { accessToken: 'access-token', refreshToken: 'refresh-token', expiresIn: 3600 },
    });
    const profileRequest = http.expectOne('/api/v1/users/me');
    expect(profileRequest.request.headers.get('Authorization')).toBe('Bearer access-token');
    profileRequest.flush({
      status: 0,
      message: 'OK',
      data: {
        id: 'a8ab42b0-198c-48af-805c-b897779c6244',
        name: 'Rider',
        email: 'rider@example.com',
        role: 'Passenger',
      },
    });

    expect(signedInRole).toBe('Passenger');
    expect(session.isAuthenticated()).toBe(true);
    expect(session.isStaff()).toBe(false);
  });
});
