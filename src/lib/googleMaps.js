let promise = null;

export function loadGoogleMaps(apiKey) {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.maps)           return Promise.resolve(true);
  if (promise)                       return promise;

  promise = new Promise((resolve, reject) => {
    const s    = document.createElement('script');
    s.src      = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    s.async    = true;
    s.onload   = () => resolve(true);
    s.onerror  = () => { promise = null; reject(new Error('Google Maps failed to load')); };
    document.head.appendChild(s);
  });

  return promise;
}
