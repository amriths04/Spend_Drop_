import XLSX from 'xlsx';

const transactions = [
  { Date: '06/06/2026', Details: 'WDL TFR  UPI/DR/062831872651/BHIM/ICIC/bhimre', 'Ref No/Cheque No': '0097695162091', Debit: 319.00, Credit: '', Balance: 13903.10 },
  { Date: '07/06/2026', Details: 'SALARY CREDIT', 'Ref No/Cheque No': 'SAL001', Debit: '', Credit: 75000, Balance: 88903.10 },
  { Date: '08/06/2026', Details: 'UBER TRIP', 'Ref No/Cheque No': 'UBR002', Debit: 320, Credit: '', Balance: 88583.10 },
  { Date: '10/06/2026', Details: 'SWIGGY FOOD DELIVERY', 'Ref No/Cheque No': 'SWG003', Debit: 450, Credit: '', Balance: 88133.10 },
  { Date: '12/06/2026', Details: 'AMAZON INDIA', 'Ref No/Cheque No': 'AMZ004', Debit: 2000, Credit: '', Balance: 86133.10 },
  { Date: '15/06/2026', Details: 'ZOMATO ORDER', 'Ref No/Cheque No': 'ZMT005', Debit: 580, Credit: '', Balance: 85553.10 },
  { Date: '18/06/2026', Details: 'INTEREST INCOME', 'Ref No/Cheque No': 'INT006', Debit: '', Credit: 1250, Balance: 86803.10 },
  { Date: '20/06/2026', Details: 'PETROL PUMP', 'Ref No/Cheque No': 'PET007', Debit: 2450, Credit: '', Balance: 84353.10 },
  { Date: '22/06/2026', Details: 'AIRTEL POSTPAID', 'Ref No/Cheque No': 'ATL008', Debit: 899, Credit: '', Balance: 83454.10 },
  { Date: '25/06/2026', Details: 'STARBUCKS COFFEE', 'Ref No/Cheque No': 'SBK009', Debit: 420, Credit: '', Balance: 83034.10 },
  { Date: '28/06/2026', Details: 'CREDIT CARD REFUND', 'Ref No/Cheque No': 'CCR010', Debit: '', Credit: 1000, Balance: 84034.10 },
  { Date: '30/06/2026', Details: 'DLF MOOLTO STORE', 'Ref No/Cheque No': 'DLF011', Debit: 750, Credit: '', Balance: 83284.10 },
  { Date: '02/07/2026', Details: 'MCDONALDS', 'Ref No/Cheque No': 'MCD012', Debit: 320, Credit: '', Balance: 82964.10 },
  { Date: '05/07/2026', Details: 'OLA CAB', 'Ref No/Cheque No': 'OLA013', Debit: 180, Credit: '', Balance: 82784.10 },
  { Date: '08/07/2026', Details: 'FLIPKART PURCHASE', 'Ref No/Cheque No': 'FLP014', Debit: 1500, Credit: '', Balance: 81284.10 },
  { Date: '12/07/2026', Details: 'SPOTIFY PREMIUM', 'Ref No/Cheque No': 'SPF015', Debit: 1190, Credit: '', Balance: 80094.10 },
  { Date: '15/07/2026', Details: 'ELECTRICITY BILL', 'Ref No/Cheque No': 'ELC016', Debit: 3200, Credit: '', Balance: 76894.10 },
  { Date: '18/07/2026', Details: 'DIVIDEND INCOME', 'Ref No/Cheque No': 'DIV017', Debit: '', Credit: 2500, Balance: 79394.10 },
  { Date: '20/07/2026', Details: 'MYTHIRRA STORE', 'Ref No/Cheque No': 'MYT018', Debit: 450, Credit: '', Balance: 78944.10 },
  { Date: '22/07/2026', Details: 'HOTSTAR SUBSCRIPTION', 'Ref No/Cheque No': 'HTS019', Debit: 1499, Credit: '', Balance: 77445.10 },
  { Date: '25/07/2026', Details: 'UBER EATS', 'Ref No/Cheque No': 'UBR020', Debit: 720, Credit: '', Balance: 76725.10 },
  { Date: '28/07/2026', Details: 'INTEREST INCOME', 'Ref No/Cheque No': 'INT021', Debit: '', Credit: 980, Balance: 77705.10 },
  { Date: '30/07/2026', Details: 'NETFLIX SUBSCRIPTION', 'Ref No/Cheque No': 'NFL022', Debit: 649, Credit: '', Balance: 77056.10 },
  { Date: '02/08/2026', Details: 'AMAZON PRIME', 'Ref No/Cheque No': 'AMZ023', Debit: 179, Credit: '', Balance: 76877.10 },
];

const worksheet = XLSX.utils.json_to_sheet(transactions);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

XLSX.writeFile(workbook, 'demo/sample-transactions.xlsx');
console.log('Generated: demo/sample-transactions.xlsx');
