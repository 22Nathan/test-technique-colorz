import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import { OUTPUT_DIR, OUTPUT_FILE_PATH } from 'src/common/constants';
import { ReportRecord } from 'src/common/types';
import { until } from 'src/common/utils';

@Injectable()
export class WriterService implements OnModuleInit {
  private readonly logger = new Logger(WriterService.name);

  async onModuleInit() {
    await this.writeOutputDir();
  }

  // ----------------------------------- //

  private async writeOutputDir() {
    const [error] = await until(() => fs.mkdir(OUTPUT_DIR, { recursive: true }));

    if (error) {
      this.logger.error('WriterService::writeFile::mkdir', OUTPUT_DIR, error);
      throw new Error('Failed to create output directory');
    }
  }

  // ----------------------------------- //

  async writeReport(report: ReportRecord[]) {
    const [errorStringify, stringifiedReport] = await until(() => JSON.stringify(report, null, 2));

    if (errorStringify) {
      this.logger.error('WriterService::writeReport::stringify', errorStringify);
      throw new Error('Failed to stringify report');
    }

    const [error] = await until(() => fs.writeFile(OUTPUT_FILE_PATH, stringifiedReport, 'utf-8'));

    if (error) {
      this.logger.error('WriterService::writeReport::writeFile', OUTPUT_FILE_PATH, error);
      throw new Error('Failed to write report file');
    }
  }
}
