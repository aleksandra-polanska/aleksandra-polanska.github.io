// =========================================================
// Pikselowe animacje:
// 1. Odsłanianie zdjęć: od grubych kwadratów do ostrego obrazu
//    (portret przy wejściu na stronę, okładki przy przewijaniu).
// 2. Podgląd okładki przy kursorze na liście projektów (desktop),
//    przesuwany skokowo po siatce 8 px.
// Przy prefers-reduced-motion wszystko pokazuje się od razu, bez animacji.
// =========================================================

const ruchOgraniczony = window.matchMedia('(prefers-reduced-motion: reduce)');

// Kolejne wielkości „piksela” (w px) i czas jednego kroku (ms)
const KROKI_WOLNE = [72, 48, 32, 20, 12, 8, 4];
const KROKI_SZYBKIE = [40, 20, 10, 5];
const CZAS_WOLNY = 110;
const CZAS_SZYBKI = 55;

// Każda ramka pamięta numer ostatniej animacji, żeby nowa mogła przerwać starą
const numerAnimacji = new WeakMap<HTMLElement, number>();

const czekaj = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Wycinek zdjęcia odpowiadający object-fit: cover
function wycinekCover(img: HTMLImageElement, w: number, h: number) {
  const iw = img.naturalWidth || w;
  const ih = img.naturalHeight || h;
  const skala = Math.max(w / iw, h / ih);
  const sw = w / skala;
  const sh = h / skala;
  return [(iw - sw) / 2, (ih - sh) / 2, sw, sh] as const;
}

export async function odslonPikselowo(
  ramka: HTMLElement,
  kroki = KROKI_WOLNE,
  czasKroku = CZAS_WOLNY,
) {
  const img = ramka.querySelector('img');
  const canvas = ramka.querySelector('canvas');
  const numer = (numerAnimacji.get(ramka) ?? 0) + 1;
  numerAnimacji.set(ramka, numer);

  if (!img || !canvas || ruchOgraniczony.matches) {
    ramka.dataset.stan = 'gotowe';
    return;
  }

  ramka.dataset.stan = 'ladowanie';
  const ctx = canvas.getContext('2d');
  ctx?.clearRect(0, 0, canvas.width, canvas.height);

  try {
    await img.decode();
  } catch {
    // Zdjęcie się nie wczytało: pokaż to, co jest, bez animacji
    ramka.dataset.stan = 'gotowe';
    return;
  }
  if (numerAnimacji.get(ramka) !== numer || !ctx) return;

  const { width, height } = ramka.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.imageSmoothingEnabled = false;

  const male = document.createElement('canvas');
  const mctx = male.getContext('2d');
  if (!mctx) return;
  const [sx, sy, sw, sh] = wycinekCover(img, width, height);

  for (const rozmiar of kroki) {
    if (numerAnimacji.get(ramka) !== numer) return; // przerwane przez nową animację
    male.width = Math.max(1, Math.round(width / rozmiar));
    male.height = Math.max(1, Math.round(height / rozmiar));
    mctx.drawImage(img, sx, sy, sw, sh, 0, 0, male.width, male.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(male, 0, 0, male.width, male.height, 0, 0, canvas.width, canvas.height);
    await czekaj(czasKroku);
  }

  if (numerAnimacji.get(ramka) === numer) ramka.dataset.stan = 'gotowe';
}

// ---------- 1. Odsłanianie przy wejściu na stronę i przy przewijaniu ----------

document
  .querySelectorAll<HTMLElement>('.piksele[data-piksele="start"]')
  .forEach((ramka) => odslonPikselowo(ramka));

const obserwator = new IntersectionObserver(
  (wpisy) => {
    for (const wpis of wpisy) {
      if (!wpis.isIntersecting) continue;
      obserwator.unobserve(wpis.target);
      odslonPikselowo(wpis.target as HTMLElement);
    }
  },
  { threshold: 0.3 },
);

document
  .querySelectorAll<HTMLElement>('.piksele[data-piksele="przewijanie"]')
  .forEach((ramka) => obserwator.observe(ramka));

// ---------- 2. Podgląd okładki przy kursorze (tylko desktop z myszką) ----------

const podglad = document.querySelector<HTMLElement>('[data-podglad]');
const ramkaPodgladu = podglad?.querySelector<HTMLElement>('.piksele');
const obrazPodgladu = ramkaPodgladu?.querySelector('img');
const listy = document.querySelectorAll<HTMLElement>('[data-lista-projektow]');
const desktopZMyszka = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');

if (podglad && ramkaPodgladu && obrazPodgladu) {
  // Pozycja przyciągana do siatki 8 px: podgląd „skacze” jak piksel
  const naSiatke = (v: number) => Math.round(v / 8) * 8;

  const ustawPozycje = (x: number, y: number) => {
    podglad.style.transform = `translate(${naSiatke(x)}px, ${naSiatke(y)}px)`;
  };

  let aktualnyWiersz: HTMLElement | null = null;

  const pokaz = (wiersz: HTMLElement) => {
    const zrodlo = wiersz.querySelector('img');
    if (!zrodlo || !desktopZMyszka.matches) return;
    aktualnyWiersz = wiersz;
    podglad.dataset.widoczny = 'tak';
    const nowyAdres = zrodlo.currentSrc || zrodlo.src;
    if (obrazPodgladu.src !== nowyAdres) obrazPodgladu.src = nowyAdres;
    odslonPikselowo(ramkaPodgladu, KROKI_SZYBKIE, CZAS_SZYBKI);
  };

  const ukryj = () => {
    aktualnyWiersz = null;
    podglad.dataset.widoczny = 'nie';
  };

  listy.forEach((lista) => {
    // Mysz: pokaż okładkę wiersza, nad którym jest kursor
    lista.addEventListener('pointermove', (e) => {
      ustawPozycje(e.clientX + 24, e.clientY - podglad.offsetHeight / 2);
      const wiersz = (e.target as Element).closest<HTMLElement>('[data-wiersz]');
      if (wiersz && wiersz !== aktualnyWiersz) pokaz(wiersz);
    });
    lista.addEventListener('pointerleave', ukryj);

    lista.querySelectorAll<HTMLElement>('[data-wiersz]').forEach((wiersz) => {
      // Klawiatura: podgląd po prawej stronie wiersza
      wiersz.addEventListener('focusin', () => {
        const r = wiersz.getBoundingClientRect();
        ustawPozycje(r.right - podglad.offsetWidth - 16, r.top - podglad.offsetHeight / 2 + r.height / 2);
        pokaz(wiersz);
      });
      wiersz.addEventListener('focusout', ukryj);
    });
  });

  window.addEventListener('scroll', ukryj, { passive: true });
}
