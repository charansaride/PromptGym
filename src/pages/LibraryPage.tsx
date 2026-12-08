import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Check, Copy, Play, Plus, Search, Trash2, X } from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { LIBRARY_TEMPLATES } from '../data/curriculum';

/**
 * Unified prompt card item used by the Library grid
 * so saved prompts, custom prompts, and starter templates share filtering & search.
 */
interface LibraryCardItem {
  id: string;
  title: string;
  description: string;
  promptText: string;
  tags: string[];
  kind: 'saved' | 'template';
  metaLabel: string;
}

export function LibraryPage() {
  const {
    progress,
    toggleBookmark,
    savePromptToLibrary,
    deleteSavedPromptFromLibrary,
    t,
    formatNumberValue,
  } = useAuth();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'all' | 'saved' | 'templates'>('all');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Custom Prompt form state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customText, setCustomText] = useState<string>('');
  const [customTagsInput, setCustomTagsInput] = useState<string>('Study, Custom');
  const [savingCustom, setSavingCustom] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Combine user-saved/custom prompts + curated starter templates
  const allItems: LibraryCardItem[] = useMemo(() => {
    const savedCards: LibraryCardItem[] = progress.savedPrompts.map((item) => ({
      id: item.id,
      title: item.title,
      description:
        item.source === 'coach'
          ? 'Saved from Coach rewrite in the Challenge Arena'
          : item.source === 'custom'
          ? 'Your custom prompt'
          : 'Your saved challenge prompt',
      promptText: item.promptText,
      tags: item.tags.length > 0 ? item.tags : [item.source === 'coach' ? 'Coach' : 'Saved'],
      kind: 'saved',
      metaLabel:
        item.source === 'custom'
          ? 'Custom'
          : `${item.source === 'coach' ? 'Coach Prompt' : 'My Prompt'} · Score ${item.score}/100`,
    }));

    const templateCards: LibraryCardItem[] = LIBRARY_TEMPLATES.map((tpl) => ({
      id: tpl.id,
      title: tpl.title,
      description: tpl.description,
      promptText: tpl.template,
      tags: [tpl.category, tpl.level],
      kind: 'template',
      metaLabel: `${tpl.category} · ${tpl.level}`,
    }));

    return [...savedCards, ...templateCards];
  }, [progress.savedPrompts]);

  // Collect unique tags across all cards for the tag filter bar
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    allItems.forEach((item) => item.tags.forEach((tag) => tagSet.add(tag)));
    return ['All', ...Array.from(tagSet)];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (viewMode === 'saved' && item.kind !== 'saved') return false;
      if (viewMode === 'templates' && item.kind !== 'template') return false;
      if (selectedTag !== 'All' && !item.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q) ||
        item.tags.some((tItem) => tItem.toLowerCase().includes(q))
      );
    });
  }, [allItems, viewMode, selectedTag, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleAddCustomPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = customTitle.trim();
    const text = customText.trim();
    if (!title || !text) {
      setFormError('Please provide both a title and prompt text.');
      return;
    }

    const parsedTags = customTagsInput
      .split(',')
      .map((tItem) => tItem.trim())
      .filter(Boolean)
      .slice(0, 6);

    setSavingCustom(true);
    setFormError(null);
    try {
      await savePromptToLibrary({
        title,
        trackId: 'custom',
        source: 'custom',
        tags: parsedTags.length > 0 ? parsedTags : ['Custom'],
        promptText: text,
        score: 0,
      });
      setCustomTitle('');
      setCustomText('');
      setCustomTagsInput('Study, Custom');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save custom prompt.');
    } finally {
      setSavingCustom(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090714] text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Title, Search, and Add Custom Prompt Button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t('promptLibrary')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {t('librarySubtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPrompts')}
                aria-label={t('searchPrompts')}
                className="w-full rounded-xl border border-white/10 bg-[#110d22] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-110 whitespace-nowrap shrink-0"
            >
              {showAddForm ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('close')}</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('addCustomPrompt')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Add Custom Prompt Panel */}
        {showAddForm && (
          <form
            onSubmit={handleAddCustomPrompt}
            className="mt-6 rounded-2xl border border-cyan-500/30 bg-[#110d22] p-5 sm:p-6"
          >
            <h2 className="text-base font-bold text-white">{t('addCustomPrompt')}</h2>
            <p className="mt-1 text-xs text-slate-400">
              Saved directly to your account ({progress.profile.uid === 'guest' ? 'this device' : 'Firestore cloud'}).
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="custom-title" className="text-xs font-semibold text-slate-300">
                  {t('promptTitle')}
                </label>
                <input
                  id="custom-title"
                  type="text"
                  maxLength={140}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., DBMS Viva Rapid Reviewer"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#090714] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="custom-tags" className="text-xs font-semibold text-slate-300">
                  {t('tagsLabel')}
                </label>
                <input
                  id="custom-tags"
                  type="text"
                  maxLength={120}
                  value={customTagsInput}
                  onChange={(e) => setCustomTagsInput(e.target.value)}
                  placeholder="Exams & Study, DBMS, Viva"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#090714] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="custom-body" className="text-xs font-semibold text-slate-300">
                {t('promptText')}
              </label>
              <textarea
                id="custom-body"
                rows={4}
                maxLength={2000}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Write your reusable prompt here..."
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#090714] p-3.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="mt-2 text-xs text-rose-300">
                {formError}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={savingCustom}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
              >
                {savingCustom ? t('saving') : t('savePrompt')}
              </button>
            </div>
          </form>
        )}

        {/* Source Segmented Tabs + Tag Filters */}
        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `${t('all')} (${formatNumberValue(allItems.length)})` },
                { id: 'saved', label: `${t('mySavedAndCustom')} (${formatNumberValue(progress.savedPrompts.length)})` },
                { id: 'templates', label: `${t('starterPlaybook')} (${formatNumberValue(LIBRARY_TEMPLATES.length)})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === tab.id
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'border border-white/10 bg-[#110d22] text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tag Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by tag">
            <span className="mr-1 text-xs text-slate-400">{t('tagsLabel')}:</span>
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedTag === tag
                    ? 'border border-cyan-400/50 bg-cyan-950/40 text-cyan-200'
                    : 'border border-white/10 bg-[#110d22] text-slate-400 hover:text-white'
                }`}
              >
                {tag === 'All' ? t('all') : tag}
              </button>
            ))}
          </div>
        </div>

        {/* Prompts Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#110d22] p-10 text-center">
            <h2 className="text-base font-semibold text-white">{t('noMatchingPrompts')}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {viewMode === 'saved'
                ? 'Save prompts from the Challenge screen or click "Add Custom Prompt" above.'
                : 'Try clearing your search or selecting "All" tags.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setViewMode('all');
                setSelectedTag('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredItems.map((item) => {
              const isCopied = copiedId === item.id;
              const isBookmarked =
                item.kind === 'template' && progress.bookmarks.includes(item.id);

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          {item.metaLabel} · {item.tags.join(' · ')}
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-white">{item.title}</h2>
                      </div>

                      {item.kind === 'saved' ? (
                        <button
                          type="button"
                          onClick={() => deleteSavedPromptFromLibrary(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-lg border border-white/10 bg-[#090714] p-2 text-slate-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleBookmark(item.id)}
                          aria-label={
                            isBookmarked
                              ? `Remove bookmark for ${item.title}`
                              : `Bookmark ${item.title}`
                          }
                          className={`rounded-lg border p-2 transition-colors ${
                            isBookmarked
                              ? 'border-cyan-400/50 bg-cyan-950/40 text-cyan-300'
                              : 'border-white/10 bg-[#090714] text-slate-400 hover:text-white'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-slate-300">{item.description}</p>

                    <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#090714] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                      {item.promptText}
                    </pre>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.promptText)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#090714] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span className="text-emerald-300">{t('copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('copy')}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigate('/dashboard', {
                          state: {
                            sandboxPrompt: item.promptText,
                            sandboxTitle: item.title,
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:brightness-110"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('tryInSandbox')}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
