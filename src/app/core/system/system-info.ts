/** Contrato de GET /api/system/info (SystemInfoResponse na API). */
export interface SystemInfo {
  name: string;
  version: string;
  environment: string;
}
