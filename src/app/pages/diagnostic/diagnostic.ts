import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import {
  Answer,
  Answers,
  Question,
  QuestionBlock,
  SCALE_MAX,
  SCALE_MIN,
  isAnswered,
} from '../../core/diagnostic/diagnostic.models';
import { DiagnosticStore } from '../../core/diagnostic/diagnostic.store';

type BlockForm = FormGroup<Record<string, FormControl<string | number | null>>>;

const SCALE = Array.from({ length: SCALE_MAX - SCALE_MIN + 1 }, (_, i) => SCALE_MIN + i);

/**
 * Diagnóstico (US-07, US-08, US-09). O formulário sai inteiro do questionário que a API devolve: um passo
 * do stepper por bloco, uma pergunta por controle. Cada "Continuar" grava o bloco, então dá para fechar
 * a aba e voltar depois do ponto em que parou.
 */
@Component({
  selector: 'app-diagnostic',
  imports: [ReactiveFormsModule, MatButtonModule, MatRadioModule, MatStepperModule],
  templateUrl: './diagnostic.html',
  styleUrl: './diagnostic.scss',
})
export class DiagnosticPage {
  protected readonly store = inject(DiagnosticStore);
  private readonly router = inject(Router);
  private readonly stepper = viewChild(MatStepper);

  protected readonly scale = SCALE;
  protected readonly forms = signal<BlockForm[]>([]);
  /** Bloco em que a pessoa parou: o primeiro com pergunta sem resposta. */
  protected readonly startIndex = signal(0);
  protected readonly blockError = signal<string | null>(null);
  protected readonly vertical = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 599.98px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  constructor() {
    void this.init();
  }

  private async init(): Promise<void> {
    if (!this.store.loaded()) await this.store.load();
    if (this.store.stage() === 'in-progress') this.buildForms();
  }

  protected async begin(): Promise<void> {
    if (await this.store.start()) this.buildForms();
  }

  /** Grava o bloco e avança. No último bloco, conclui e mostra o perfil. */
  protected async next(index: number, block: QuestionBlock): Promise<void> {
    const form = this.forms()[index];
    this.blockError.set(null);
    if (form.invalid) {
      form.markAllAsTouched();
      this.blockError.set('Responda todas as perguntas deste bloco para continuar.');
      return;
    }

    if (!(await this.store.saveAnswers(this.toAnswers(block, form)))) {
      if (this.store.conflict()) this.patchForms();
      return;
    }

    const last = index === this.forms().length - 1;
    if (!last) {
      this.stepper()?.next();
      return;
    }
    if (await this.store.complete()) await this.router.navigate(['/perfil']);
  }

  protected back(): void {
    this.blockError.set(null);
    this.stepper()?.previous();
  }

  protected showError(form: BlockForm, question: Question): boolean {
    const control = form.controls[question.id];
    return control.touched && control.invalid;
  }

  protected scaleLabel(value: number): string {
    if (value === SCALE_MIN) return `${value}, discordo totalmente`;
    if (value === SCALE_MAX) return `${value}, concordo totalmente`;
    return `${value}`;
  }

  private buildForms(): void {
    const blocks = this.store.questionnaire()?.blocks ?? [];
    this.forms.set(
      blocks.map(
        (block) =>
          new FormGroup(
            Object.fromEntries(
              block.questions.map((q) => [
                q.id,
                new FormControl<string | number | null>(null, Validators.required),
              ]),
            ),
          ),
      ),
    );
    this.patchForms();

    const answers = this.store.answers();
    const pending = blocks.findIndex((b) => b.questions.some((q) => !isAnswered(q, answers[q.id])));
    this.startIndex.set(pending === -1 ? blocks.length - 1 : pending);
  }

  /** Coloca nos controles as respostas que o servidor tem (ao retomar, ou depois de um conflito). */
  private patchForms(): void {
    const answers = this.store.answers();
    const blocks = this.store.questionnaire()?.blocks ?? [];
    blocks.forEach((block, i) => {
      for (const q of block.questions) {
        const answer = answers[q.id];
        const value = answer ? (q.type === 'scale' ? answer.scale : answer.optionId) : null;
        this.forms()[i]?.controls[q.id].setValue(value);
      }
    });
  }

  private toAnswers(block: QuestionBlock, form: BlockForm): Answers {
    return Object.fromEntries(
      block.questions.map((q): [string, Answer] => {
        const value = form.controls[q.id].value;
        return [
          q.id,
          q.type === 'scale'
            ? { optionId: null, scale: Number(value) }
            : { optionId: String(value), scale: null },
        ];
      }),
    );
  }
}
