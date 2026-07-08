import * as fs from 'node:fs/promises';
import { WriterService } from './writer.service';
import { OUTPUT_DIR, OUTPUT_FILE_PATH } from 'src/common/constants';
import { ReportRecord } from 'src/common/types';

jest.mock('node:fs/promises', () => ({
  mkdir: jest.fn(),
  writeFile: jest.fn(),
}));

jest.mock('src/common/constants', () => {
  const path = jest.requireActual<typeof import('node:path')>('node:path');
  const OUTPUT_DIR = path.resolve(process.cwd(), 'output');
  const OUTPUT_FILE_PATH = path.join(OUTPUT_DIR, 'report.json');

  return { OUTPUT_DIR, OUTPUT_FILE_PATH };
});

describe('WriterService', () => {
  let writerService: WriterService;
  const mockedMkdir = fs.mkdir as jest.Mock;
  const mockedWriteFile = fs.writeFile as jest.Mock;

  beforeEach(() => {
    writerService = new WriterService();
    jest.clearAllMocks();
  });

  // ----------------------------------- //

  it('should create output directory on module init', async () => {
    mockedMkdir.mockResolvedValue(undefined);

    await expect(writerService.onModuleInit()).resolves.toBeUndefined();

    expect(mockedMkdir).toHaveBeenCalledTimes(1);
    expect(mockedMkdir).toHaveBeenCalledWith(OUTPUT_DIR, { recursive: true });
  });

  // ----------------------------------- //

  it('should throw if creating output directory fails', async () => {
    mockedMkdir.mockRejectedValue(new Error('mkdir failed'));

    await expect(writerService.onModuleInit()).rejects.toThrow('Failed to create output directory');
  });

  // ----------------------------------- //

  it('should write report file when payload is valid', async () => {
    mockedWriteFile.mockResolvedValue(undefined);

    const report: ReportRecord[] = [
      {
        id: 'c1',
        name: 'Alice Dupont',
        email: 'alice@example.com',
        totalOrders: 2,
        totalOrderedAmount: 160.49,
        totalPaidAmount: 160.49,
        status: 'balanced',
      },
    ];

    await expect(writerService.writeReport(report)).resolves.toBeUndefined();

    expect(mockedWriteFile).toHaveBeenCalledTimes(1);
    expect(mockedWriteFile).toHaveBeenCalledWith(OUTPUT_FILE_PATH, JSON.stringify(report, null, 2), 'utf-8');
  });

  // ----------------------------------- //

  it('should throw if report cannot be stringified', async () => {
    const circular: unknown[] = [];
    circular.push(circular);

    await expect(writerService.writeReport(circular as unknown as ReportRecord[])).rejects.toThrow(
      'Failed to stringify report'
    );

    expect(mockedWriteFile).not.toHaveBeenCalled();
  });

  // ----------------------------------- //

  it('should throw if writeFile fails', async () => {
    mockedWriteFile.mockRejectedValue(new Error('write failed'));

    const report: ReportRecord[] = [
      {
        id: 'c1',
        name: 'Alice Dupont',
        email: 'alice@example.com',
        totalOrders: 1,
        totalOrderedAmount: 100,
        totalPaidAmount: 80,
        status: 'underpaid',
      },
    ];

    await expect(writerService.writeReport(report)).rejects.toThrow('Failed to write report file');
  });
});
