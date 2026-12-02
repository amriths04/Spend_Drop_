import { useMemo, useState, type ReactNode } from 'react';
import { Button } from '../components/shared/Button';
import { DEFAULT_RULE_GROUPS } from '../data/rulePresets';
import { useBucketStore } from '../stores/bucketStore';
import { useTransactionStore } from '../stores/transactionStore';

type AppTab = 'myspace' | 'buckets' | 'rules' | 'charts' | 'help';
type HelpSection = 'myspace' | 'buckets' | 'rules' | 'charts' | 'export' | 'tips';

interface HelpPageProps {
  onNavigate?: (tab: AppTab) => void;
}

interface SectionMeta {
  id: HelpSection;
  label: string;
  icon: string;
  targetTab?: Exclude<AppTab, 'help'>;
  targetLabel?: string;
  summary: string;
}

const SECTIONS: SectionMeta[] = [
  {
    id: 'myspace',
    label: '1. Upload Statement',
    icon: '📂',
    targetTab: 'myspace',
    targetLabel: 'Open My Space',
    summary: 'Upload Excel/CSV bank statements, map columns, and activate your file',
  },
  {
    id: 'buckets',
    label: '2. Set Up Buckets',
    icon: '📦',
    targetTab: 'buckets',
    targetLabel: 'Open Buckets',
    summary: 'Choose spending categories, load instant presets, and sort transactions',
  },
  {
    id: 'rules',
    label: '3. Auto-Categorize',
    icon: '⚡',
    targetTab: 'rules',
    targetLabel: 'Open Rules',
    summary: 'Save time by auto-sorting transactions with smart keyword rules',
  },
  {
    id: 'charts',
    label: '4. Spending Insights',
    icon: '📈',
    targetTab: 'charts',
    targetLabel: 'Open Charts',
    summary: 'Understand your monthly expenses, income, net savings, and category distribution',
  },
  {
    id: 'export',
    label: 'Export Reports',
    icon: '📤',
    summary: 'Download structured Excel workbooks with summaries or clean CSV files',
  },
  {
    id: 'tips',
    label: 'FAQ & Privacy',
    icon: '💡',
    summary: 'Frequently asked questions, bank format tips, and privacy guarantee',
  },
];

const COLUMN_MAPPING_ROWS = [
  { field: 'Date', required: true, examples: 'Date, Transaction Date, Txn Date, Posting Date, Value Date' },
  { field: 'Details', required: true, examples: 'Details, Description, Narration, Particulars, Remarks' },
  { field: 'Ref No/Cheque No', required: false, examples: 'Ref No/Cheque No, Ref No, Cheque No, Reference No' },
  { field: 'Debit', required: false, examples: 'Debit, Withdrawal, Debit Amount, DR, Amount Debited' },
  { field: 'Credit', required: false, examples: 'Credit, Deposit, Credit Amount, CR, Amount Credited' },
  { field: 'Balance', required: false, examples: 'Balance, Closing Balance, Available Balance' },
  { field: 'Category', required: false, examples: 'Category, Type, Transaction Type' },
];

export function HelpPage({ onNavigate }: HelpPageProps) {
  const [activeSection, setActiveSection] = useState<HelpSection>('myspace');
  const [searchQuery, setSearchQuery] = useState('');

  const transactions = useTransactionStore((state) => state.transactions);
  const presets = useBucketStore((state) => state.presets);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const currentMeta = SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0];

  const jumpTo = (tab: Exclude<AppTab, 'help'>) => {
    onNavigate?.(tab);
  };

  const renderSection = (section: HelpSection) => {
    switch (section) {
      case 'myspace':
        return (
          <div className="space-y-6">
            <HelpCard
              title="1. Upload Your Bank Statement"
              description="SpendDrop supports Excel and CSV statements from all major banks."
            >
              <div className="space-y-3 text-sm text-slate-700 dark:text-white/80">
                <ul className="list-disc list-inside space-y-1.5 text-slate-600 dark:text-white/70">
                  <li>SpendDrop reads the spreadsheet and detects column headers automatically.</li>
                  <li>Multi-line bank narrations that wrap across lines are merged into their transactions.</li>
                  <li>The <strong>Column Mapper</strong> opens so you can confirm column assignments before importing.</li>
                </ul>
              </div>
            </HelpCard>

            <HelpCard
              title="2. Confirm Column Mapping"
              description="Make sure SpendDrop knows which columns represent Date, Description, and Amounts."
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-black/10 dark:border-white/10">
                      <th className="text-left pb-2 font-medium text-slate-900 dark:text-white">Field</th>
                      <th className="text-left pb-2 font-medium text-slate-900 dark:text-white">Requirement</th>
                      <th className="text-left pb-2 font-medium text-slate-900 dark:text-white">Common Bank Column Names</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/10">
                    {COLUMN_MAPPING_ROWS.map((row) => (
                      <TableRow key={row.field} {...row} />
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <InfoCallout title="Previewing Rows">
                  Click <strong>Preview</strong> inside Column Mapper to inspect the first 5 rows and verify your mapped data before saving.
                </InfoCallout>
              </div>
            </HelpCard>

            <HelpCard
              title="3. Managing Files"
              description="Easily keep multiple statements and switch between them."
            >
              <ul className="list-disc list-inside space-y-2 text-sm text-slate-700 dark:text-white/80">
                <li>
                  <strong>Click Filename (Preview):</strong> Opens a quick modal showing the first 50 rows of the spreadsheet.
                </li>
                <li>
                  <strong>Delete or Clear:</strong> Remove single statements or clear all data whenever you want a fresh start.
                </li>
              </ul>
            </HelpCard>
          </div>
        );

      case 'buckets':
        return (
          <div className="space-y-6">
            <HelpCard
              title="Setting Up Your Spending Categories"
              description="Buckets represent your expense categories (e.g. Groceries, Rent, Utilities, Entertainment)."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-white/80">
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <p className="font-semibold text-slate-900 dark:text-white mb-2">Instant Starter Presets</p>
                  <p className="text-slate-600 dark:text-white/70 mb-2">
                    Don't want to set up categories manually? Click <strong>Apply Preset</strong> on the right to load pre-built categories with icons and colors:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-white/70">
                    <li><strong>Personal Finance:</strong> Housing, Groceries, Dining, Utilities, Health, etc.</li>
                    <li><strong>Business:</strong> Office, Software, Payroll, Travel, Marketing, etc.</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <p className="font-semibold text-slate-900 dark:text-white mb-2">Custom Categories & Sorting</p>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-600 dark:text-white/70">
                    <li>Click <strong>Create Bucket</strong> to add any custom category name, emoji, and color.</li>
                    <li>Swipe or scroll the vertical transaction wheel (left column) to center a transaction, or click any card to make it active. Press <kbd>↑</kbd>/<kbd>↓</kbd> to step through.</li>
                    <li>Press <kbd>1</kbd>–<kbd>9</kbd> to assign the active transaction to a bucket, <kbd>Space</kbd> to skip, or click the <strong>Unassign</strong> button to clear its bucket.</li>
                    <li>Click <strong>Edit</strong> on any transaction to change its details, amount, or assigned bucket.</li>
                  </ul>
                </div>
              </div>
            </HelpCard>

            <HelpCard
              title="Available Category Presets"
              description="Click Apply Preset in Buckets to add any of these category groups with a single click."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white mb-2">{preset.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {preset.buckets.map((b) => (
                        <span
                          key={b.name}
                          className="text-xs px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-slate-700 dark:text-white/80"
                        >
                          {b.emoji} {b.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </HelpCard>
          </div>
        );

      case 'rules':
        return (
          <div className="space-y-6">
            <HelpCard
              title="Save Time with Automated Categorization"
              description="Rules automatically categorize transactions by matching keywords in merchant descriptions."
            >
              <div className="space-y-3 text-sm text-slate-700 dark:text-white/80">
                <p className="text-sm text-slate-600 dark:text-white/70">
                  Instead of dragging one by one, SpendDrop automatically sorts transactions by matching keywords in descriptions.
                </p>
                <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/10 text-slate-800 dark:text-blue-200">
                  <strong>Example:</strong> A rule matching <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-xs">uber</code> to <strong>🚗 Transportation</strong> will instantly categorize all Uber rides and Uber Eats trips.
                </div>
              </div>
            </HelpCard>

            <HelpCard
              title="1-Click Rule Presets"
              description="SpendDrop includes 15 built-in rule groups covering the most common recurring expenses."
            >
              <p className="text-sm text-slate-600 dark:text-white/70 mb-3">
                Click <strong>Add Preset</strong> in Rules to bulk-add rules for Food & Dining, Groceries, Utilities, Streaming, Travel, and more. Make sure the matching bucket exists in Buckets first!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DEFAULT_RULE_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="p-3 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm text-slate-900 dark:text-white">
                        {group.emoji} {group.name}
                      </p>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-slate-600 dark:text-white/60">
                        {group.bucketName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-white/50 mt-1.5">
                      {group.rules.map((r) => r.pattern).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </HelpCard>

            <HelpCard
              title="Creating Your Own Rules"
              description="Easily teach SpendDrop how to sort your favorite local merchants and vendors."
            >
              <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-white/80">
                <li>In <strong>Add Rule</strong>, enter a keyword from the transaction description (e.g., <code className="font-mono text-xs">gym</code>, <code className="font-mono text-xs">landlord</code>, <code className="font-mono text-xs">salary</code>).</li>
                <li>Select the target bucket from the dropdown.</li>
                <li>Click <strong>Add Rule</strong>, then click <strong>Apply Rules</strong> to sort all loaded transactions matching that keyword.</li>
              </ol>
            </HelpCard>
          </div>
        );

      case 'charts':
        return (
          <div className="space-y-6">
            <HelpCard
              title="Understanding Your Financial Overview"
              description="The Charts tab provides a high-level summary of your money in, money out, and net balance."
            >
              {!transactions.length && (
                <div className="mb-4 p-3 rounded-xl border border-blue-500/20 bg-blue-500/10 text-sm text-slate-800 dark:text-blue-200 flex items-center justify-between gap-3">
                  <span>No transactions loaded yet — upload a statement in My Space to see your financial analytics.</span>
                  {onNavigate && (
                    <Button size="xs" onClick={() => jumpTo('myspace')}>Go to My Space</Button>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetricCard color="red" icon="↓" title="Total Debit (Expenses)" desc="Total money spent across all debit transactions." />
                <MetricCard color="green" icon="↑" title="Total Credit (Income)" desc="Total deposits, salary, and credits received." />
                <MetricCard color="purple" icon="↗" title="Net Balance (Savings)" desc="Income minus Expenses — net savings or deficit." />
                <MetricCard color="blue" icon="#" title="Total Transactions" desc="Total line items analyzed from your statement." />
              </div>
            </HelpCard>

            <HelpCard
              title="Key Insights to Look For"
              description="How to get the most value from your categorized spending data."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-white/80">
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <p className="font-semibold text-slate-900 dark:text-white mb-2">Category Breakdown</p>
                  <p className="text-slate-600 dark:text-white/70">
                    Identify your top expense drivers at a glance. See which buckets (e.g. Dining, Shopping, Housing) make up the highest percentage of your total monthly outflow.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <p className="font-semibold text-slate-900 dark:text-white mb-2">Spending Over Time</p>
                  <p className="text-slate-600 dark:text-white/70">
                    Compare your spending across different months to spot seasonal peaks, evaluate budget improvements, or check for unexpected recurring charges.
                  </p>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-xl border border-blue-500/20 bg-blue-500/10 text-xs text-slate-700 dark:text-white/80">
                💡 <strong>Pro Tip:</strong> Ensure all transactions in Buckets are categorized so your total expenses and charts accurately reflect every rupee spent.
              </div>
            </HelpCard>
          </div>
        );

      case 'export':
        return (
          <div className="space-y-6">
            <HelpCard
              title="Downloading Your Financial Reports"
              description="Export your categorized transactions and bucket summaries at any time."
            >
              <p className="text-sm text-slate-600 dark:text-white/70 mb-4">
                Click the <strong>Excel</strong> or <strong>CSV</strong> button in the top header to download your organized data.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-white/80">
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">📗</span>
                    <p className="font-semibold text-slate-900 dark:text-white">Excel Report (.xlsx)</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-white/50 mb-3">Best for detailed financial review and record keeping.</p>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-600 dark:text-white/70">
                    <li><strong>Summary Sheet:</strong> Clean executive table showing each bucket, total debit, total credit, and transaction count.</li>
                    <li><strong>Transactions Sheet:</strong> Full listing of all transactions with Date, Description, Debit, Credit, Category, and assigned Bucket.</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">📄</span>
                    <p className="font-semibold text-slate-900 dark:text-white">CSV Export (.csv)</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-white/50 mb-3">Best for importing into Google Sheets or accounting software.</p>
                  <ul className="list-disc list-inside space-y-1.5 text-slate-600 dark:text-white/70">
                    <li>Standard comma-separated file with all categorized transaction columns.</li>
                    <li>Lightweight and easy to import into tax filing software, budgeting apps, or personal spreadsheets.</li>
                  </ul>
                </div>
              </div>
            </HelpCard>
          </div>
        );

      case 'tips':
        return (
          <div className="space-y-6">
            <HelpCard
              title="Recommended Workflow for New Statements"
              description="Follow this quick sequence to organize any new bank statement in under 3 minutes."
            >
              <div className="space-y-3">
                <TipItem
                  title="1. Set up Buckets before applying Rule Presets"
                  desc="Rule Presets automatically connect to matching bucket names (like 'Food & Dining'). Apply a Bucket Preset in Buckets first, then click Add Preset in Rules."
                />
                <TipItem
                  title="2. Auto-sort first, sort the rest in Buckets"
                  desc="Click Apply Rules in the Rules tab to categorize 70-80% of common transactions in bulk, then switch to Buckets to center each remaining transaction in the wheel and assign it with 1–9 or Space."
                />
                <TipItem
                  title="3. Search and Transaction Editor"
                  desc="In Buckets, filter Unsorted Transactions by keyword to find specific entries, or click Edit on any card to update its date, description, or amount."
                />
                <TipItem
                  title="4. Multi-line Bank Statements Handled Automatically"
                  desc="If your bank statement wraps long descriptions onto rows without dates, SpendDrop automatically detects and merges them into clean single entries."
                />
              </div>
            </HelpCard>

            <HelpCard
              title="Frequently Asked Questions (FAQ)"
              description="Common questions from new SpendDrop clients."
            >
              <div className="space-y-3">
                <TroubleItem
                  problem="Is my bank data safe and private?"
                  solution="Yes, 100% local in your browser. No bank statements, account numbers, or transactions are ever sent to a server."
                />
                <TroubleItem
                  problem="Why do Charts or Buckets show 0 transactions after uploading?"
                  solution="Transactions load after you finish Column Mapping. Make sure you clicked Import in that step."
                />
                <TroubleItem
                  problem="Why are Rule Presets marked 'Missing bucket'?"
                  solution="Rule groups need a destination bucket with the same name. Create it in Buckets or click Apply Preset there first."
                />
                <TroubleItem
                  problem="Can I export my organized data?"
                  solution="Yes. Click the Excel or CSV button in the top nav anytime to download a sorted workbook."
                />
              </div>
            </HelpCard>
          </div>
        );
    }
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden
      bg-gradient-to-br from-white via-blue-100/85 to-sky-100
      dark:from-slate-950 dark:via-blue-950 dark:to-slate-900
      p-6 px-4 sm:px-6 lg:px-8"
    >
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20 hidden sm:block" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/10 hidden sm:block" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-purple-500/10 hidden sm:block" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
              User Guide
            </p>
            <h2 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Getting Started with SpendDrop
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
              A step-by-step guide to help you import, organize, and analyze your bank statements with complete privacy.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <svg
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter guide sections..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-blue-200/70 bg-white/80 rounded-xl text-slate-900 dark:bg-white/[0.08] dark:text-white dark:border-white/10 backdrop-blur-xl placeholder:text-slate-400 dark:placeholder:text-white/40"
            />
          </div>
        </div>

        {/* Section Navigation */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
          <div className="relative flex flex-wrap gap-2 justify-start w-full mb-2 pb-2 no-scrollbar">
              {filteredSections.map((section) => (
              <Button
                key={section.id}
                variant="glass"
                size="sm"
                active={activeSection === section.id}
                onClick={() => setActiveSection(section.id)}
                className="flex items-center gap-1.5"
              >
                <span>{section.icon}</span>
                <span>{section.label}</span>
              </Button>
            ))}
            {filteredSections.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-white/50 py-1">
                No sections match "{searchQuery}"
              </p>
            )}
          </div>
        </div>

        {/* Active Section Banner + Content */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 mb-6 border-b border-black/5 dark:border-white/10">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentMeta.icon}</span>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {currentMeta.label}
                </h3>
                <p className="text-sm text-slate-600 dark:text-white/60">
                  {currentMeta.summary}
                </p>
              </div>
            </div>
            {currentMeta.targetTab && onNavigate && (
              <Button size="sm" onClick={() => jumpTo(currentMeta.targetTab!)}>
                {currentMeta.targetLabel} →
              </Button>
            )}
          </div>

          {renderSection(activeSection)}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-white/40">
          SpendDrop • 100% Client-Side Storage • No data leaves your browser
        </div>
      </div>
    </div>
  );
}

function HelpCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-blue-200/70 bg-white/80 p-4 sm:p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/30" />
      <h4 className="font-semibold text-slate-900 dark:text-white">{title}</h4>
      {description && <p className="mt-1 text-sm text-slate-600 dark:text-white/60">{description}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function InfoCallout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3 p-3 rounded-xl border border-blue-500/20 bg-blue-500/10 text-sm text-slate-700 dark:text-white/80">
      <p className="font-medium text-slate-900 dark:text-white mb-1">{title}</p>
      <div>{children}</div>
    </div>
  );
}

function TableRow({ field, required, examples }: { field: string; required: boolean; examples: string }) {
  return (
    <tr>
      <td className="py-2 pr-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">{field}</td>
      <td className="py-2 pr-3">
        <span
          className={`px-2 py-0.5 text-xs rounded-full ${
            required
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
          }`}
        >
          {required ? 'Required' : 'Optional'}
        </span>
      </td>
      <td className="py-2 text-xs text-slate-600 dark:text-white/70 font-mono">{examples}</td>
    </tr>
  );
}

function TipItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-3 p-3 rounded-xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/[0.04]">
      <span className="text-lg">💡</span>
      <div>
        <p className="font-medium text-sm text-slate-900 dark:text-white">{title}</p>
        <p className="text-xs text-slate-600 dark:text-white/70 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function TroubleItem({ problem, solution }: { problem: string; solution: string }) {
  return (
    <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/10 dark:bg-white/[0.04]">
      <p className="font-medium text-sm text-slate-900 dark:text-white">{problem}</p>
      <p className="text-xs text-slate-600 dark:text-white/70 mt-1">{solution}</p>
    </div>
  );
}

function MetricCard({ color, icon, title, desc }: { color: 'red' | 'green' | 'purple' | 'blue'; icon: string; title: string; desc: string }) {
  const colors = {
    red: 'bg-red-500/10 border-red-400/20 text-red-600 dark:text-red-400',
    green: 'bg-emerald-500/10 border-emerald-400/20 text-emerald-600 dark:text-emerald-400',
    purple: 'bg-purple-500/10 border-purple-400/20 text-purple-600 dark:text-purple-400',
    blue: 'bg-blue-500/10 border-blue-400/20 text-blue-600 dark:text-blue-400',
  };
  return (
    <div className={`p-4 border rounded-xl ${colors[color]}`}>
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-sm font-semibold">{title}</p>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-xs text-slate-700 dark:text-white/70">{desc}</p>
    </div>
  );
}
