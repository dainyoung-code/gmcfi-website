# GMCFI-sivusto

## Jarain kieli
Jarai (`jra`): käytä aina sanastoa `docs/jarai-sanasto.md` (pohjana Raamattu JBSV14). Lue se ennen kuin lisäät tai muutat jarainkielistä tekstiä, ja lisää uudet sanat siihen.
Kerää uudet sanat vain JBSV14-Raamatusta, ei uutisista eikä muista sanakirjoista (käyttäjän ohje 1.1.2027).

## Sanasto-sovellus (jarai-sanasto/)
**SIIRRETTY 2.1.2027 omaan repoon `dainyoung-code/jarai-sanasto` (yksityinen), ja Vercel julkaisee sovelluksen sieltä. Älä muuta enää kansiota `jarai-sanasto/` tässä repossa. Uudet sanat lisätään uuden repon tiedostoon `docs/jarai-sanasto.md`; täällä oleva sanasto on kopio sivuston jarainkielisiä tekstejä varten. Alla oleva on vanhaa ohjetta.**
Jarai–suomi–jarai sanasto ja kääntäjä: https://jarai-sanasto.vercel.app. Ihan oma sovelluksensa, ei osa seurakunnan sivua (käyttäjän toive 2.1.2027): ei seurakunnan nimeä eikä linkkejä. Vanha osoite /sanasto ohjaa sinne.
Koodi on kansiossa `jarai-sanasto/`, ja sillä on oma Vercel-projekti `jarai-sanasto` (Root Directory `jarai-sanasto`). Jokainen push julkaisee molemmat projektit.
- `src/App.jsx` näkymät, `src/words.js` haku, `src/translate.js` kääntäjä (sanasta sanaan, pisin osuma ensin), `src/sw.js` toiminta ilman nettiä.
- Sanat tulevat suoraan tiedostosta `docs/jarai-sanasto.md`, joten uusi sana näkyy julkaisun jälkeen. Lukua ja jaetta ei näytetä (käyttäjän toive).
- Suomen taivutusmuodot ja synonyymit ovat tiedostossa `src/suomi.js` (FORMS), ja väärät arvaukset estetään listalla NO_GUESS. Sama tiedosto päättelee taivutuksen (`stems`, `fits`). Muutoksen jälkeen kokeile tavallisia lauseita: väärä sana on pahempi kuin puuttuva.
- Kääntäjä tarvitsee pikkusanat: pidä osio "Pikkusanat" ajan tasalla.
- Fontti `src/fonts/` on Noto Sansista leikattu: jos sanastoon tulee uusi kirjain, tarkista että se on fontissa.
- `tools/lisaa-sanat.py tiedosto.txt` lisää sanat sanastoon (`# Otsikko`, `suomi | jarai | Kohta`).
- Älä lue bible.com- tai bloomlibrary.org-sivuja koneellisesti: molempien käyttöehdot kieltävät automaattisen lukemisen (tarkistettu 2.1.2027). Uutta tekstiä saa vain käyttäjältä (tiedosto, kuva, liitetty teksti) tai luvan kautta. Koko Raamattu ehdittiin käydä läpi ennen tätä.
- Äänet: `src/Recorder.jsx` (Aiheet → Nauhoita ääntämyksiä, `?nakyma=nauhoita`) ja `src/sound.js`. Nauhoitukset jäävät käyttäjän laitteeseen; hän lähettää niistä tiedoston `jarai-aanet.zip`. Julkaisu: `python3 jarai-sanasto/tools/lisaa-aanet.py jarai-aanet.zip` tekee mp3:t kansioon `public/aanet` ja luettelon `src/aanet.json`. Vain jarain puhujan omia nauhoituksia, ja lukijan pitää suostua julkaisuun.
- Raamatun ääni (bible.com/audio-bible/894): sovelluksessa on vain linkki. Ääntä ei ladata eikä leikata sanoiksi ilman oikeudenomistajan lupaa.
- `src/lause.js`: suomi → jarai -luonnoksen sanajärjestys (kielto ƀu … ôh, omistaja sanan jälkeen, adjektiivi sanan jälkeen, etusanat amăng/pơ/mơ̆ng). Lisää sääntö vain, jos malli näkyy sanaston lauseissa.
- `src/suomeksi.js`: jarai → suomi -luonnos (verbien ja sijojen taivutus, kielto, omistusliitteet). Molemmat luonnokset ovat luonnoksia: pidä varoitusteksti näkyvissä.
- Mennyt aika: jaraissa verbi ei muutu. `suomeksi.js` taivuttaa menneeseen aikaan (PAST, `pastStem`) vain, kun lauseessa on eilen, viime vuonna, … sitten tms.
- Aihe "Verbit" kokoaa verbit kaikista aiheista (`isVerbEntry` tiedostossa `src/suomeksi.js`). Uusi verbi tulee mukaan itsestään; jos väärä sana näkyy listalla, lisää se listaan LOOKS.
- Vercelin ilmaisessa paketissa on raja julkaisuille vuorokaudessa (täyttyi 2.1.2027: "Deployment rate limited"). Jokainen push tekee kaksi julkaisua, joten kokoa monta sanaerää yhteen pushiin.
- Käyttäjän liittämä Raamatun luku: lisää siitä sanat ja lyhyet ilmaukset, älä koko jakeita. Matt. 15, Matt. 16, Luuk. 14, Ap. t. 19, Sananl. 31, Ps. 4, Laul. l. 4 ja 1 Moos. 1 on käyty läpi.
- `src/Fix.jsx`: käyttäjän korjaukset kääntäjässä (localStorage `jarai-korjaukset`). Hän lähettää ne tekstinä. Ne ovat jarain puhujan omia käännöksiä: lisää ne sanastoon kohtaan "Seurakunnan vahvistamat" tai omaan osioon lähteellä "Puhuja", ei Raamatun kohdalla.
- Jorai Bible -puhelinsovellus (Kalaam Media, tehty SAB-ohjelmalla): käyttäjä voi kopioida sieltä jakeita ja lähettää ne. Sovelluksen tiedostoja ei pureta. Tarkista lisenssi sovelluksen About-sivulta ennen äänen käyttöä.
