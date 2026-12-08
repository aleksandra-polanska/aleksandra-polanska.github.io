// =========================================================
// Zapętlone animacje na podstronach projektów (video[data-petla]):
// - grają same (wyciszone) tylko wtedy, gdy są na ekranie,
// - mają przycisk „Zatrzymaj / Odtwórz animację”,
// - przy prefers-reduced-motion nie ruszają same: zostaje kadr i przycisk „Odtwórz”.
// Bez JavaScriptu film po prostu stoi na kadrze (plakacie).
// =========================================================

const ruchOgraniczony = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll<HTMLVideoElement>('video[data-petla]').forEach((film) => {
  const przycisk = film.parentElement?.querySelector<HTMLButtonElement>('[data-pauza]');
  if (!przycisk) return;

  // Czy osoba sama zatrzymała animację? Wtedy nie wznawiamy jej przy przewijaniu.
  let zatrzymanaRecznie = ruchOgraniczony.matches;
  let naEkranie = false;

  const odswiezPrzycisk = () => {
    przycisk.textContent = film.paused ? 'Odtwórz animację' : 'Zatrzymaj animację';
  };

  const graj = () => {
    film.play().catch(() => {
      // Przeglądarka zablokowała odtwarzanie: zostaje kadr, przycisk pokazuje „Odtwórz”
      odswiezPrzycisk();
    });
  };

  film.addEventListener('play', odswiezPrzycisk);
  film.addEventListener('pause', odswiezPrzycisk);

  przycisk.addEventListener('click', () => {
    if (film.paused) {
      zatrzymanaRecznie = false;
      graj();
    } else {
      zatrzymanaRecznie = true;
      film.pause();
    }
  });

  // Pauza poza ekranem (oszczędza baterię i transfer)
  new IntersectionObserver(
    ([wpis]) => {
      naEkranie = wpis.isIntersecting;
      if (naEkranie && !zatrzymanaRecznie) graj();
      else if (!naEkranie) film.pause();
    },
    { threshold: 0.25 },
  ).observe(film);

  // Ktoś zmienił ustawienie ruchu w trakcie oglądania
  ruchOgraniczony.addEventListener('change', () => {
    if (ruchOgraniczony.matches) {
      zatrzymanaRecznie = true;
      film.pause();
    } else if (naEkranie) {
      zatrzymanaRecznie = false;
      graj();
    }
  });

  odswiezPrzycisk();
  przycisk.hidden = false;
});
