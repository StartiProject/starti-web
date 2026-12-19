import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-start',
  imports: [MatButtonModule],
  template: `
    <section class="start">
      <h1>Olá, {{ auth.firstName() }}!</h1>
      <p class="lead">
        O primeiro passo é o diagnóstico: algumas perguntas para entender o seu perfil e indicar as
        trilhas que combinam com você.
      </p>

      <div class="next-step">
        <h2>Próximo passo</h2>
        <button mat-flat-button type="button" disabled>Fazer meu diagnóstico</button>
        <p class="soon">Em breve: o diagnóstico chega na próxima versão.</p>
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
    .soon {
      margin: var(--space-3) 0 0;
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }
  `,
})
export class Start {
  protected readonly auth = inject(AuthService);
}
