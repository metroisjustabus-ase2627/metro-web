import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render public navigation and account entry points', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Network & trips');
    expect(compiled.textContent).toContain('Create account');
    expect(compiled.textContent).not.toContain('UI PREVIEW');
  });

  it('should redirect unauthenticated staff navigation to login', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/staff');
    fixture.detectChanges();

    expect(router.url).toContain('/login');
    expect(fixture.nativeElement.textContent).toContain('Sign in to Metro');
  });

  it('should update the auth form when navigating between login and registration', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/login');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.auth-form-wrap h2')?.textContent).toContain(
      'Sign in to Metro',
    );

    await router.navigateByUrl('/register');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.auth-form-wrap h2')?.textContent).toContain(
      'Create your account',
    );
  });
});
