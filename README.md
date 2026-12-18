# TankBlasters

**Auteur:** Fimme Mattis de Vries

**Minor Programmeren – Universiteit van Amsterdam**

TankBlasters is een 2-dimensionaal spel (bovenaanzicht) tank schietsspel waarbij je je tegenstander moet raken. De eerste speler die de tegenstander 5 keer heeft uitgeschakeld wint.

## Speluitleg

Bij TankBlasters speel je met z'n tweeën op een apparaat. Je kunt de tank bewegen, je kunt schieten in de richting waarnaar je kijkt. Ook is het strategisch omdat de kogels kaatsen tegen muren, en er power ups zijn.

### Besturing

| Toets | Speler 1 | Speler 2 |
|---|---|---|
| Naar voren rijden | Pijltje omhoog | W |
| Naar achter rijden | Pijltje omlaag | S |
| Draaien naar links | Pijltje naar links | A |
| Draaien naar rechts | Pijltje naar rechts | D |
| Schieten | Spatie | F |

### Power-ups

- **Speed:** tijdelijk sneller rijden.
- **Shield:** verdedigt speler tegen een kogel.
- **Reload:** tijdelijk sneller reloaden.
- **Reverse Controls:** tijdelijk omgekeerde besturing voor tegenstander.
- **Big Bullet:** schiet een grote kogel.
- **Machine Gun:** achter elkaar blijven schieten zonder reload tijd.

## Features
- Een startscherm met mapselector (op dit moment helaas maar een map) en speluitleg 
- Een map
- Game met 2 tanks
- In de map muren en breekbare muren, achtergrond (inclusief decoraties)
- Water en brug
- Kogels die kaatsen, en kogels die colission hebben met tanks en muren.
- Ammo en reload tijd (inclusief balkje voor hoeveelheid ammo).
- Power ups die random spawnen (met visueel balkje voor power ups die bepaalde tijd werkzaaam zijn)
- Scoresysteem (geeft score aan en geeft aan wanneer iemand heeft gewonnen)


## Schermafbeeldingen

### Startscherm

<img src="screenshots/startscherm.png" width="650">

### Speelveld

<img src="screenshots/speelveld.png" width="650">

## Installatie

Om het spel lokaal te kunnen spelen zijn een browser en een lokale webserver nodig.

### 1. Repository downloaden

```bash
git clone https://github.com/devriesfimme-crypto/TankBlasters.git
cd TankBlasters
```

### 2. Lokale webserver starten

```bash
python -m http.server 8000
```

### 3. Spel openen

Open de volgende link in een browser:

http://localhost:8000

Het spel kan vervolgens direct gespeeld worden door twee spelers
op hetzelfde toetsenbord.


## Gebruikte technologieën

- JavaScript
- HTML / CSS
- Phaser 3
- Phaser Arcade Physics
- Git and GitHub


## Projectstructuur

| Bestand / map | Beschrijving |
|---|---|
| `index.html` | Het inladen van de JavaScript-bestanden. |
| `style.css` | De opmaak van de webpagina. |
| `game.js` | De algemene gamelogica, botsingen, rondes en scores. |
| `tank.js` | De Tank-class, beweging, schieten en actieve power-ups. |
| `maps.js` | De data voor de arena en decoraties. |
| `powerups.js` | Het genereren, plaatsen en verzamelen van power-ups. |
| `menu.js` | Het startmenu en de uitleg van het spel. |
| `assets/` | De afbeeldingen die in het spel worden gebruikt. |
| `screenshots/` | Schermafbeeldingen van het spel. |
| `Proposal/` | Het oorspronkelijke projectvoorstel en de arenaschets. |
| `README.md` | Projectbeschrijving en installatie-instructies. |
| `REVIEW.md` | Code reviews en mogelijke verbeteringen. |
| `ASSESSMENT.md` | Belangrijkste technische onderdelen en ontwerpbeslissingen. |
## Bronvermelding

### Phaser

Voor het ontwikkelen van TankBlasters heb ik gebruikgemaakt
van het JavaScript-framework Phaser 3.

- https://phaser.io/
- https://docs.phaser.io/
- https://phaser.io/tutorials


### Afbeeldingen

Voor de grafische onderdelen van TankBlasters heb ik gebruikgemaakt
van externe assetpacks.

#### Kenney – Top-down Tanks Remastered

- Maker: Kenney
- Gebruikt voor: zand, houten muren en metalen muren.
- Licentie: Creative Commons CC0 1.0.
- Bron: https://kenney.nl/assets/top-down-tanks-remastered

#### Desert Oasis Town Tileset

- Maker: reodesuxz
- Gebruikt voor: water, oevers en decoraties.
- Licentie: gratis te gebruiken in persoonlijke en commerciële
  projecten, onder de voorwaarden van de maker.
- Bron: https://reodesuxz.itch.io/free-pixel-top-down-desert-oasis-town-tileset-16x16

#### Overige afbeeldingen

- De twee tanks zijn gegenereerd met chatGPT.
- De Speed-power-up heb ik zelf getekend in Microsoft Paint.
- De overige power-upiconen worden gegenereerd met JavaScript.
- De kogels en explosie-effecten zijn gemaakt met Phaser.

### Gebruik van ChatGPT

Tijdens het ontwikkelen van mijn project heb ik gebruikgemaakt
van ChatGPT (OpenAI). Ik heb ChatGPT gebruikt voor het uitwerken van code en het leren begrijpen van Phaser en JavaScript. Ook heb ik de map data gecreëerd door een screenshot te sturen van mijn schets en te vragen om een array (die ik kon inlezen met mijn dubbele for loop). Ik heb vooral bij het power-upsysteem en het startmenu gebruikgemaakt van ChatGPT gegenereerde code.

## Screencast

De onderstaande link verwijst naar mijn screencast waar ik de gameplay en
de belangrijkste functionaliteiten van TankBlasters tentoon stel.

[Bekijk de screencast](https://video.uva.nl/media/t/0_y4g1h1h2)