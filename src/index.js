// Everything in public/ is served as it is. This only runs for /_a/*, for the old .php addresses,
// and for some requests for pages that do not exist.

const OLD_PAGES = { "/index.php": "/", "/index2.php": "/index2" };

// The Umami tracker and the address it reports to, passed to the umami-edge Worker
// over a service binding. The binding doesn't carry request.cf, so the visitor's
// rough location goes across as headers, as UTF-8 bytes because header values are Latin-1.
function stats(request, env) {
  const headers = new Headers(request.headers);
  const set = (name, value) => {
    if (value) headers.set(name, String.fromCharCode(...new TextEncoder().encode(value)));
  };
  set("cf-ipcountry", request.cf?.country);
  set("cf-region-code", request.cf?.regionCode);
  set("cf-ipcity", request.cf?.city);
  return env.UMAMI_EDGE.fetch(new Request(request, { headers }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/_a/")) return stats(request, env);
    const page = OLD_PAGES[url.pathname];
    return env.ASSETS.fetch(page ? new Request(new URL(page, url), request) : request);
  },
};
