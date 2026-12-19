import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DiagnosticStore } from '../../core/diagnostic/diagnostic.store';

/** Área logada. O próximo passo muda com o diagnóstico: começar, continuar ou ver o perfil. */
@Component({
  selector: 'app-start',
  imports: [MatButtonModule, RouterLink],
  template: `
    <section class="start">
      <h1>Olá, {{ auth.firstName() }}!</h1>
      <p class="lead">{{ next().lead }}</p>

      <div class="next-step">
        <h2>Próximo passo</h2>
        @if (store.loaded()) {
          <a mat-flat-button [routerLink]="next().link">{{ next().action }}</a>
        } @else if (store.error(); as message) {
          <p class="error" role="alert">{{ message }}</p>
        } @else {
          <p class="muted">Carregando…</p>
        }
      </div>
    </section>
  `,
  styles: `
    h1 {
      margin: 0 0 var(--space-3);
      font-size: clamp(1.75rem, 4vw, 2.25rem);
    }
    .lead {
      max-width: 60ch;
      color: var(--color-text-muted);
      font-size: 1.125rem;
    }
    .next-step {
      margin-top: var(--space-6);
      padding: var(--space-6);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      h2 {
        margin: 0 0 var(--space-4);
        font-size: 1.125rem;
      }
    }
    .muted {
      color: var(--color-text-muted);
    }
    .error {
      color: var(--color-danger);
    }
  `,
})
export class Start {
  protected readonly auth = inject(AuthService);
  protected readonly store = inject(DiagnosticStore);

  protected readonly next = computed(() => {
    switch (this.store.stage()) {
      case 'in-progress':
        return {
          lead: 'Você começou o diagnóstico. Continue de onde parou: as respostas estão salvas.',
          action: 'Continuar o diagnóstico',
          link: '/diagnostico',
        };
      case 'completed':
        return {
          lead: 'Seu diagnóstico está pronto. Veja o perfil e as dimensões em que você se destaca.',
          action: 'Ver meu perfil',
          link: '/perfil',
        };
      default:
        return {
          lead: 'O primeiro passo é o diagnóstico: algumas perguntas para entender o seu perfil e indicar as trilhas que combinam com você.',
          action: 'Fazer meu diagnóstico',
          link: '/diagnostico',
        };
    }
  });

  constructor() {
    // Sempre recarrega: o estado pode ter mudado em outra aba ou outro aparelho.
    void this.store.load();
  }
}
