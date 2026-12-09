export function createTreeEntrance(container, branches = [], setOpen) {
  const timers = new Map();
  let floatAnimation;

  function cancelOpening(branch) {
    window.clearTimeout(timers.get(branch));
    timers.delete(branch);
  }

  function finishOpening() {
    for (const branch of timers.keys()) {
      cancelOpening(branch);
      setOpen(branch, true);
    }
  }

  function show(typingDuration, expand = true) {
    const floatDuration = 260;
    if (expand && branches.length) {
      container.classList.add('notes-tree-reset');
      for (const branch of branches) {
        cancelOpening(branch);
        setOpen(branch, false);
      }
      // Commit the collapsed layout before restoring the slide transitions.
      container.getBoundingClientRect();
      container.classList.remove('notes-tree-reset');

      const motion = window.getComputedStyle(container).getPropertyValue('--notes-folder-motion');
      const slideDuration = Number.parseFloat(motion) || 240;
      const staggerTime = Math.max((branches.length - 1) * 45, (typingDuration || 1250) - floatDuration - slideDuration);
      for (const [index, branch] of branches.entries()) {
        const fraction = branches.length === 1 ? 1 : index / (branches.length - 1);
        const timer = window.setTimeout(() => {
          timers.delete(branch);
          setOpen(branch, true);
        }, floatDuration + fraction * staggerTime);
        timers.set(branch, timer);
      }
    }

    floatAnimation?.cancel();
    floatAnimation = container.animate?.(
      [{ opacity: 0, transform: 'translateY(.7rem)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: floatDuration, easing: 'ease-out' },
    );
  }

  return { show, cancelOpening, finishOpening };
}
