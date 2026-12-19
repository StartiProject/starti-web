import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { SystemInfoService } from '../../core/system/system-info.service';

type ApiStatus = 'loading' | 'online' | 'offline';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatButtonModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly systemInfo = inject(SystemInfoService).info;

  protected readonly info = this.systemInfo.value;

  protected readonly status = computed<ApiStatus>(() => {
    if (this.systemInfo.isLoading()) return 'loading';
    return this.systemInfo.hasValue() ? 'online' : 'offline';
  });

  protected readonly steps = [
    {
      title: 'Diagnóstico',
      text: 'Perguntas objetivas e uma conversa curta para entender o seu perfil.',
    },
    {
      title: 'Caminho',
      text: 'De 1 a 3 trilhas de tecnologia que combinam com você, com o porquê de cada uma.',
    },
    { title: 'Plano de 30 dias', text: 'Passos semanais com conteúdos gratuitos em português.' },
    { title: 'Acompanhamento', text: 'Check-in semanal para ajustar o plano ao seu ritmo.' },
  ];

  protected retry(): void {
    this.systemInfo.reload();
  }
}
