export type UntilResult<RejectionReason, ResolveData> =
  [reason: RejectionReason, data: null] | [reason: null, data: ResolveData];

/**
 * @example
 * await until(() => Promise.resolve(123))
 * // [null, 123]
 *
 * await until(() => Promise.reject(new Error('failed')))
 * // [new Error('failed'), null]
 */
export async function until<RejectionReason = Error, ResolveData = unknown>(
  callback: () => ResolveData | Promise<ResolveData>
): Promise<UntilResult<RejectionReason, ResolveData>> {
  try {
    const data = await Promise.resolve(callback());
    return [null, data];
  } catch (error: any) {
    return [error, null];
  }
}

export const round = (amount: number | string) =>
  typeof amount === 'string' ? Math.round(Number.parseFloat(amount) * 100) / 100 : Math.round(amount * 100) / 100;
