# Blask — strona firmy sprzątającej

Statyczna strona wizytówka (landing page) dla firmy sprzątającej. Bez frameworków,
bez procesu budowania — czysty HTML, CSS i JavaScript. Wystarczy otworzyć `index.html`
albo wrzucić pliki na dowolny hosting.

## Podgląd

```bash
# dowolny serwer statyczny, np.
python3 -m http.server 8000
# → http://localhost:8000
```

Można też po prostu otworzyć `index.html` w przeglądarce.

## Struktura

```
index.html              cała treść strony (jedna sekcja = jedno kotwiczone #id)
assets/css/style.css    zmienne motywu, layout, komponenty, RWD
assets/js/main.js       menu mobilne, animacje, liczniki, walidacja formularzy
assets/img/             miejsce na zdjęcia (obecnie grafiki są inline SVG)
```

## Sekcje strony

| Kotwica | Zawartość |
|---|---|
| `#top` | hero z formularzem szybkiego kontaktu |
| `#uslugi` | sześć usług z cenami wywoławczymi |
| `#jak-dzialamy` | proces w czterech krokach |
| `#dlaczego-my` | przewagi + animowane liczniki |
| `#cennik` | trzy pakiety dla mieszkań |
| `#opinie` | referencje klientów |
| `#faq` | sześć pytań w `<details>` |
| `#wycena` | rozbudowany formularz zapytania |
| `#kontakt` | dane kontaktowe i obszar działania |

## Co podmienić przed publikacją

Dane w repozytorium są przykładowe. Przed uruchomieniem strony na produkcji trzeba zmienić:

- **Nazwę i dane firmy** — nazwa „Blask", adres, NIP, telefon `500 100 200`,
  e-mail `kontakt@blask-sprzatanie.pl` (występują w nagłówku, sekcji kontakt, stopce
  oraz w bloku JSON-LD w `<head>`).
- **Ceny i pakiety** — sekcje `#uslugi` i `#cennik`.
- **Opinie** — sekcja `#opinie` zawiera treści przykładowe; opinie muszą być prawdziwe.
- **Statystyki** — atrybuty `data-count` w sekcji `#dlaczego-my`.
- **Adres kanoniczny** — `<link rel="canonical">` i dane Open Graph.
- **Politykę prywatności i regulamin** — linki `#polityka` w stopce i przy formularzach
  prowadzą obecnie w puste miejsce; trzeba podpiąć realne dokumenty.

## Podpięcie formularzy

Formularze są w tej chwili wyłącznie frontendowe — walidują dane i pokazują komunikat
potwierdzenia, ale **niczego nie wysyłają**. Miejsce na integrację jest oznaczone
komentarzem w `assets/js/main.js` (funkcja `setupForm`):

```js
fetch('/api/wycena', { method: 'POST', body: new FormData(form) })
```

Można też podmienić na usługę typu Formspree/Getform albo własny endpoint PHP.
Po stronie serwera należy powtórzyć walidację i dodać ochronę antyspamową.

## Dostępność i wydajność

- Semantyczny HTML, `skip link`, widoczne `:focus-visible`, etykiety przy każdym polu.
- Komunikaty formularza w `role="status"` z `aria-live`.
- Respektowane `prefers-reduced-motion` (animacje wyłączane).
- Brak zewnętrznych zależności: zero JS-owych bibliotek, ikony jako inline SVG,
  favicon jako data URI. Strona ładuje się z trzech plików.
- Dane strukturalne `HomeAndConstructionBusiness` (schema.org) dla lokalnego SEO.

## Kolorystyka

Motyw ustawia się zmiennymi CSS na początku `assets/css/style.css` — zmiana
`--teal-700` i pokrewnych wystarczy, żeby przemalować całą stronę.
