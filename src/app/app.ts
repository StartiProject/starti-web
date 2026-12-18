import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  template: `
    <app-header />
    <main class="content">
      <router-outlet />
    </main>
  `,
  styleUrl: './app.scss',
})
export class App {}
