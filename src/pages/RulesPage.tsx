import { useState } from 'react';
import { useBucketStore } from '../stores/bucketStore';
import { useTransactionStore } from '../stores/transactionStore';
import { Button } from '../components/shared/Button';
import { Dropdown } from '../components/shared/Dropdown';
import { categorizeTransactions } from '../lib/categorizer';
import { useToastStore } from '../components/shared/Toast';
import { ToastMessages } from '../utils/toastMessages';
import { DEFAULT_RULE_GROUPS, type RuleGroup } from '../data/rulePresets';
import { Modal } from '../components/shared/Modal';
import { useAutoCloseOnRouteChange } from '../hooks/useAutoCloseOnRouteChange';


export function RulesPage() {
  const { rules, putRule, deleteRule, clearRules, applyRuleGroups } = useBucketStore();
  const { transactions, moveToBucket } = useTransactionStore();
  const { buckets } = useBucketStore();
  const addToast = useToastStore(state => state.addToast);

  const [pattern, setPattern] = useState('');
  const [selectedBucketId, setSelectedBucketId] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [selectedBucketForRules, setSelectedBucketForRules] = useState<string | null>(null);

  // Auto-close modals when switching tabs or pages
  useAutoCloseOnRouteChange(showPresetModal, () => setShowPresetModal(false));
  useAutoCloseOnRouteChange(!!selectedBucketForRules, () => setSelectedBucketForRules(null));

  const bucketMap = new Map(buckets.map(b => [b.name.toLowerCase(), b]));

  const handleAddRule = async () => {
    try {
      if (!pattern.trim()) {
        addToast({ message: ToastMessages.PATTERN_REQUIRED, type: 'error' });
        return;
      }

      const trimmedPattern = pattern.trim().toLowerCase();
      const bucketId = selectedBucketId || null;

      await putRule({
        id: crypto.randomUUID(),
        pattern: trimmedPattern,
        bucketId,
      });

      addToast({ message: ToastMessages.RULE_CREATED, type: 'success' });
      setPattern('');
      setSelectedBucketId('');
    } catch (e) {
      addToast({ message: 'Failed to create rule', type: 'error' });
      console.error(e);
    }
  };

  const handleDeleteRule = async (id: string) => {
    try {
      await deleteRule(id);
      addToast({ message: ToastMessages.RULE_DELETED, type: 'warning' });
    } catch (e) {
      addToast({ message: 'Failed to delete rule', type: 'error' });
      console.error(e);
    }
  };

  const handleApplyRules = async () => {
    try {
      const uncategorized = transactions.filter(t => !t.bucketId);
      if (uncategorized.length === 0) {
        addToast({ message: ToastMessages.NO_UNCATEGORIZED, type: 'info' });
        return;
      }
      const categorized = categorizeTransactions(uncategorized, rules);
      const toMove = categorized.filter(t => t.bucketId !== null);
      if (toMove.length === 0) {
        addToast({ message: ToastMessages.NO_RULES_MATCHED, type: 'info' });
        return;
      }

      const byBucket = new Map<string, string[]>();
      for (const tx of toMove) {
        const list = byBucket.get(tx.bucketId!) ?? [];
        list.push(tx.id);
        byBucket.set(tx.bucketId!, list);
      }

      await Promise.all([...byBucket.entries()].map(([bucketId, ids]) =>
        moveToBucket(ids[0], bucketId).then(async () => {
          for (let i = 1; i < ids.length; i++) {
            await moveToBucket(ids[i], bucketId);
          }
        })
      ));

      addToast({ message: `Applied rules to ${toMove.length} transactions`, type: 'success' });
    } catch (e) {
      addToast({ message: 'Failed to apply rules', type: 'error' });
      console.error(e);
    }
  };

  const handleClearRules = async () => {
    try {
      await clearRules();
      addToast({ message: ToastMessages.ALL_RULES_CLEARED, type: 'warning' });
    } catch (e) {
      addToast({ message: 'Failed to clear rules', type: 'error' });
      console.error(e);
    }
  };

  const toggleGroup = (groupId: string) => {
    setSelectedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleBucketClick = (bucketId: string) => {
    setSelectedBucketForRules(bucketId);
  };

  const handleApplyPresets = async () => {
    if (selectedGroups.length === 0) return;
    await applyRuleGroups(selectedGroups);
    addToast({ message: `Applied ${selectedGroups.length} rule groups`, type: 'success' });
    setSelectedGroups([]);
    setShowPresetModal(false);
  };

  const hasMissingBucket = (group: RuleGroup) => {
    return !bucketMap.has(group.bucketName.toLowerCase());
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent p-6">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl dark:bg-blue-600/20" />

      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-500/15" />

      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-sky-500/10" />

      {/* Content */}
      <div className="relative z-10 space-y-6">

        {/* Header */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
            Manage Rules
          </p>

          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Rules
          </h2>

          <p className="mt-1 text-sm text-slate-600 dark:text-white/50">
            Create rules to automatically categorize transactions.
          </p>
        </div>

        {/* Current Rules Card */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(59,130,246,0.06)] dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          {/* Glass highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-900 dark:text-white">Current Rules</h3>
            {rules.length > 0 && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={handleClearRules}
                  leftIcon={
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  }
                >
                  Clear Rules
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleApplyRules}
                  leftIcon={
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  }
                >
                  Apply Rules
                </Button>
              </div>
            )}
          </div>

          {rules.length === 0 ? (
            <p className="text-center text-slate-500 dark:text-white/40 py-4">No rules yet. Add one below or use a preset.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {(() => {
                const grouped = rules.reduce<Record<string, typeof rules>>((acc, rule) => {
                  const bucketId = rule.bucketId || 'uncategorized';
                  if (!acc[bucketId]) acc[bucketId] = [];
                  acc[bucketId].push(rule);
                  return acc;
                }, {});

                return Object.entries(grouped).map(([bucketId, bucketRules]) => {
                  const bucket = buckets.find(b => b.id === bucketId);
                  const bucketName = bucket ? `${bucket.emoji} ${bucket.name}` : 'Uncategorized';

                  return (
                    <button
                      key={bucketId}
                      onClick={() => handleBucketClick(bucketId)}
                      className="group relative overflow-hidden rounded-xl cursor-pointer border border-black/5 bg-white/60 p-3 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08] text-left"
                    >
                      <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-indigo-500/10 blur-xl dark:bg-indigo-500/10" />

                      <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 dark:text-white text-sm">{bucketName}</span>
                          <span className="text-xs text-slate-500 dark:text-white/40 bg-black/5 dark:bg-white/10 px-2 py-0.5 rounded-full">
                            {bucketRules.length}
                          </span>
                        </div>
                        <svg
                          className="w-4 h-4 text-slate-500 dark:text-white/50"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </button>
                  );
                });
              })()}
            </div>
          )}
        </div>

        {/* Add Rule Card */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(59,130,246,0.06)] dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          {/* Glass highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="max-w-xl mx-auto">
            <h3 className="font-semibold mb-3 text-slate-900 dark:text-white text-center">Add Rule</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddRule(); }}
                  placeholder="Description contains..."
                  className="flex-1 border border-black/5 bg-white/60 rounded-lg px-3 py-2 text-slate-900 dark:bg-white/[0.08] dark:text-white dark:border-white/10 backdrop-blur-xl placeholder:text-slate-400 dark:placeholder:text-white/40"
                />
              <Dropdown
                items={[
                  { value: '', label: 'Standalone (no category)' },
                  ...buckets.map(b => ({ value: b.id, label: b.name, emoji: b.emoji })),
                ]}
                value={selectedBucketId}
                onChange={setSelectedBucketId}
                placeholder="Standalone (no category)"
              />
              </div>
              <Button
                type="button"
                onClick={() => handleAddRule()}
                className="w-full shadow-lg shadow-indigo-500/20"
                size="md"
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                }
              >
                Add Rule
              </Button>
              {buckets.length === 0 && (
                <p className="text-xs text-slate-500 dark:text-white/40 mt-1 text-center">Standalone rules are added without a category.</p>
              )}
            </div>
          </div>
        </div>

        {/* Preset Card */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-white/80 p-6 shadow-xl shadow-blue-900/5 backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(59,130,246,0.06)] dark:border-white/10 dark:bg-white/[0.08] dark:shadow-none dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          {/* Glass highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="max-w-xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shadow-inner">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Rule Presets</h3>
              <p className="text-xs text-slate-600 dark:text-white/60 mt-1 max-w-md mx-auto">
                Quickly add common matching rules for popular services, grocery stores, transport, and utilities.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {['🍔 Food', '🛒 Shopping', '💡 Utilities', '🚗 Transport', '🎬 Entertainment', '💰 Income'].map(label => (
                <span key={label} className="text-xs px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 text-slate-700 dark:text-white/80 font-medium">
                  {label}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Button
                onClick={() => setShowPresetModal(true)}
                size="md"
                className="w-full sm:w-auto px-8"
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                }
              >
                Add Rule Presets
              </Button>
            </div>
          </div>
        </div>

        <Modal isOpen={showPresetModal} onClose={() => setShowPresetModal(false)} title="Rule Presets">
          <p className="text-xs text-slate-500 dark:text-white/40 mb-3">Select one or more groups to add rules</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            {DEFAULT_RULE_GROUPS.map(group => {
              const missing = hasMissingBucket(group);
              const checked = selectedGroups.includes(group.id);
              return (
                <label
                  key={group.id}
                  className={`flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer transition-all ${
                    missing
                      ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-white/[0.04] border-black/5 dark:border-white/10'
                      : checked
                        ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-900/30 dark:border-indigo-400 shadow-xs'
                        : 'border-black/5 bg-white/60 dark:bg-white/[0.08] dark:border-white/10 hover:border-indigo-300 dark:hover:border-indigo-400/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={missing}
                    onChange={() => toggleGroup(group.id)}
                    className="rounded border-slate-300 dark:border-white/20 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xl">{group.emoji}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">{group.name}</span>
                    {missing && (
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Missing bucket</span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleApplyPresets}
              disabled={selectedGroups.length === 0}
              className="flex-1"
              leftIcon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              }
            >
              Apply Selected ({selectedGroups.length})
            </Button>
            <Button variant="secondary" onClick={() => setShowPresetModal(false)}>
              Cancel
            </Button>
          </div>
        </Modal>

         {selectedBucketForRules && (() => {
           const bucket = buckets.find(b => b.id === selectedBucketForRules);
           const bucketName = bucket ? `${bucket?.emoji} ${bucket?.name}` : 'Uncategorized';
           const bucketRules = rules.filter(r => r.bucketId === selectedBucketForRules || (!r.bucketId && selectedBucketForRules === 'uncategorized'));

           const handleClearBucketRules = async () => {
             try {
               await Promise.all(bucketRules.map(r => deleteRule(r.id)));
               addToast({ message: `Cleared ${bucketRules.length} rules`, type: 'warning' });
             } catch (e) {
               addToast({ message: 'Failed to clear rules', type: 'error' });
               console.error(e);
             }
           };

           return (
             <Modal isOpen={!!selectedBucketForRules} onClose={() => setSelectedBucketForRules(null)} title={bucketName}>
               <div className="space-y-3">
                 {bucketRules.length === 0 ? (
                   <p className="text-center text-slate-500 dark:text-white/40 py-4">No rules in this bucket</p>
                 ) : (
                   <>
                     <div className="flex justify-end">
                       <Button
                         size="sm"
                         variant="danger"
                         onClick={handleClearBucketRules}
                         leftIcon={
                           <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                           </svg>
                         }
                       >
                         Clear Rules
                       </Button>
                     </div>
                     <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                       {bucketRules.map(rule => (
                         <div key={rule.id} className="relative overflow-hidden flex items-center justify-between p-3 border border-black/5 bg-white/60 rounded-xl shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
                           <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />
                           <div className="relative">
                             <p className="font-medium text-slate-900 dark:text-white text-sm">"{rule.pattern}"</p>
                           </div>
                           <button
                             onClick={() => handleDeleteRule(rule.id)}
                             className="relative inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 rounded-lg transition-colors border border-rose-500/20"
                           >
                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                             </svg>
                             Delete
                           </button>
                         </div>
                       ))}
                     </div>
                   </>
                 )}
               </div>
             </Modal>
           );
         })()}
      </div>
    </div>
  );
}
