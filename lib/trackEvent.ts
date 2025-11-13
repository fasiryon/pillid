export async function trackEvent(
  eventType: string,
  payload: Record<string, any> = {}
) {
  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        ...payload,
      }),
    });
  } catch (err) {
    // Don't break the UI if tracking fails
    console.warn('trackEvent error:', err);
  }
}
