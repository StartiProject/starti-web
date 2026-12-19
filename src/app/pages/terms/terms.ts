import { Component } from '@angular/core';
import { TERMS_VERSION } from '../../core/auth/auth.models';

/**
 * Texto dos termos exibido no cadastro. Ao mudar o conteúdo, suba `TERMS_VERSION` e `Terms:CurrentVersion`
 * na API juntos: o aceite gravado aponta para esta versão.
 */
@Component({
  selector: 'app-terms',
  template: `
    <article class="terms">
      <h1>Termos de uso e política de privacidade</h1>
      <p class="version">Versão {{ version }}</p>

      <h2>O que é o StartTI</h2>
      <p>
        Um orientador de carreira em tecnologia. Ele sugere trilhas de estudo e um plano de 30 dias
        a partir das suas respostas. As sugestões são orientação, não garantia de emprego ou de
        resultado.
      </p>

      <h2>Quem pode usar</h2>
      <p>Por enquanto, só pessoas com 18 anos ou mais.</p>

      <h2>Dados que coletamos</h2>
      <ul>
        <li><strong>Nome e e-mail</strong>, para identificar a sua conta.</li>
        <li><strong>Senha</strong>, guardada apenas como hash; ninguém consegue lê-la.</li>
        <li>
          <strong>Registros de acesso</strong> (data do cadastro, logins, aceite destes termos),
          para a segurança da conta.
        </li>
        <li>
          <strong>Respostas do diagnóstico</strong> (o seu momento, o tempo que tem para estudar e
          as suas afinidades) e o <strong>perfil</strong> calculado a partir delas, para indicar
          trilhas e montar o seu plano.
        </li>
      </ul>
      <p>Não pedimos data de nascimento, documento nem telefone.</p>

      <h2>Como usamos</h2>
      <p>
        Só para entregar o serviço: o seu diagnóstico, o seu plano e o acompanhamento. Não vendemos
        nem compartilhamos os seus dados com terceiros para publicidade.
      </p>

      <h2>Seus direitos (LGPD)</h2>
      <p>
        Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento. Enquanto a
        exclusão pela própria conta não estiver disponível, o pedido é feito pelo canal de contato
        do projeto.
      </p>

      <h2>Mudanças</h2>
      <p>Se estes termos mudarem, a versão muda e pediremos um novo aceite.</p>
      <ul>
        <li>
          <strong>2027-01:</strong> passamos a guardar as respostas do diagnóstico e o perfil
          calculado a partir delas.
        </li>
        <li><strong>2026-12:</strong> primeira versão.</li>
      </ul>
    </article>
  `,
  styles: `
    .terms {
      max-width: 70ch;
      line-height: 1.6;
    }
    h1 {
      margin: 0;
    }
    h2 {
      margin-top: var(--space-6);
      font-size: 1.125rem;
    }
    .version {
      color: var(--color-text-muted);
    }
  `,
})
export class Terms {
  protected readonly version = TERMS_VERSION;
}
