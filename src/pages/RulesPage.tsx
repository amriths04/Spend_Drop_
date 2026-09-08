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
    <div className="relative min-h-screen overflow-x-hidden
      bg-gradient-to-br from-slate-50 via-indigo-50 to-slate-100
      dark:from-slate-950 dark:via-indigo-950 dark:to-slate-900
      p-6">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl dark:bg-indigo-600/20" />

      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-500/10" />

      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl dark:bg-purple-500/10" />

      {/* Content */}
      <div className="relative z-10 space-y-6">

        {/* Header */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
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
        <div className="relative overflow-hidden rounded-2xl border border-black/5 bg-white/60 p-5 shadow-xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          {/* Glass highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-900 dark:text-white">Current Rules</h3>
            {rules.length > 0 && (
              <div className="flex gap-2">
                <Button size="sm" variant="danger" onClick={handleClearRules}>Clear Rules</Button>
                <Button size="sm" onClick={handleApplyRules}>Apply Rules</Button>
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
        <div className="relative overflow-hidden rounded-2xl border border-black/5 bg-white/60 p-5 shadow-xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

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
              <Button type="button" onClick={() => handleAddRule()} className="w-full">Add Rule</Button>
              {buckets.length === 0 && (
                <p className="text-xs text-slate-500 dark:text-white/40 mt-1 text-center">Standalone rules are added without a category.</p>
              )}
            </div>
          </div>
        </div>

        {/* Preset Card */}
        <div className="relative overflow-hidden rounded-2xl border border-black/5 bg-white/60 p-5 shadow-xl backdrop-blur-xl before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/[0.08] dark:before:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(0,0,0,0.15)]">

          {/* Glass highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />

          <div className="max-w-xl mx-auto">
            <div className="bg-white/60 dark:bg-white/[0.08] border border-black/5 dark:border-white/10 rounded-xl p-4 shadow-lg backdrop-blur-xl">
              <Button onClick={() => setShowPresetModal(true)} className="w-full">Add Preset</Button>
            </div>
          </div>
        </div>

        <Modal isOpen={showPresetModal} onClose={() => setShowPresetModal(false)} title="Rule Presets">
          <p className="text-xs text-slate-500 dark:text-white/40 mb-3">Select one or more groups to add rules</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            {DEFAULT_RULE_GROUPS.map(group => {
              const missing = hasMissingBucket(group);
              const checked = selectedGroups.includes(group.id);
              return (
                <label
                  key={group.id}
                  className={`flex items-center gap-2 p-2 border rounded-xl cursor-pointer transition-colors ${
                    missing
                      ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-white/[0.04] border-black/5 dark:border-white/10'
                      : checked
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-400/30'
                        : 'border-black/5 bg-white/60 dark:bg-white/[0.08] dark:border-white/10 hover:border-black/10 dark:hover:border-white/20'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={missing}
                    onChange={() => toggleGroup(group.id)}
                    className="rounded border-slate-300 dark:border-white/20"
                  />
                  <span className="text-lg">{group.emoji}</span>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{group.name}</span>
                    {missing && (
                      <span className="text-xs text-slate-500 dark:text-white/40">Missing bucket</span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
          {selectedGroups.length > 0 && (
            <Button onClick={handleApplyPresets} className="w-full">
              Apply Selected ({selectedGroups.length})
            </Button>
          )}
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
               <div className="space-y-2">
                 {bucketRules.length === 0 ? (
                   <p className="text-center text-slate-500 dark:text-white/40 py-4">No rules in this bucket</p>
                 ) : (
                   <>
                     <div className="flex justify-end">
                       <Button size="sm" variant="danger" onClick={handleClearBucketRules}>Clear Rules</Button>
                     </div>
                     {bucketRules.map(rule => (
                       <div key={rule.id} className="relative overflow-hidden flex items-center justify-between p-3 border border-black/5 bg-white/60 rounded-xl shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.08]">
                         <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/40" />
                         <div className="relative">
                           <p className="font-medium text-slate-900 dark:text-white">"{rule.pattern}"</p>
                         </div>
                         <button onClick={() => handleDeleteRule(rule.id)} className="relative text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm">
                           Delete
                         </button>
                       </div>
                     ))}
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
