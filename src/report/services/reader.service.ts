import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import { until } from 'src/common/utils';
import { INPUT_FILES_PATH } from 'src/common/constants';
import { parse } from 'csv-parse/sync';
import { CustomerRecord, OrderRecord, PaymentRecord, SourceRow } from 'src/common/types';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { CustomerDto, OrderDto, PaymentDto } from 'src/dto';

@Injectable()
export class ReaderService implements OnModuleInit {
  private readonly logger = new Logger(ReaderService.name);

  async onModuleInit() {
    await this.ensureFilesExist();
  }

  // ----------------------------------- //

  private async ensureFilesExist() {
    // prettier-ignore
    const [error] = await until(() => Promise.all(
      Object.values(INPUT_FILES_PATH).map((path) => fs.access(path)))
    );

    if (error) {
      this.logger.error('ReaderService::ensureFilesExist::access', INPUT_FILES_PATH, error);
      throw new Error('Input files do not exist');
    }
  }

  private async readFile(path: string) {
    const [error, content] = await until(() => fs.readFile(path, 'utf-8'));

    if (error) {
      this.logger.error('ReaderService::readFile::readFile', path, error);
      throw new Error('Failed to read file');
    }

    if (content.trim().length === 0) {
      this.logger.error('ReaderService::readFile::readFile', path, content, 'File is empty');
      throw new Error('File is empty');
    }

    return content;
  }

  private async readCSV(path: string) {
    const content = await this.readFile(path);
    const [error, records] = await until(() =>
      parse(content, {
        delimiter: ',',
        encoding: 'utf-8',
        skipEmptyLines: true,
        skipRecordsWithEmptyValues: true,
        trim: true,
        columns: (header) => {
          return header.map((col) => col.replace(/_id/g, 'Id'));
        },
        // cast: (v, c) => {
        //   if (c.column !== 'amount') return v;
        //   const toFloat = round(v);
        //   if (!isFinite(toFloat) || isNaN(toFloat)) {
        //     this.logger.error('ReaderService::readCSV::parse::cast::invalid.number', toFloat);
        //     throw new Error('Invalid number');
        //   }
        //   return toFloat;
        // },
      })
    );

    if (error) {
      this.logger.error('ReaderService::readCSV::parse', path, error);
      throw new Error('Failed to parse CSV file');
    }

    return records as OrderRecord[] | PaymentRecord[];
  }

  private async readJSON(path: string) {
    const content = await this.readFile(path);
    const [error, data] = await until(() => JSON.parse(content) as CustomerRecord[]);

    if (error) {
      this.logger.error('ReaderService::readJSON::parse', path, error);
      throw new Error('Failed to parse JSON file');
    }

    return data;
  }

  private async validateRows<T extends object>(dto: ClassConstructor<T>, rows: SourceRow[], source: string) {
    const instances = plainToInstance(dto, rows, {
      enableImplicitConversion: false,
      exposeDefaultValues: true,
    });

    const errors: ValidationError[][] = [];
    for (const instance of instances) {
      const rowErrors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
      if (rowErrors.length > 0) errors.push(rowErrors);
    }

    if (errors.length > 0) {
      this.logger.error('ReaderService::validateRows::validate', source, errors);
      throw new Error('Data validation failed');
    }

    return instances;
  }

  // ----------------------------------- //

  async readInputFiles() {
    const [customers, orders, payments] = await Promise.all([
      this.readJSON(INPUT_FILES_PATH.customers),
      this.readCSV(INPUT_FILES_PATH.orders),
      this.readCSV(INPUT_FILES_PATH.payments),
    ]);

    const [validatedCustomers, validatedOrders, validatedPayments] = await Promise.all([
      this.validateRows(CustomerDto, customers, INPUT_FILES_PATH.customers),
      this.validateRows(OrderDto, orders, INPUT_FILES_PATH.orders),
      this.validateRows(PaymentDto, payments, INPUT_FILES_PATH.payments),
    ]);

    return { customers: validatedCustomers, orders: validatedOrders, payments: validatedPayments };
  }
}
