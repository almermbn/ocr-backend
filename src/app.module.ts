import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArsenalModule } from './modules/arsenal/arsenal.module';
import { AuthModule } from './modules/auth/auth.module';
import { CamisasModule } from './modules/camisas/camisas.module';
import { EstatisticasModule } from './modules/estatisticas/estatisticas.module';
import { JogadoresModule } from './modules/jogadores/jogadores.module';
import { ParticipantesTorneioModule } from './modules/participantes-torneio/participantes-torneio.module';
import { PartidasModule } from './modules/partidas/partidas.module';
import { TorneiosModule } from './modules/torneios/torneios.module';
import { TrajetoriasModule } from './modules/trajetorias/trajetorias.module';
import { VersaoAppModule } from './modules/versao-app/versao-app.module';
import { OcrModule } from './ocr/ocr.module';
import { OpenaiModule } from './openai/openai.module';

const databaseImports =
  process.env.NODE_ENV === 'test'
    ? []
    : [
        TypeOrmModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            type: 'postgres',
            host: configService.get<string>('DB_HOST', 'localhost'),
            port: Number(configService.get<string>('DB_PORT', '5432')),
            username: configService.get<string>('DB_USERNAME', 'postgres'),
            password: configService.get<string>('DB_PASSWORD', 'postgres'),
            database: configService.get<string>('DB_NAME', 'ocr_backend'),
            autoLoadEntities: true,
            synchronize: true,
            schema: configService.get<string>('DB_SCHEMA', 'frametracker'),
          }),
        }),
      ];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ...databaseImports,
    AuthModule,
    OcrModule,
    OpenaiModule,
    JogadoresModule,
    TorneiosModule,
    PartidasModule,
    ParticipantesTorneioModule,
    ArsenalModule,
    CamisasModule,
    EstatisticasModule,
    VersaoAppModule,
    TrajetoriasModule,
  ],
})
export class AppModule {}
