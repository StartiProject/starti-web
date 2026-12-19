import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { DiagnosticStore } from '../../core/diagnostic/diagnostic.store';

/**
 * Perfil (US-10, US-11): as cinco dimensões de 0 a 100, as duas mais fortes explicadas e o contexto
 * que vai orientar o plano. Barras em CSS, com o número em texto para quem usa leitor de tela.
 */
@Component({
  selector: 'app-profile',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfilePage {
  protected readonly store = inject(DiagnosticStore);
  private readonly router = inject(Router);

  protected readonly strongest = computed(() => {
    const profile = this.store.profile();
    if (!profile) return [];
    return profile.strongest
      .map((id) => profile.scores.find((s) => s.id === id))
      .filter((s) => s !== undefined);
  });

  constructor() {
    if (!this.store.loaded()) void this.store.load();
  }

  /** Começa um diagnóstico novo; este perfil continua guardado até o novo ser concluído. */
  protected async redo(): Promise<void> {
    if (await this.store.start()) await this.router.navigate(['/diagnostico']);
  }
}
