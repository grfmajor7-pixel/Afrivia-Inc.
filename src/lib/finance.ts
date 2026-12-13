export const PAYMENT_STATUSES = ['AwaitingVerification', 'UnderReview', 'Verified', 'Rejected', 'AdditionalInfoRequired', 'Refunded', 'Reversed'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export type PaymentAction = 'start_review' | 'verify' | 'reject' | 'request_info' | 'refund' | 'reverse'

/** action -> { allowed from-states, resulting status, permission, reason required } */
export const PAYMENT_ACTIONS: Record<PaymentAction, { from: PaymentStatus[]; to: PaymentStatus; perm: string; reasonRequired: boolean }> = {
  start_review: { from: ['AwaitingVerification', 'AdditionalInfoRequired'], to: 'UnderReview', perm: 'finance.payments.verify', reasonRequired: false },
  verify: { from: ['AwaitingVerification', 'UnderReview', 'AdditionalInfoRequired'], to: 'Verified', perm: 'finance.payments.verify', reasonRequired: false },
  reject: { from: ['AwaitingVerification', 'UnderReview', 'AdditionalInfoRequired'], to: 'Rejected', perm: 'finance.payments.reject', reasonRequired: true },
  request_info: { from: ['AwaitingVerification', 'UnderReview'], to: 'AdditionalInfoRequired', perm: 'finance.payments.verify', reasonRequired: true },
  refund: { from: ['Verified'], to: 'Refunded', perm: 'finance.payments.reject', reasonRequired: true },
  reverse: { from: ['Verified'], to: 'Reversed', perm: 'finance.payments.reject', reasonRequired: true },
}

/** Only these statuses may count toward confirmed revenue. */
export const REVENUE_STATUSES: PaymentStatus[] = ['Verified']
