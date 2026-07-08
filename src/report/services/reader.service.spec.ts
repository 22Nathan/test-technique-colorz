import { ReaderService } from './reader.service';

const FIXTURE_SET = {
  valid: 'valid',
  missingFile: 'missing-file',
  customerAdditionalField: 'customer-additional-field',
  customerBadType: 'customer-bad-type',
  customerMissingField: 'customer-missing-field',
  customerInvalidJson: 'customer-invalid-json',
  orderAdditionalField: 'order-additional-field',
  orderBadType: 'order-bad-type',
  orderMissingField: 'order-missing-field',
  orderInvalidCsv: 'order-invalid-csv',
  paymentAdditionalField: 'payment-additional-field',
  paymentNegativeAmount: 'payment-negative-amount',
  paymentMissingField: 'payment-missing-field',
} as const;

let fixtureSet: string = FIXTURE_SET.valid;

jest.mock('src/common/constants', () => {
  const path = jest.requireActual<typeof import('node:path')>('node:path');
  const baseDir = path.resolve(process.cwd(), 'test/fixtures/reader');

  return {
    INPUT_FILES_PATH: {
      get customers() {
        return path.join(baseDir, fixtureSet, 'customers.json');
      },
      get orders() {
        return path.join(baseDir, fixtureSet, 'orders.csv');
      },
      get payments() {
        return path.join(baseDir, fixtureSet, 'payments.csv');
      },
    },
    DECIMAL_REGEX: /^\d+(\.\d+)?$/,
  };
});

describe('ReaderService', () => {
  let readerService: ReaderService;

  beforeEach(() => {
    readerService = new ReaderService();
  });

  // ----------------------------------- //

  it('should verify inputs files path on module init', async () => {
    fixtureSet = FIXTURE_SET.valid;
    await expect(readerService.onModuleInit()).resolves.toBeUndefined();
  });

  // ----------------------------------- //

  it('should fail on module init when one input file path is missing', async () => {
    fixtureSet = FIXTURE_SET.missingFile;
    await expect(readerService.onModuleInit()).rejects.toThrow('Input files do not exist');
  });

  // ----------------------------------- //

  it('should read and validate valid fixtures', async () => {
    fixtureSet = FIXTURE_SET.valid;

    const result = await readerService.readInputFiles();

    expect(result.customers).toHaveLength(2);
    expect(result.orders).toHaveLength(3);
    expect(result.payments).toHaveLength(3);

    expect(result.orders[0].amount).toEqual(120.5);
    expect(typeof result.orders[0].amount).toBe('number');
    expect(result.payments[1].amount).toEqual(60.49);
  });

  // ----------------------------------- //

  it('should fail when customers json is malformed', async () => {
    fixtureSet = FIXTURE_SET.customerInvalidJson;
    await expect(readerService.readInputFiles()).rejects.toThrow('Failed to parse JSON file');
  });

  // ----------------------------------- //

  it('should fail when orders csv is malformed', async () => {
    fixtureSet = FIXTURE_SET.orderInvalidCsv;
    await expect(readerService.readInputFiles()).rejects.toThrow('Failed to parse CSV file');
  });

  // ----------------------------------- //

  it.each([
    'customer-missing-field',
    'customer-additional-field',
    'customer-bad-type',
    'order-missing-field',
    'order-additional-field',
    'order-bad-type',
    'payment-missing-field',
    'payment-additional-field',
    'payment-negative-amount',
  ])('should reject invalid fixture set: %s', async (caseName) => {
    fixtureSet = caseName;
    await expect(readerService.readInputFiles()).rejects.toThrow('Data validation failed');
  });
});
