import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MetroApi } from '../core/metro-api.service';
import { StaffPage } from './staff.page';

describe('StaffPage', () => {
  const api = {
    lines: vi.fn().mockReturnValue(of([])),
    stops: vi.fn().mockReturnValue(of([])),
    activeDisruptions: vi.fn().mockReturnValue(of([])),
    ticketTypes: vi.fn().mockReturnValue(of([])),
    createStop: vi.fn().mockReturnValue(of({ id: 'stop-1' })),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [StaffPage],
      providers: [{ provide: MetroApi, useValue: api }],
    });
  });

  it('renders staff action forms', () => {
    const fixture = TestBed.createComponent(StaffPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Create stop');
    expect(fixture.nativeElement.textContent).toContain('Create line');
    expect(fixture.nativeElement.textContent).toContain('Disruptions');
    expect(fixture.nativeElement.textContent).toContain('Validator');
  });
});
