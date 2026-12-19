import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, MatButtonModule],
  template: `
    <header class="header">
      <a
        [routerLink]="auth.isAuthenticated() ? '/inicio' : '/'"
        class="brand"
        aria-label="StartTI, página inicial"
        >Start<span>TI</span></a
      >

      <nav class="actions">
        @if (auth.currentUser()) {
          <span class="greeting">Olá, {{ auth.firstName() }}</span>
          <button mat-stroked-button type="button" (click)="logout()">Sair</button>
        } @else {
          <a mat-button routerLink="/entrar">Entrar</a>
          <a mat-flat-button routerLink="/cadastro">Criar conta</a>
        }
      </nav>
    </header>
  `,
  styleUrl: './header.scss',
})
export class Header {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected logout(): void {
    this.auth.logout().subscribe({ complete: () => void this.router.navigateByUrl('/entrar') });
  }
}
