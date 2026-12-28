const dialog = document.querySelector('#figure-dialog');
const close = dialog.querySelector('.case-figure-close');
let trigger;
for (const link of document.querySelectorAll('.figure-zoom')) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    trigger = link;
    const image = dialog.querySelector('img');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    dialog.querySelector('figcaption').textContent = link.closest('figure').querySelector('figcaption')?.textContent || '';
    dialog.showModal();
    close.focus();
  });
}
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
dialog.addEventListener('close', () => trigger?.focus());

for (const viewer of document.querySelectorAll('[data-axon-viewer]')) {
  const slides = [...viewer.querySelectorAll('[data-axon-slide]')];
  const controls = viewer.querySelector('.case-axon-controls');
  const status = controls.querySelector('.case-axon-status');
  const names = ['Exploded', 'Collapsed'];
  let index = 0;
  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    status.textContent = `${index + 1} of ${slides.length} · ${names[index]}`;
  }
  viewer.classList.add('case-axon-interactive');
  showSlide(0);
  controls.hidden = false;
  controls.querySelector('[data-axon-previous]').addEventListener('click', () => showSlide(index - 1));
  controls.querySelector('[data-axon-next]').addEventListener('click', () => showSlide(index + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const activeImage = event.target.closest('.figure-zoom');
    showSlide(index + (event.key === 'ArrowRight' ? 1 : -1));
    if (activeImage) slides[index].querySelector('.figure-zoom').focus();
  });
}

for (const viewer of document.querySelectorAll('[data-season-viewer]')) {
  const slides = [...viewer.querySelectorAll('[data-season-slide]')];
  const controls = viewer.querySelector('.case-season-controls');
  const choices = [...controls.querySelectorAll('[data-season-index]')];
  const status = controls.querySelector('[role="status"]');
  let index = 0;
  function showSeason(next, moveImageFocus = false) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    status.textContent = `${slides[index].dataset.seasonName}, ${index + 1} of ${slides.length}`;
    if (moveImageFocus) slides[index].querySelector('.figure-zoom').focus({preventScroll:true});
  }
  controls.querySelector('[data-season-prev]').addEventListener('click', () => showSeason(index - 1));
  controls.querySelector('[data-season-next]').addEventListener('click', () => showSeason(index + 1));
  choices.forEach((button, i) => button.addEventListener('click', () => showSeason(i)));
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showSeason(index + (event.key === 'ArrowRight' ? 1 : -1), !!event.target.closest('.figure-zoom'));
  });
  showSeason(0);
  controls.hidden = false;
}

for (const viewer of document.querySelectorAll('[data-print-viewer]')) {
  const slides = [...viewer.querySelectorAll('[data-print-slide]')];
  const controls = viewer.querySelector('.case-axon-controls');
  const status = controls.querySelector('[data-print-status]');
  const names = ['Plan', 'Axon'];
  let index = 0;
  function showPrintView(next, moveImageFocus = false) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    status.textContent = `${index + 1} of ${slides.length} · ${names[index]}`;
    if (moveImageFocus) slides[index].querySelector('.figure-zoom').focus({preventScroll: true});
  }
  showPrintView(0);
  controls.hidden = false;
  for (const button of controls.querySelectorAll('[data-print-step]')) {
    button.addEventListener('click', () => showPrintView(index + Number(button.dataset.printStep)));
  }
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPrintView(index + (event.key === 'ArrowRight' ? 1 : -1), !!event.target.closest('.figure-zoom'));
  });
}

for (const viewer of document.querySelectorAll('[data-render-stack]')) {
  const slides = [...viewer.querySelectorAll('[data-render-slide]')];
  const controls = viewer.querySelector('.case-axon-controls');
  const status = controls.querySelector('[data-render-status]');
  let index = 0;
  function showRender(next, focusImage = false) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    status.textContent = `${index + 1} of ${slides.length}`;
    if (focusImage) slides[index].querySelector('.figure-zoom').focus({preventScroll: true});
  }
  viewer.classList.add('case-render-interactive');
  showRender(0);
  controls.hidden = false;
  for (const button of controls.querySelectorAll('[data-render-step]')) {
    button.addEventListener('click', () => showRender(index + Number(button.dataset.renderStep)));
  }
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showRender(index + (event.key === 'ArrowRight' ? 1 : -1), !!event.target.closest('.figure-zoom'));
  });
}
