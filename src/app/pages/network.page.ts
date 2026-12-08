import { Component, computed, signal } from '@angular/core';

interface RouteLine {
  id: string;
  name: string;
  from: string;
  to: string;
  frequency: string;
  status: 'On time' | 'Minor delays';
  color: string;
  stops: { name: string; time: string }[];
}

@Component({
  selector: 'app-network-page',
  styleUrl: './network.page.scss',
  templateUrl: './network.page.html',
})
export class NetworkPage {
  protected readonly query = signal('');
  protected readonly selectedId = signal('28E');
  protected readonly lines: RouteLine[] = [
    {
      id: '28E',
      name: 'Praça Martim Moniz',
      from: 'Praça do Comércio',
      to: 'Martim Moniz',
      frequency: 'Every 10 min',
      status: 'Minor delays',
      color: 'blue',
      stops: [
        { name: 'Praça do Comércio', time: '08:42' },
        { name: 'Sé', time: '08:47' },
        { name: 'Graça', time: '08:55' },
        { name: 'Martim Moniz', time: '09:03' },
      ],
    },
    {
      id: '15E',
      name: 'Belém Line',
      from: 'Cais do Sodré',
      to: 'Algés',
      frequency: 'Every 8 min',
      status: 'On time',
      color: 'green',
      stops: [
        { name: 'Cais do Sodré', time: '08:47' },
        { name: 'Santos', time: '08:53' },
        { name: 'Belém', time: '09:02' },
        { name: 'Algés', time: '09:14' },
      ],
    },
    {
      id: '714',
      name: 'Alameda Connection',
      from: 'Rossio',
      to: 'Silva e Albuquerque',
      frequency: 'Every 12 min',
      status: 'On time',
      color: 'orange',
      stops: [
        { name: 'Rossio', time: '08:54' },
        { name: 'Alameda', time: '09:02' },
        { name: 'Areeiro', time: '09:11' },
        { name: 'Silva e Albuquerque', time: '09:20' },
      ],
    },
    {
      id: '735',
      name: 'Oriente Connector',
      from: 'Cais do Sodré',
      to: 'Hospital Santa Maria',
      frequency: 'Every 15 min',
      status: 'On time',
      color: 'purple',
      stops: [
        { name: 'Cais do Sodré', time: '09:02' },
        { name: 'Baixa-Chiado', time: '09:09' },
        { name: 'Saldanha', time: '09:18' },
        { name: 'Hospital Santa Maria', time: '09:31' },
      ],
    },
  ];

  protected readonly filteredLines = computed(() => {
    const term = this.query().trim().toLowerCase();
    return this.lines.filter(
      (line) =>
        !term ||
        [line.id, line.name, line.from, line.to].some((value) =>
          value.toLowerCase().includes(term),
        ),
    );
  });

  protected readonly selectedLine = computed(
    () => this.lines.find((line) => line.id === this.selectedId()) ?? this.lines[0],
  );

  protected updateQuery(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.query.set(event.target.value);
    }
  }

  protected selectLine(id: string): void {
    this.selectedId.set(id);
  }
}
