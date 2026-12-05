import { readResponse } from './comparison.ts';
import type { AdminAnalytics } from './adminTypes';

// A mounted admin tab can survive navigation away, device sleep and browser
// back/forward restoration. Each return must read saved activity again.
export function watchAdminAnalytics(days: 7 | 30 | 90, handlers: {
  loading: (loading: boolean) => void;
  data: (data: AdminAnalytics) => void;
  error: (error: unknown) => void;
}) {
  let active = true;
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const refresh = async () => {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    handlers.loading(true);
    try {
      const response = await fetch(`/api/admin/analytics?days=${days}`, {
        signal: request.signal, cache: 'no-store', credentials: 'same-origin',
      });
      const data = await readResponse<AdminAnalytics>(response);
      if (active && !request.signal.aborted) handlers.data(data);
    } catch (error) {
      if (active && !request.signal.aborted) handlers.error(error);
    } finally {
      if (active && !request.signal.aborted) handlers.loading(false);
    }
  };
  const onReturn = () => {
    clearTimeout(timer);
    if (document.visibilityState !== 'visible') return;
    // Browsers commonly emit both visibilitychange and focus on one return.
    timer = setTimeout(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 100);
  };
  document.addEventListener('visibilitychange', onReturn);
  window.addEventListener('focus', onReturn);
  window.addEventListener('pageshow', onReturn);
  void refresh();
  return () => {
    active = false;
    controller?.abort();
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', onReturn);
    window.removeEventListener('focus', onReturn);
    window.removeEventListener('pageshow', onReturn);
  };
}
