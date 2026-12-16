import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="mb-4 p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger">
        <AlertTriangle size={26} />
      </div>
      <h3 className="text-sm font-semibold text-ink">Unable to complete the request</h3>
      <p className="mt-1.5 text-xs text-ink2 max-w-md leading-relaxed">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          <RotateCw size={13} /> Retry
        </Button>
      )}
    </div>
  );
}
