export interface EstatisticasResumoDto {
  gamesPlayed: number;
  totalPins: number;
  average: number;
  highGame: number;
}

export interface EstatisticasTorneioDto extends EstatisticasResumoDto {
  tournamentId: number;
  tournamentName: string;
  tipo: string;
}

export interface EstatisticasTotaisDto {
  playerId: number;
  playerName: string;
  oficial: EstatisticasResumoDto;
  privado: EstatisticasResumoDto;
  tournaments: EstatisticasTorneioDto[];
}

export interface ProgressaoMesDto {
  mes: number;
  oficial: EstatisticasResumoDto;
  privado: EstatisticasResumoDto;
}

export interface ProgressaoDto {
  ano: number;
  anosDisponiveis: number[];
  meses: ProgressaoMesDto[];
}
