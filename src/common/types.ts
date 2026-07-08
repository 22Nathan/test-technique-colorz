interface CustomerRecord {
  id: string;
  name: string;
  email: string;
}

interface OrderRecord {
  orderId: string;
  customerId: string;
  amount: number;
}

interface PaymentRecord {
  paymentId: string;
  customerId: string;
  amount: number;
}

interface AggregatedCustomer {
  totalOrders: number;
  totalOrderedAmount: number;
  totalPaidAmount: number;
}

interface Inputs {
  customers: CustomerRecord[];
  orders: OrderRecord[];
  payments: PaymentRecord[];
}

type ReportStatus = 'balanced' | 'underpaid' | 'overpaid';

type ReportRecord = CustomerRecord & AggregatedCustomer & { status: ReportStatus };

type SourceRow = CustomerRecord | OrderRecord | PaymentRecord;

export {
  CustomerRecord,
  OrderRecord,
  PaymentRecord,
  ReportStatus,
  ReportRecord,
  AggregatedCustomer,
  Inputs,
  SourceRow,
};
