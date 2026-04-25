import { useEffect, useState } from 'react';
import { useShell } from './context';
import { PREVIEW_FILES, type PreviewKind } from './types';

interface PreviewState {
  loading: boolean;
  html: string | null;
  error: string | null;
  filePath: string | null;
}

const EMPTY: PreviewState = { loading: true, html: null, error: null, filePath: null };

export function usePreviewHtml(skillPath: string, kind: PreviewKind) {
  const shell = useShell();
  const [state, setState] = useState<PreviewState>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    setState(EMPTY);
    const filePath = `${skillPath}/${PREVIEW_FILES[kind]}`;
    shell
      .exec('sh', ['-c', `cat "${filePath.replace(/"/g, '\\"')}" 2>/dev/null || true`], { timeout: 30_000 })
      .then((r) => {
        if (cancelled) return;
        if (!r.stdout || !r.stdout.trim()) {
          setState({ loading: false, html: null, error: 'File not found or empty.', filePath });
        } else {
          setState({ loading: false, html: r.stdout, error: null, filePath });
        }
      })
      .catch((err) => {
        if (!cancelled) setState({ loading: false, html: null, error: String(err), filePath });
      });
    return () => { cancelled = true; };
  }, [shell, skillPath, kind]);

  return state;
}
