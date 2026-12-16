import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AnalysisSelector from '../components/analysis/AnalysisSelector';
import AnalysisResults from '../components/analysis/AnalysisResults';
import DocumentComparison from '../components/analysis/DocumentComparison';
import Button from '../components/common/Button';
import ErrorState from '../components/common/ErrorState';
import { analyzeDocument, compareDocuments } from '../services/analysisService';

export default function Analysis() {
  const { documents } = useApp();
  const [analysisType, setAnalysisType] = useState('executive_summary');
  const [docA, setDocA] = useState('');
  const [docB, setDocB] = useState('');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [compResults, setCompResults] = useState(null);
  const [error, setError] = useState(null);

  const isComparison = analysisType === 'comparison';
  const usable = useMemo(() => documents.filter((d) => d.status !== 'failed'), [documents]);

  useEffect(() => {
    if (docA || usable.length === 0) return;
    const preferred = usable.find((d) => d.status === 'ready')
      || usable.find((d) => d.status === 'processing')
      || usable[0];
    setDocA(preferred.id);
  }, [docA, usable]);

  const docAObj = documents.find((d) => d.id === docA);
  const docBObj = documents.find((d) => d.id === docB);

  const canRun = isComparison
    ? docA && docB && docA !== docB
    : !!docA;

  const run = async () => {
    if (!canRun) return;
    setRunning(true);
    setError(null);
    setResults(null);
    setCompResults(null);
    try {
      if (isComparison) {
        const r = await compareDocuments({ documentIds: [docA, docB] });
        setCompResults(r);
      } else {
        const r = await analyzeDocument({ documentId: docA, analysisType });
        setResults(r);
      }
    } catch (err) {
      setError(err.message || 'Analysis failed — please try again.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-[40px] leading-none tracking-tight">Analysis</h2>
        <p className="mt-2 text-[15px] text-ink2">Choose a document and an analysis, then run it.</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-5">
        {/* Controls */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-line bg-panel p-4 space-y-5">
            <AnalysisSelector
              value={analysisType}
              onChange={(t) => { setAnalysisType(t); setResults(null); setCompResults(null); }}
              documents={documents}
              docA={docA}
              docB={docB}
              onDocA={setDocA}
              onDocB={setDocB}
            />
          </div>
          <Button
            onClick={run}
            disabled={!canRun || running}
            className="w-full"
            size="lg"
          >
            {running ? (
              <><Loader2 size={15} className="animate-spin" /> Analysing…</>
            ) : (
              'Run Analysis'
            )}
          </Button>
          {!canRun && (
            <p className="text-[11px] text-ink2/70 flex items-center gap-1.5 px-1">
              <AlertCircle size={12} />
              {isComparison ? 'Select two different documents to compare.' : 'Select a document to continue.'}
            </p>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {!results && !compResults && !error && !running && (
            <div className="h-full min-h-[400px] rounded-xl border border-dashed border-line flex items-center justify-center">
              <p className="text-xs text-ink2/60 text-center max-w-xs leading-relaxed">
                Configure an analysis on the left and press <span className="text-ink">Run Analysis</span>. Results appear here.
              </p>
            </div>
          )}

          {running && (
            <div className="h-full min-h-[400px] rounded-xl border border-line flex items-center justify-center">
              <div className="text-center">
                <Loader2 size={28} className="animate-spin text-accent mx-auto" />
                <p className="mt-3 text-xs text-ink2">Running analysis on the selected document…</p>
              </div>
            </div>
          )}

          {error && <ErrorState message={error} onRetry={run} />}

          {results && !running && (
            <AnalysisResults
              result={results.result}
              documentName={docAObj?.name}
            />
          )}

          {compResults && !running && (
            <DocumentComparison
              result={compResults}
              docAName={docAObj?.name}
              docBName={docBObj?.name}
            />
          )}
        </div>
      </div>
    </div>
  );
}
