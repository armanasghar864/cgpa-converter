(async function () {
  const slot = document.getElementById('calc-slot');
  if (!slot) return;
  try {
    const res = await fetch('calculator-fragment.html');
    if (!res.ok) throw new Error('Could not load the calculator');
    slot.innerHTML = await res.text();
    const script = document.createElement('script');
    script.src = 'script.js';
    document.body.appendChild(script);
  } catch (e) {
    slot.innerHTML = '<section class="card"><p>The calculator could not load. <a href="index.html">Open the converter</a>.</p></section>';
  }
})();
