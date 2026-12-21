/** Contrato de GET /cms-api/api/rascunhos (PaginaDeRascunhosResponse no starti-cms-api). */
export interface Rascunho {
  id: string;
  tipo: string;
  titulo: string;
  status: string;
  criado_em: string;
}

export interface PaginaDeRascunhos {
  itens: Rascunho[];
  pagina: number;
  tamanho: number;
  total: number;
}
