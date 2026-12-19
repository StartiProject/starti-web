import { Component, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Router, RouterLink } from '@angular/router';
import { TERMS_VERSION } from '../../core/auth/auth.models';
import { AuthService, safeReturnUrl } from '../../core/auth/auth.service';
import { readProblem } from '../../core/http/problem';

/** Novo aceite dos termos (US-13): o que mudou desde a versão aceita e o aceite da versão atual. */
@Component({
  selector: 'app-terms-update',
  imports: [ReactiveFormsModule, MatButtonModule, MatCheckboxModule, RouterLink],
  template: `
    <section class="auth-card">
      <h1>Os termos mudaram</h1>
      <p class="subtitle">Versão {{ version }}. Para continuar, leia o que mudou e aceite.</p>

      <h2>O que mudou</h2>
      <ul>
        <li>
          Passamos a guardar as <strong>respostas do diagnóstico</strong> e o
          <strong>perfil</strong> calculado a partir delas.
        </li>
        <li>Elas servem só para indicar trilhas e montar o seu plano de estudos.</li>
        <li>Você pode pedir a exclusão desses dados como de qualquer outro (LGPD).</li>
      </ul>
      <p>
        <a routerLink="/termos" target="_blank">Ler os termos completos</a>
      </p>

      <mat-checkbox [formControl]="accepted"
        >Li e aceito os termos da versão {{ version }}</mat-checkbox
      >
      @if (accepted.touched && accepted.invalid) {
        <p class="field-error">Para continuar, aceite os termos.</p>
      }
      @if (formError(); as message) {
        <p class="form-error" role="alert">{{ message }}</p>
      }

      <button mat-flat-button type="button" (click)="accept()" [disabled]="submitting()">
        {{ submitting() ? 'Salvando…' : 'Aceitar e continuar' }}
      </button>
    </section>
  `,
  styleUrl: '../auth-form.scss',
  styles: `
    h2 {
      margin: var(--space-4) 0 var(--space-2);
      font-size: 1.125rem;
    }
    ul {
      padding-left: var(--space-6);
      line-height: 1.6;
    }
    a {
      color: var(--color-primary);
    }
    button {
      display: block;
      width: 100%;
      margin-top: var(--space-4);
      height: 48px;
    }
  `,
})
export class TermsUpdate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly voltar = input<string>();

  protected readonly version = TERMS_VERSION;
  protected readonly accepted = new FormControl(false, {
    nonNullable: true,
    validators: Validators.requiredTrue,
  });
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected accept(): void {
    this.formError.set(null);
    if (this.accepted.invalid) {
      this.accepted.markAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth.acceptTerms(this.version).subscribe({
      next: () => void this.router.navigateByUrl(safeReturnUrl(this.voltar())),
      error: (error: unknown) => {
        this.submitting.set(false);
        this.formError.set(readProblem(error).title);
      },
    });
  }
}
