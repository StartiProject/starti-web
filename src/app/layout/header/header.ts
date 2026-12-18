import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header class="header">
      <a routerLink="/" class="brand" aria-label="StartTI, página inicial">Start<span>TI</span></a>
    </header>
  `,
  styleUrl: './header.scss',
})
export class Header {}
