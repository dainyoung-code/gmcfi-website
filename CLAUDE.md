# GMCFI-sivusto

## Jarain kieli
Jarai (`jra`): käytä aina sanastoa `docs/jarai-sanasto.md` (pohjana Raamattu JBSV14). Lue se ennen kuin lisäät tai muutat jarainkielistä tekstiä, ja lisää uudet sanat siihen.
Kerää uudet sanat vain JBSV14-Raamatusta, ei uutisista eikä muista sanakirjoista (käyttäjän ohje 1.1.2027).

## Sanasto-sovellus (jarai-sanasto/)
Jarai–suomi–jarai sanasto ja kääntäjä: https://jarai-sanasto.vercel.app. Ihan oma sovelluksensa, ei osa seurakunnan sivua (käyttäjän toive 2.1.2027): ei seurakunnan nimeä eikä linkkejä. Vanha osoite /sanasto ohjaa sinne.
Koodi on kansiossa `jarai-sanasto/`, ja sillä on oma Vercel-projekti `jarai-sanasto` (Root Directory `jarai-sanasto`). Jokainen push julkaisee molemmat projektit.
- `src/App.jsx` näkymät, `src/words.js` haku, `src/translate.js` kääntäjä (sanasta sanaan, pisin osuma ensin), `src/sw.js` toiminta ilman nettiä.
- Sanat tulevat suoraan tiedostosta `docs/jarai-sanasto.md`, joten uusi sana näkyy julkaisun jälkeen. Lukua ja jaetta ei näytetä (käyttäjän toive).
- Kääntäjä tarvitsee pikkusanat: pidä osio "Pikkusanat" ajan tasalla.
- Fontti `src/fonts/` on Noto Sansista leikattu: jos sanastoon tulee uusi kirjain, tarkista että se on fontissa.
- Uusien sanojen keruu: `tools/uudet-sanat.js` näyttää luvusta vain sanat, joita sanastossa ei ole; `tools/lisaa-sanat.py tiedosto.txt` lisää ne (`# Otsikko`, `suomi | jarai | Kohta`, `& luku` = uudet sanat poimittu, `@ luku` = luettu kokonaan). Koko Raamattu (1189 lukua) käytiin läpi 2.1.2027: jokaisen luvun uudet sanat on katsottu. 548 luvusta on poimittu vain uudet sanat, ei lauseita, joten lauseita voi vielä kerätä niistä.
