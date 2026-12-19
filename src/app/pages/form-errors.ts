import { AbstractControl, FormGroup } from '@angular/forms';

/** Mensagens dos validadores do front, iguais às da API. `server` guarda a mensagem que veio da API. */
export function firstError(control: AbstractControl): string | null {
  if (!control.touched || !control.errors) return null;
  const e = control.errors;
  if (e['server']) return e['server'] as string;
  if (e['required']) return control.value === false ? null : 'Campo obrigatório.';
  if (e['email']) return 'Informe um e-mail válido.';
  if (e['minlength']) return `Use pelo menos ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `Use até ${e['maxlength'].requiredLength} caracteres.`;
  if (e['pattern']) return 'Use letras e números na senha.';
  return null;
}

/** Coloca os erros por campo da API nos controles. Devolve `false` se nenhum campo casou. */
export function applyServerErrors(form: FormGroup, fieldErrors: Record<string, string>): boolean {
  let applied = false;
  for (const [field, message] of Object.entries(fieldErrors)) {
    const control = form.get(field);
    if (!control) continue;
    control.setErrors({ ...control.errors, server: message });
    control.markAsTouched();
    applied = true;
  }
  return applied;
}
