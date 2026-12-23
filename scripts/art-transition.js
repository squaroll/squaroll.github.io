(() => {
  const isArt = url => new URL(url).pathname.endsWith('/art.html');

  const here = isArt(location.href);

  // Only cross-fade when crossing the boundary between Art and the light pages.
  if ('onpageswap' in window && 'onpagereveal' in window) {
    addEventListener('pageswap', event => {
      const next = event.activation?.entry?.url;
      if (!next || here === isArt(next)) event.viewTransition?.skipTransition();
    });
    return;
  }

  // Older browsers can still fade to the destination colour before normal navigation.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download') ||
        link.origin !== location.origin || here === isArt(link.href)) return;
    event.preventDefault();
    const curtain = document.createElement('div');
    curtain.style.cssText = 'position:fixed;inset:0;z-index:9999;background:' + (here ? '#fff' : '#080809');
    document.body.append(curtain);
    addEventListener('pageshow', () => curtain.remove(), {once:true});
    curtain.animate([{opacity:0},{opacity:1}], {duration:300,easing:'ease-in-out'})
      .finished.then(() => location.assign(link.href));
  });
})();
