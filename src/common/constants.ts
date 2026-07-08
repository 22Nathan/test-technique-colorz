import * as path from 'node:path';

const INPUT_DIR = path.resolve(process.cwd(), 'input');
const INPUT_FILES_PATH = {
  customers: path.join(INPUT_DIR, 'customers.json'),
  orders: path.join(INPUT_DIR, 'orders.csv'),
  payments: path.join(INPUT_DIR, 'payments.csv'),
} as const;

const OUTPUT_DIR = path.resolve(process.cwd(), 'output');
const OUTPUT_FILE_PATH = path.join(OUTPUT_DIR, 'report.json');

// ----------------------------------- //

const ACCEPTABLE_GAP = 0.01;

// ----------------------------------- //

const DECIMAL_REGEX = /^-?\d+(\.\d+)?$/;

export { INPUT_DIR, INPUT_FILES_PATH, OUTPUT_DIR, OUTPUT_FILE_PATH, ACCEPTABLE_GAP, DECIMAL_REGEX };
