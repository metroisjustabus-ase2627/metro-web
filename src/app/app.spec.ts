import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the passenger navigation and preview state', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Network & trips');
    expect(compiled.textContent).toContain('UI PREVIEW');
    expect(compiled.textContent).toContain('Passenger');
  });

  it('should switch the preview navigation to staff tools', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.role-switch')?.click();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Operations');
    expect(compiled.textContent).toContain('History & reports');
    expect(compiled.textContent).not.toContain('My tickets');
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
