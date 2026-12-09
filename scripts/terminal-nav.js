const disclosure = document.querySelector('.terminal-disclosure');
const trigger = disclosure.querySelector('button');
const links = disclosure.querySelector('ul');

function showLinks(open) {
  trigger.setAttribute('aria-expanded', String(open));
  links.hidden = !open;
}

disclosure.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse') showLinks(true);
});
disclosure.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse' && !links.contains(document.activeElement)) showLinks(false);
});
trigger.addEventListener('click', (event) => {
  // Hover already opened the list for a mouse. Touch and keyboard toggle it.
  showLinks(event.pointerType === 'mouse' || links.hidden);
});
disclosure.addEventListener('focusout', (event) => {
  if (!disclosure.contains(event.relatedTarget) && !disclosure.matches(':hover')) showLinks(false);
});
document.addEventListener('pointerdown', (event) => {
  if (!disclosure.contains(event.target)) showLinks(false);
});
disclosure.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || links.hidden) return;
  trigger.focus();
  showLinks(false);
});
