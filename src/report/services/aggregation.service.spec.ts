import { AggregationService } from './aggregation.service';
import { Inputs } from 'src/common/types';

describe('AggregationService', () => {
  let aggregationService: AggregationService;

  beforeEach(() => {
    aggregationService = new AggregationService();
  });

  // ----------------------------------- //

  it('should aggregate balanced customer', () => {
    const inputs: Inputs = {
      customers: [{ id: 'c1', name: 'Alice', email: 'alice@example.com' }],
      orders: [
        { orderId: 'o1', customerId: 'c1', amount: 100 },
        { orderId: 'o2', customerId: 'c1', amount: 50 },
      ],
      payments: [{ paymentId: 'p1', customerId: 'c1', amount: 150 }],
    };

    const report = aggregationService.aggregate(inputs).shift();

    // expect(report).toMatchObject({
    //   id: 'c1',
    //   name: 'Alice',
    //   email: 'alice@example.com',
    //   totalOrders: 2,
    //   totalOrderedAmount: 150,
    //   totalPaidAmount: 150,
    //   status: 'balanced',
    // });
    expect(report?.status).toBe('balanced');
    expect(report?.totalOrders).toEqual(2);
    expect(report?.totalOrderedAmount).toEqual(150);
    expect(report?.totalPaidAmount).toEqual(150);
  });

  // ----------------------------------- //

  it('should aggregate underpaid customer', () => {
    const inputs: Inputs = {
      customers: [{ id: 'c1', name: 'Alice', email: 'alice@example.com' }],
      orders: [
        { orderId: 'o1', customerId: 'c1', amount: 100 },
        { orderId: 'o2', customerId: 'c1', amount: 50 },
      ],
      payments: [{ paymentId: 'p1', customerId: 'c1', amount: 149 }],
    };

    const report = aggregationService.aggregate(inputs).shift();

    // expect(report).toMatchObject({
    //   id: 'c1',
    //   name: 'Alice',
    //   email: 'alice@example.com',
    //   totalOrders: 2,
    //   totalOrderedAmount: 150,
    //   totalPaidAmount: 149,
    //   status: 'underpaid',
    // });
    expect(report?.status).toBe('underpaid');
    expect(report?.totalOrders).toEqual(2);
    expect(report?.totalOrderedAmount).toEqual(150);
    expect(report?.totalPaidAmount).toEqual(149);
  });

  // ----------------------------------- //

  it('should aggregate overpaid customer', () => {
    const inputs: Inputs = {
      customers: [{ id: 'c1', name: 'Alice', email: 'alice@example.com' }],
      orders: [
        { orderId: 'o1', customerId: 'c1', amount: 100 },
        { orderId: 'o2', customerId: 'c1', amount: 50 },
      ],
      payments: [{ paymentId: 'p1', customerId: 'c1', amount: 151 }],
    };

    const report = aggregationService.aggregate(inputs).shift();

    // expect(report).toMatchObject({
    //   id: 'c1',
    //   name: 'Alice',
    //   email: 'alice@example.com',
    //   totalOrders: 2,
    //   totalOrderedAmount: 150,
    //   totalPaidAmount: 151,
    //   status: 'overpaid',
    // });
    expect(report?.status).toBe('overpaid');
    expect(report?.totalOrders).toEqual(2);
    expect(report?.totalOrderedAmount).toEqual(150);
    expect(report?.totalPaidAmount).toEqual(151);
  });

  // ----------------------------------- //

  it('should aggregate balanced customer with small difference', () => {
    const inputs: Inputs = {
      customers: [{ id: 'c1', name: 'Alice', email: 'alice@example.com' }],
      orders: [
        { orderId: 'o1', customerId: 'c1', amount: 100 },
        { orderId: 'o2', customerId: 'c1', amount: 50 },
      ],
      payments: [{ paymentId: 'p1', customerId: 'c1', amount: 150.01 }],
    };

    const report = aggregationService.aggregate(inputs).shift();

    // expect(report).toMatchObject({
    //   id: 'c1',
    //   name: 'Alice',
    //   email: 'alice@example.com',
    //   totalOrders: 2,
    //   totalOrderedAmount: 150,
    //   totalPaidAmount: 150.01,
    //   status: 'balanced',
    // });
    expect(report?.status).toBe('balanced');
    expect(report?.totalOrders).toEqual(2);
    expect(report?.totalOrderedAmount).toEqual(150);
    expect(report?.totalPaidAmount).toEqual(150.01);
  });

  // ----------------------------------- //

  it('should ignore unknown customer', () => {
    const inputs: Inputs = {
      customers: [{ id: 'c1', name: 'Alice', email: 'alice@example.com' }],
      orders: [
        { orderId: 'o1', customerId: 'unknown', amount: 100 },
        { orderId: 'o2', customerId: 'unknown', amount: 50 },
      ],
      payments: [],
    };

    const report = aggregationService.aggregate(inputs).shift();

    // expect(report).toMatchObject({
    //   id: 'c1',
    //   name: 'Alice',
    //   email: 'alice@example.com',
    //   totalOrders: 0,
    //   totalOrderedAmount: 0,
    //   totalPaidAmount: 0,
    //   status: 'balanced',
    // });
    expect(report?.status).toBe('balanced');
    expect(report?.totalOrders).toEqual(0);
    expect(report?.totalOrderedAmount).toEqual(0);
    expect(report?.totalPaidAmount).toEqual(0);
  });
});
