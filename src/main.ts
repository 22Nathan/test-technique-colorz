import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WriterService, AggregationService, ReaderService } from './report/services';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const readerService = app.get(ReaderService);
  const aggregationService = app.get(AggregationService);
  const writerService = app.get(WriterService);

  const inputs = await readerService.readInputFiles();
  const report = aggregationService.aggregate(inputs);
  await writerService.writeReport(report);

  await app.close();
}
void bootstrap();
