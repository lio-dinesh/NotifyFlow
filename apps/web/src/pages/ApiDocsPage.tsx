import React, { useState } from 'react';
import { Code2, Key, ExternalLink, Copy, Check, Terminal } from 'lucide-react';

export const ApiDocsPage: React.FC = () => {
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const masterApiKey = 'nf_live_master_api_key_8f93a12b4c5e';
  const apiBaseUrl = window.location.origin.replace(':5173', ':3001');

  const curlSnippets = [
    {
      title: '1. Create & Queue Email Notification',
      code: `curl -X POST "${apiBaseUrl}/api/notifications" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${masterApiKey}" \\
  -d '{
    "recipient": "recipient@example.com",
    "templateId": "welcome-email",
    "variables": {
      "name": "Sarah Connor",
      "companyName": "Cyberdyne Systems",
      "loginUrl": "https://example.com/login"
    }
  }'`,
    },
    {
      title: '2. Fetch Notification History Feed',
      code: `curl -X GET "${apiBaseUrl}/api/notifications?page=1&limit=10&status=SENT" \\
  -H "x-api-key: ${masterApiKey}"`,
    },
    {
      title: '3. System Health Check',
      code: `curl -X GET "${apiBaseUrl}/api/health"`,
    },
  ];

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <span>Developer API Reference & Keys</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">RESTful OpenAPI v3 endpoints for email dispatch and notifications status lifecycle</p>
        </div>
        <a
          href={`${apiBaseUrl}/docs`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all shrink-0"
        >
          <span>Open Interactive Swagger Docs</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Master Key Card */}
      <div className="glass-panel p-5 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">Master API Authentication Key</h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            readOnly
            value={masterApiKey}
            className="w-full sm:w-96 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300"
          />
          <button
            onClick={() => handleCopy(masterApiKey, 'masterkey')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-200 transition-colors"
          >
            {copiedSnippet === 'masterkey' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedSnippet === 'masterkey' ? 'Copied Key!' : 'Copy Key'}</span>
          </button>
        </div>
      </div>

      {/* Code Snippets */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span>cURL Integration Examples</span>
        </h2>

        {curlSnippets.map((snippet, idx) => (
          <div key={idx} className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-300 font-mono">{snippet.title}</h3>
              <button
                onClick={() => handleCopy(snippet.code, `snip_${idx}`)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors font-mono"
              >
                {copiedSnippet === `snip_${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSnippet === `snip_${idx}` ? 'Copied' : 'Copy cURL'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 overflow-x-auto leading-relaxed">
              {snippet.code}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};
