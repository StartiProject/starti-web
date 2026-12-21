import { Component, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { AuthService, safeReturnUrl } from '../../core/auth/auth.service';
import { readProblem } from '../../core/http/problem';
import { firstError } from '../form-errors';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './login.html',
  styleUrl: '../auth-form.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Para onde voltar depois de entrar (query string `?voltar=`). */
  readonly voltar = input<string>();

  /** `?motivo=sem-acesso`: o curatorGuard encerrou a sessão de uma conta que não é da curadoria. */
  readonly motivo = input<string>();

  protected readonly notice = computed(() =>
    this.motivo() === 'sem-acesso'
      ? 'Esta conta não tem acesso à curadoria. Entre com uma conta de curadoria.'
      : null,
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly error = firstError;

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      // A tela pode ser reaproveitada: o curatorGuard devolve uma conta comum para /entrar com outro motivo.
      next: () =>
        void this.router.navigateByUrl(safeReturnUrl(this.voltar())).finally(() => {
          this.submitting.set(false);
          this.form.controls.password.reset();
        }),
      error: (error: unknown) => {
        this.submitting.set(false);
        // A API responde sempre a mesma mensagem genérica, sem dizer se o e-mail existe (H3).
        this.formError.set(readProblem(error).title);
      },
    });
  }
}
