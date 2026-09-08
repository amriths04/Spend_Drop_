export const ToastMessages = {
  // Upload/Import
  NO_VALID_TRANSACTIONS: 'No valid transactions to import',
  IMPORT_COMPLETED: 'Import completed successfully',
  FILE_ACTIVATED: 'File activated successfully',
  FAILED_TO_ACTIVATE: 'Failed to activate file',
  FILE_REMOVED: 'File removed',
  ALL_DATA_CLEARED: 'All data cleared',

  // Transactions
  TRANSACTION_DELETED: 'Transaction deleted',
  TRANSACTION_UPDATED: 'Transaction updated',

  // Buckets
  BUCKET_NAME_REQUIRED: 'Bucket name is required',
  BUCKET_UPDATED: 'Bucket updated',
  BUCKET_CREATED: 'Bucket created',
  BUCKET_DELETED: 'Bucket deleted',
  ALL_BUCKETS_CLEARED: 'All buckets and rules cleared',

  // Rules
  PATTERN_REQUIRED: 'Pattern is required',
  CREATE_BUCKET_FIRST: 'Please create a bucket first (Buckets →   Apply Preset or Create)',
  RULE_CREATED: 'Rule created',
  RULE_DELETED: 'Rule deleted',
  NO_UNCATEGORIZED: 'No uncategorized transactions',
  NO_RULES_MATCHED: 'No rules matched',
  ALL_RULES_CLEARED: 'All rules cleared',

  // General
  UPLOAD_FILE_REQUIRED: 'Please upload an Excel or CSV file',
} as const;

export type ToastMessageKey = keyof typeof ToastMessages;
