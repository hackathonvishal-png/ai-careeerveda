const normalizePath = (path) => path.length > 1 ? path.replace(/\/+$/, "") : path;

export const reloadSameRoute = (event, destination) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) return false;

  const target = new URL(destination, window.location.href);
  if (target.hash || normalizePath(target.pathname) !== normalizePath(window.location.pathname)) {
    return false;
  }

  event.preventDefault();
  window.location.assign(`${target.pathname}${target.search}`);
  return true;
};
