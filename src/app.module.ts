import { Module } from '@nestjs/common';
import { ToolsModule } from './tools/tools.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}), ToolsModule, PrismaModule, AnalyticsModule],
  exports: [PrismaModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
