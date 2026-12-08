import { Component, signal } from '@angular/core';

type StaffSection = 'network' | 'schedules' | 'tickets' | 'disruptions' | 'occupancy';

@Component({
  selector: 'app-staff-page',
  styleUrl: './staff.page.scss',
  templateUrl: './staff.page.html',
})
export class StaffPage {
  protected readonly section = signal<StaffSection>('network');
  protected readonly notice = signal('');

  protected selectSection(section: StaffSection): void {
    this.section.set(section);
    this.notice.set('');
  }

  protected showPreviewNotice(): void {
    this.notice.set('Preview only: this action will be connected to the backend later.');
  }
}
