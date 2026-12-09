export class SalvarTrajetoriaDto {
  dataJogada: string;
  lateralidade: string;
  metricas: Record<string, unknown>;
  trajetoria: unknown[];
  observacoes?: string | null;
}
