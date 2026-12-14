/* CLARIX Systems: živá ukázka v úvodu a příchod přímo na část CLARIX CRM */
(() => {
  /* živá ukázka v úvodu končí vždy nad menu 01–05 */
  const card = document.getElementById('phCard'), ex = card && card.querySelector('.ph__extra');
  if (ex) { const set = () => card.style.setProperty('--phx', ex.offsetTop + 'px'); new ResizeObserver(set).observe(card); set(); }
  /* příchod přímo na část CLARIX CRM řeší zalozky.js */
})();
