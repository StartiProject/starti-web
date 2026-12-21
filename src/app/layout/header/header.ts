import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, MatButtonModule],
  template: `
    <header class="header">
      <a routerLink="/fila" class="brand" aria-label="StartTI Curadoria, fila de revisão"
        >Start<span>TI</span> <small>Curadoria</small></a
      >

      <nav class="actions">
        @if (auth.currentUser()) {
          <span class="greeting">Olá, {{ auth.firstName() }}</span>
          <button mat-stroked-button type="button" (click)="logout()">Sair</button>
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
