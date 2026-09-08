export interface RuleGroup {
  id: string;
  name: string;
  emoji: string;
  bucketName: string;
  rules: { pattern: string }[];
}

export const DEFAULT_RULE_GROUPS: RuleGroup[] = [
  {
    id: 'group-food',
    name: 'Food & Dining',
    emoji: '🍔',
    bucketName: 'Food & Dining',
    rules: [
      { pattern: 'swiggy' }, { pattern: 'zomato' }, { pattern: 'uber eats' },
      { pattern: 'dominos' }, { pattern: 'mcdonalds' }, { pattern: 'starbucks' },
      { pattern: 'restaurant' }, { pattern: 'cafe' },
    ],
  },
  {
    id: 'group-shopping',
    name: 'Shopping',
    emoji: '🛍',
    bucketName: 'Shopping',
    rules: [
      { pattern: 'amazon' }, { pattern: 'flipkart' }, { pattern: 'myntra' },
      { pattern: 'ajio' }, { pattern: 'meesho' },
    ],
  },
  {
    id: 'group-transport',
    name: 'Transport',
    emoji: '🚗',
    bucketName: 'Transport',
    rules: [
      { pattern: 'uber' }, { pattern: 'ola' }, { pattern: 'rapido' },
      { pattern: 'metro' }, { pattern: 'etoll' }, { pattern: 'toll' },
      { pattern: 'petrol' }, { pattern: 'fuel' },
    ],
  },
  {
    id: 'group-bills',
    name: 'Bills',
    emoji: '🧾',
    bucketName: 'Bills',
    rules: [
      { pattern: 'electricity' }, { pattern: 'broadband' },
      { pattern: 'airtel' }, { pattern: 'jio' }, { pattern: 'vodafone' },
      { pattern: 'recharge' }, { pattern: 'gas' }, { pattern: 'lpg' },
      { pattern: 'water' }, { pattern: 'maintenance' }, { pattern: 'society' },
      { pattern: 'phone' }, { pattern: 'landline' },
    ],
  },
  {
    id: 'group-entertainment',
    name: 'Entertainment',
    emoji: '🎬',
    bucketName: 'Entertainment',
    rules: [
      { pattern: 'netflix' }, { pattern: 'spotify' }, { pattern: 'hotstar' },
      { pattern: 'prime video' }, { pattern: 'youtube' }, { pattern: 'bookmyshow' },
    ],
  },
  {
    id: 'group-income',
    name: 'Income',
    emoji: '💰',
    bucketName: 'Income',
    rules: [
      { pattern: 'salary' }, { pattern: 'interest' },
      { pattern: 'dividend' }, { pattern: 'refund' }, { pattern: 'cashback' },
    ],
  },
  {
    id: 'group-insurance',
    name: 'Insurance',
    emoji: '🛡',
    bucketName: 'Insurance',
    rules: [
      { pattern: 'insurance' }, { pattern: 'lic' }, { pattern: 'health insurance' },
      { pattern: 'premium' },
    ],
  },
  {
    id: 'group-health',
    name: 'Health',
    emoji: '🏥',
    bucketName: 'Health',
    rules: [
      { pattern: 'pharmacy' }, { pattern: 'medicine' }, { pattern: 'hospital' },
      { pattern: 'clinic' }, { pattern: 'doctor' }, { pattern: 'apollo' },
    ],
  },
  {
    id: 'group-biz-revenue',
    name: 'Business Revenue',
    emoji: '💵',
    bucketName: 'Revenue',
    rules: [
      { pattern: 'stripe' }, { pattern: 'paypal' }, { pattern: 'razorpay' },
      { pattern: 'invoice' }, { pattern: 'payment' }, { pattern: 'client' },
    ],
  },
  {
    id: 'group-biz-payroll',
    name: 'Business Payroll',
    emoji: '👥',
    bucketName: 'Payroll',
    rules: [
      { pattern: 'salary' }, { pattern: 'payroll' }, { pattern: 'wages' },
      { pattern: 'contractor' },
    ],
  },
  {
    id: 'group-biz-software',
    name: 'Business Software',
    emoji: '💻',
    bucketName: 'Software',
    rules: [
      { pattern: 'aws' }, { pattern: 'google cloud' }, { pattern: 'github' },
      { pattern: 'figma' }, { pattern: 'notion' }, { pattern: 'slack' },
      { pattern: 'vercel' }, { pattern: 'heroku' },
    ],
  },
  {
    id: 'group-biz-office',
    name: 'Business Office',
    emoji: '🏢',
    bucketName: 'Office',
    rules: [
      { pattern: 'rent' }, { pattern: 'office' }, { pattern: 'coworking' },
      { pattern: 'supplies' }, { pattern: 'furniture' },
    ],
  },
  {
    id: 'group-biz-marketing',
    name: 'Business Marketing',
    emoji: '📣',
    bucketName: 'Marketing',
    rules: [
      { pattern: 'ads' }, { pattern: 'facebook ads' }, { pattern: 'google ads' },
      { pattern: 'campaign' }, { pattern: 'promotion' },
    ],
  },
  {
    id: 'group-biz-taxes',
    name: 'Business Taxes',
    emoji: '🏛',
    bucketName: 'Taxes',
    rules: [
      { pattern: 'tax' }, { pattern: 'gst' }, { pattern: 'vat' },
      { pattern: 'itr' },
    ],
  },
  {
    id: 'group-education',
    name: 'Education',
    emoji: '📚',
    bucketName: 'Education',
    rules: [
      { pattern: 'coursera' }, { pattern: 'udemy' }, { pattern: 'skillshare' },
      { pattern: 'book' }, { pattern: 'course' },
    ],
  },
];
