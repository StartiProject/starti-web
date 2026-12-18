import { httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SystemInfo } from './system-info';

/**
 * Status da API. As URLs são relativas: em desenvolvimento o proxy do `ng serve` encaminha /api,
 * e em produção o nginx faz o mesmo. Assim o front não precisa saber o endereço da API.
 */
@Injectable({ providedIn: 'root' })
export class SystemInfoService {
  readonly info = httpResource<SystemInfo>(() => '/api/system/info');
}
