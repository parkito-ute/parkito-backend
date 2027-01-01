import * as os from 'node:os';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'),
        retryAttempts: 3,
        serverSelectionTimeoutMS: 5000,
        // Evita el fallo de import('os') en Jest con el driver 7 de MongoDB
        runtimeAdapters: { os },
      }),
    }),
  ],
})
export class MongoModule {}
