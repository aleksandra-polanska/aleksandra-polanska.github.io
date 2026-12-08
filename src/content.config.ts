// Kolekcja projektów: każdy projekt to jeden plik .md w src/content/projekty/.
// Nowy projekt = skopiuj istniejący plik, zmień pola. Kod nie wymaga zmian.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projekty = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projekty' }),
  schema: ({ image }) =>
    z.object({
      tytul: z.string(),
      // W której sekcji strony pokazać projekt
      sekcja: z.enum(['kampanie', 'branding']),
      // Kolejność w sekcji (1 = na górze)
      kolejnosc: z.number(),
      typ: z.string(),
      zakres: z.string(),
      // Rok albo zakres lat, np. 2025 lub "2024–2026"
      rok: z.union([z.number(), z.string()]).optional(),
      okladka: image(),
      alt: z.string(),
      // Link do case study na Behance (używany, gdy projekt nie ma własnej podstrony)
      link: z.string(),
      etykietaLinku: z.string().default('Zobacz na Behance'),
      // Podstrona projektu: powstaje automatycznie, gdy projekt ma plansze.
      // Opis projektu = zwykły tekst pod nagłówkiem (---) w pliku .md.
      haslo: z.string().optional(), // duże zdanie otwierające podstronę
      // Plansze i filmy na podstronie, w kolejności z pliku .md.
      // Każdy element to ALBO obraz (pole „obraz”), ALBO film (pole „wideo”),
      // ALBO rząd kilku filmów obok siebie (pole „filmy”, np. filmy z kolejnych edycji).
      plansze: z
        .array(
          z
            .object({
              obraz: image().optional(),
              // Film: ścieżka do pliku w folderze public, np. "/wideo/fit-me-up/explainer.mp4"
              wideo: z.string().optional(),
              plakat: z.string().optional(), // kadr pokazywany przed odtworzeniem filmu (też z public)
              // petla: true = krótka animacja bez dźwięku, gra sama w kółko (z przyciskiem pauzy);
              // false = zwykły odtwarzacz, który włącza osoba oglądająca
              petla: z.boolean().default(false),
              alt: z.string(), // przy filmie: krótki opis tego, co na nim widać
              podpis: z.string().optional(), // drobny tekst pod planszą (np. zastrzeżenie o prawach)
              proporcje: z.string().optional(), // np. "16 / 9" dla plakatu; domyślnie 4 / 3 (plansza)
              // Rząd filmów: każdy ze swoim plakatem, podpisem (np. rokiem) i proporcjami (np. "4 / 5", "9 / 16").
              // Filmy mają tę samą wysokość, a szerokość dopasowuje się do proporcji, więc nic nie jest przycinane.
              filmy: z
                .array(
                  z.object({
                    wideo: z.string(),
                    plakat: z.string().optional(),
                    alt: z.string(),
                    podpis: z.string().optional(),
                    proporcje: z.string().default('16 / 9'),
                  }),
                )
                .optional(),
            })
            .refine((p) => [p.obraz, p.wideo, p.filmy].filter(Boolean).length === 1, {
              message: 'Każda plansza potrzebuje dokładnie jednego z pól: „obraz”, „wideo” albo „filmy”.',
            }),
        )
        .optional(),
    }),
});

export const collections = { projekty };
