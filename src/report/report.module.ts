import { Module } from '@nestjs/common';
import { AggregationService, ReaderService, WriterService } from './services';

const providers = [AggregationService, ReaderService, WriterService];

@Module({
  providers: [...providers],
})
export class ReportModule {}
