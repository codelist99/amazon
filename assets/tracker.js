(() => {
  const params = new URLSearchParams(location.search);
  let sessionId = localStorage.getItem('amazon_sid');
  if (!sessionId) { sessionId = crypto.randomUUID(); localStorage.setItem('amazon_sid', sessionId); }
  const base = { sessionId, path: location.pathname, source: params.get('utm_source'), medium: params.get('utm_medium'), campaign: params.get('utm_campaign'), content: params.get('utm_content'), term: params.get('utm_term'), fbclid: params.get('fbclid'), device: innerWidth < 600 ? 'mobile' : innerWidth < 1000 ? 'tablet' : 'desktop' };
  const track = (eventType, extra = {}) => fetch('/api/track', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ ...base, eventType, ...extra }), keepalive:true }).catch(() => {});
  track('page_view');
  const bind = () => {
    const frame = document.querySelector('#dynamic-typeform');
    if (!frame || frame.dataset.tracked) return;
    frame.dataset.tracked = '1';
    frame.addEventListener('load', () => { if (frame.src) track('typeform_loaded'); });
  };
  bind();
  new MutationObserver(bind).observe(document.documentElement, { childList:true, subtree:true });
  addEventListener('message', event => {
    if (!/typeform\.com$/i.test(new URL(event.origin).hostname)) return;
    const data = event.data || {}, name = String(data.type || data.eventType || data.event || '').toLowerCase();
    if (name.includes('submit')) track('typeform_submit', { responseId:data.responseId || data.response_id || data.formResponse?.token || '' });
  });
})();
