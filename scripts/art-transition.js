(() => {
  const root = document.documentElement;
  const isArt = url => new URL(url).pathname.endsWith('/art.html');
  const here = isArt(location.href);
  const fromArt = document.referrer && isArt(document.referrer);

  // Keep the destination opaque until its first frame is ready.
  function reveal() {
    root.classList.remove('leaving-art', 'entering-art');
    root.classList.add('art-arrival');
  }
  if (here) {
    root.classList.add('art-wait');
    addEventListener('shelf-ready', reveal, {once:true});
    setTimeout(() => {
      if (!root.classList.contains('art-arrival')) reveal();
    }, 4000);
  } else if (fromArt) {
    root.classList.add('art-wait');
    addEventListener('DOMContentLoaded', () => requestAnimationFrame(reveal), {once:true});
  }
  addEventListener('pageshow', event => {
    if (event.persisted && root.matches('.leaving-art,.entering-art')) reveal();
  });

  // Hold the final colour across the document swap, including slow requests.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download') ||
        link.origin !== location.origin || here === isArt(link.href)) return;
    event.preventDefault();
    if (root.matches('.leaving-art,.entering-art')) return;
    root.classList.add(here ? 'leaving-art' : 'entering-art');
    const cover = document.getAnimations().find(a => a.animationName === 'art-cover');
    Promise.resolve(cover?.finished).then(() => location.assign(link.href), reveal);
  });
})();
