export function detectEnv() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('micromessenger')) return 'wechat';
  if (ua.includes('qq') && !ua.includes('micromessenger')) return 'qq';
  return 'browser';
}
