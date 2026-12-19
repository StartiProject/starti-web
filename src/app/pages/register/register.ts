import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { TERMS_VERSION } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { readProblem } from '../../core/http/problem';
import { applyServerErrors, firstError } from '../form-errors';

/** As mesmas regras do validador da API (RegisterUserValidator), para o erro aparecer antes do envio. */
const lettersAndDigits = /^(?=.*\p{L})(?=.*\d).*$/u;

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: './register.html',
  styleUrl: '../auth-form.scss',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(128),
        Validators.pattern(lettersAndDigits),
      ],
    ],
    isAdult: [false, Validators.requiredTrue],
    acceptedTerms: [false, Validators.requiredTrue],
  });

  /** O botão só libera com a declaração de 18+ e o aceite dos termos (H1, H2). */
  protected readonly canSubmit = toSignal(
    this.form.valueChanges.pipe(map((v) => !!v.isAdult && !!v.acceptedTerms)),
    { initialValue: false },
  );

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly termsVersion = TERMS_VERSION;
  protected readonly error = firstError;

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password, isAdult } = this.form.getRawValue();
    this.submitting.set(true);
    this.auth
      .register({ name, email, password, isAdult, acceptedTermsVersion: TERMS_VERSION })
      .subscribe({
        next: () => void this.router.navigateByUrl('/inicio'),
        error: (error: unknown) => {
          this.submitting.set(false);
          const problem = readProblem(error);
          const { acceptedTermsVersion, ...fields } = problem.fieldErrors;
          if (acceptedTermsVersion) fields['acceptedTerms'] = acceptedTermsVersion;
          if (!applyServerErrors(this.form, fields)) this.formError.set(problem.title);
        },
      });
  }
}
