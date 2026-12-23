const texture = document.querySelector('feTurbulence');
// Only the empty outline elements reference this filter.
setInterval(() => {
  if (!document.hidden && !busy) texture.setAttribute('seed', Math.floor(Math.random()*1000));
}, 115);

if (parent !== window && new URLSearchParams(location.search).has('shelf')) {
  const solo = document.querySelector('#solo');
  const back = document.querySelector('#return');
  solo.hidden = back.hidden = false;
  function syncLink() { solo.href = 'https://squaroll.github.io/ciyouxing/' + location.hash; }
  syncLink();
  addEventListener('hashchange', syncLink);
  const putBack = () => parent.postMessage('ciyouxing:close', location.origin);
  back.onclick = putBack;
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dialog.open && !event.defaultPrevented) putBack();
  });
}
