import React, { useState } from 'react';
import { FileCode2, Plus, Eye, Code, CheckCircle2, Sparkles, Layers } from 'lucide-react';
import { createTemplate, updateTemplate } from '../services/api';

interface TemplatesPageProps {
  templates: any[];
  onRefresh: () => void;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ templates, onRefresh }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(templates[0] || null);
  const [activeView, setActiveView] = useState<'preview' | 'html' | 'text'>('preview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Modal Form State
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [htmlTemplate, setHtmlTemplate] = useState('');
  const [textTemplate, setTextTemplate] = useState('');

  const currentTemplate = selectedTemplate || templates[0];

  const handleOpenCreate = () => {
    setEditingId(null);
    setSlug('');
    setName('');
    setSubject('');
    setHtmlTemplate('<div style="font-family: sans-serif; padding: 20px;">\n  <h2>Hello {{ name }}</h2>\n</div>');
    setTextTemplate('Hello {{ name }}');
    setIsModalOpen(true);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateTemplate(editingId, { name, subject, htmlTemplate, textTemplate });
      } else {
        await createTemplate({ slug, name, subject, htmlTemplate, textTemplate });
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to save template');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileCode2 className="w-5 h-5 text-indigo-400" />
            <span>Email Template Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage reusable Handlebars-style HTML & text templates with dynamic variable interpolation</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Template</span>
        </button>
      </div>

      {/* Main Grid: Template Selector vs Previewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template List */}
        <div className="glass-panel p-4 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono px-2">Available Templates</h2>
          <div className="space-y-2">
            {templates.map((tmpl) => {
              const isSelected = currentTemplate?.slug === tmpl.slug;
              return (
                <div
                  key={tmpl.id || tmpl.slug}
                  onClick={() => setSelectedTemplate(tmpl)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500/50 text-slate-100'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-200">{tmpl.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-indigo-300 border border-slate-800">
                      {tmpl.slug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono truncate">{tmpl.subject}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Template Detail / Preview Panel */}
        <div className="lg:col-span-2 glass-panel p-5 space-y-4">
          {currentTemplate ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-100">{currentTemplate.name}</h2>
                  <p className="text-xs font-mono text-indigo-400">Slug: {currentTemplate.slug}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveView('preview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      activeView === 'preview' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    onClick={() => setActiveView('html')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      activeView === 'html' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" />
                    HTML Source
                  </button>
                </div>
              </div>

              {/* Subject */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Subject Pattern:</span>
                <span className="text-xs font-mono text-slate-200">{currentTemplate.subject}</span>
              </div>

              {/* Variables List */}
              {currentTemplate.variables && currentTemplate.variables.length > 0 && (
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-2">Supported Dynamic Variables:</span>
                  <div className="flex flex-wrap gap-2">
                    {currentTemplate.variables.map((v: string) => (
                      <span key={v} className="text-xs font-mono px-2.5 py-1 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                        &#123;&#123; {v} &#125;&#125;
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Content */}
              {activeView === 'preview' ? (
                <div className="p-4 rounded-xl bg-white text-slate-900 border border-slate-700 min-h-[300px] overflow-auto">
                  <div dangerouslySetInnerHTML={{ __html: currentTemplate.htmlTemplate }} />
                </div>
              ) : (
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 overflow-x-auto min-h-[300px]">
                  {currentTemplate.htmlTemplate}
                </pre>
              )}
            </>
          ) : (
            <div className="p-8 text-center text-slate-500">Select a template to view details.</div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-slate-100">Create New Email Template</h2>

            <form onSubmit={handleSaveTemplate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="welcome-email"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Template Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Welcome Email"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Welcome {{ name }}!"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">HTML Template *</label>
                <textarea
                  rows={6}
                  required
                  value={htmlTemplate}
                  onChange={(e) => setHtmlTemplate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-indigo-300 font-mono"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 shadow-md"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
