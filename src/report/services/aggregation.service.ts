import { Injectable, Logger } from '@nestjs/common';
import { ACCEPTABLE_GAP } from 'src/common/constants';
import { AggregatedCustomer, Inputs, ReportRecord, ReportStatus } from 'src/common/types';
import { round } from 'src/common/utils';

@Injectable()
export class AggregationService {
  private readonly logger = new Logger(AggregationService.name);

  // ----------------------------------- //

  private getStatus({ totalOrderedAmount, totalPaidAmount }: AggregatedCustomer): ReportStatus {
    const difference = Math.abs(totalOrderedAmount - totalPaidAmount);
    if (difference <= ACCEPTABLE_GAP) return 'balanced';
    if (totalPaidAmount > totalOrderedAmount) return 'overpaid';
    return 'underpaid';
  }

  // ----------------------------------- //

  aggregate(inputs: Inputs): ReportRecord[] {
    const byCustomer = new Map<string, AggregatedCustomer>();

    for (const customer of inputs.customers) {
      byCustomer.set(customer.id, { totalOrders: 0, totalOrderedAmount: 0, totalPaidAmount: 0 });
    }

    for (const order of inputs.orders) {
      const account = byCustomer.get(order.customerId);
      if (!account) {
        this.logger.warn('AggregationService::aggregate::account.missing', order);
        continue;
      }
      account.totalOrders += 1;
      account.totalOrderedAmount += order.amount;
    }

    for (const payment of inputs.payments) {
      const account = byCustomer.get(payment.customerId);
      if (!account) {
        this.logger.warn('AggregationService::aggregate::account.missing', payment);
        continue;
      }
      account.totalPaidAmount += payment.amount;
    }

    return inputs.customers.map((customer) => {
      const account = byCustomer.get(customer.id)!;
      const totalOrderedAmount = round(account.totalOrderedAmount);
      const totalPaidAmount = round(account.totalPaidAmount);

      return {
        ...customer,
        totalOrders: account.totalOrders,
        totalOrderedAmount,
        totalPaidAmount,
        status: this.getStatus(account),
      };
    });
  }
}
