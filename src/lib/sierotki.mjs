// Zawieszki („sierotki”): w polskiej typografii jednoliterowe słowa (a, i, o, u, w, z)
// nie zostają na końcu wiersza. Zamieniamy spację PO takim słowie na twardą spację ( ),
// więc przeglądarka przenosi je do następnej linii razem z kolejnym wyrazem.
// Używane: w szablonach (funkcja sierotki) i w treści .md (wtyczkaSierotki w astro.config.mjs).

const WZOR = /(^|[\s („"«–—-])([aiouwzAIOUWZ])[ \t\n]+/g;

/** Zwraca tekst z twardymi spacjami po jednoliterowych słowach. */
export function sierotki(tekst) {
  if (typeof tekst !== 'string') return tekst;
  let poprzedni;
  let wynik = tekst;
  // Dwa razy pod rząd (np. „i w domu”) wymaga kolejnego przejścia
  do {
    poprzedni = wynik;
    wynik = wynik.replace(WZOR, '$1$2 ');
  } while (wynik !== poprzedni);
  return wynik;
}

/** Wtyczka do Markdowna (procesor Sätteri w Astro): poprawia każdy fragment zwykłego tekstu w opisach projektów. */
export const wtyczkaSierotki = {
  name: 'sierotki',
  text(wezel, ctx) {
    const poprawiony = sierotki(wezel.value);
    if (poprawiony !== wezel.value) ctx.replaceNode(wezel, { type: 'text', value: poprawiony });
  },
};
