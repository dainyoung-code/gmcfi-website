# GMCFI-sivusto

## Jarain kieli
Jarai (`jra`): käytä aina sanastoa `docs/jarai-sanasto.md` (pohjana Raamattu JBSV14). Lue se ennen kuin lisäät tai muutat jarainkielistä tekstiä, ja lisää uudet sanat siihen.
Kerää uudet sanat vain JBSV14-Raamatusta, ei uutisista eikä muista sanakirjoista (käyttäjän ohje 1.1.2027).

## Sanasto-sovellus (/sanasto)
Jarai–suomi–jarai sanakirja, jonka voi asentaa puhelimeen ja joka toimii ilman nettiä. Oma sivunsa: `sanasto.html` → `src/sanasto.jsx` → `src/Glossary.jsx`; haku `src/glossary.js`, service worker `src/sanasto-sw.js` (tiedostolista syntyy `vite.config.js`:ssä).
Sanat tulevat suoraan tiedostosta `docs/jarai-sanasto.md`, joten uusi sana näkyy sovelluksessa julkaisun jälkeen. Lukua ja jaetta ei näytetä sovelluksessa (käyttäjän toive).
Fontti `src/fonts/` on Noto Sansista leikattu: jos sanastoon tulee uusi kirjain, tarkista että se on fontissa.
