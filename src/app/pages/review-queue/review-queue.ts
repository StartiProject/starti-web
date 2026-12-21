import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { PaginaDeRascunhos } from '../../core/drafts/drafts.models';

/**
 * Fila de revisão (US-18): os rascunhos que a IA gerou esperando a curadoria. A geração chega na US-20; até lá a
 * fila fica vazia. O nginx encaminha /cms-api para o serviço Python.
 */
@Component({
  selector: 'app-review-queue',
  imports: [DatePipe, MatButtonModule],
  templateUrl: './review-queue.html',
  styleUrl: './review-queue.scss',
})
export class ReviewQueue {
  protected readonly page = httpResource<PaginaDeRascunhos>(() => '/cms-api/api/rascunhos');

  protected reload(): void {
    this.page.reload();
  }
}
