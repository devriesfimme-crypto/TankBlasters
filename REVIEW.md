# Project review

## Reviewers
- Lars
- Joa

Tijdens de code reviews hebben we gekeken naar leesbaarheid van de code, de structuur van het project en ten slotte nog het spelplezier. Uit deze reviews en mijn eigen reflectie zijn onderstaande vijf verbeterpunten gekomen. 

## 1. De map opslaan in een CSV-bestand ipv array

### Probleem
Lars gaf als tip om de map in een CSV-bestand op te slaan in plaats van in een grote tweedimensionale array in `maps.js`. Nu wordt de map ingelezen met een 2d array (gegenereerd door chatGPT) met getallen, deze getallen geven aan wat er op het desbetreffende punt moet worden ingeladen. Dit werkt goed en is een beetje uit gemakzucht gemaakt omdat chatGPT natuurlijk heel snel zo'n array kan genereren waardoor ik meer tijd had om aan anderen dingen te zitten. Maar het maakt het bestand lang en het aanpassen van de map minder makkelijk. Bij het toevoegen van meerdere maps wordt dit bestand dan steeds groter.

### Verbetering
Ik zou de map kunnen opslaan in een apart CSV-bestand. Hierbij behouden de getallen hun huidige betekenis:

- 0: Vrije ruimte
- 1: Onverwoestbare muur
- 2: Vernietigbare muur
- 3: Water
- 4: Brug

Een voorbeeld van een klein CSV-bestand:

```csv
0,0,0,0,0
0,1,1,2,0
0,0,0,0,0
0,3,4,3,0
```

Het bestand kan vervolgens in `preload()` worden ingeladen:

```javascript
this.load.text('map1', 'maps/map1.csv');
```

In `create()` kan de tekst worden omgezet naar een tweedimensionale array:

```javascript
const map = this.cache.text.get('map1')
    .trim()
    .split(/\r?\n/)
    .map(row => row.split(',').map(Number));
```

Hierdoor kan de bestaande code voor het genereren van de map grotendeels behouden blijven.

### Afweging
Het voordeel hiervan is dat de mapdata gescheiden wordt van de JavaScript-code. Ook kan de map makkelijker worden aangepast. Een nadeel is dat er extra code nodig is voor het inladen en controleren van het bestand en dat er extra tijd naartoe had moeten gaan (met een project van 3 weken moest ik prioriteiten stellen). 


## 2. De lange create()-functie opdelen

### Probleem
Een verbeterpunt dat ik zelf zie, is dat de `create()`-functie in `game.js` erg lang is. In deze functie worden onder andere de tanks, muren, botsingen, decoraties, power-ups en het scoreboard aangemaakt.

Hierdoor is het soms lastig om snel terug te vinden waar een bepaald onderdeel van het spel zich bevindt.

### Verbetering
Ik zou de functie kunnen opdelen in kleinere functies die ieder een eigen duidelijke taak hebben.

De `create()`-functie zou er zo uit kunnen zien:

```javascript
function create()
{
    create_background(this);
    create_players_and_groups(this);
    create_bullet_effects(this);
    create_arena(this);
    setup_collisions(this);
    create_scoreboard(this);
    create_decorations(this);
    setup_powerups(this);
}
```

De code die momenteel in `create()` staat, zou dan verdeeld worden over deze functies. 

### Afweging
Het voordeel is dat de code overzichtelijker wordt en dat specifieke onderdelen makkelijker terug te vinden en aan te passen zijn.

Een nadeel is dat je vaker tussen verschillende functies moet navigeren en dat je goed moet bedenken welke functies welke parameters moeten bevatten.
Als ik meer tijd zou hebben zou ik duidelijke functies die een bepaalde taak hebben opsplitsen zodat code overzichtelijk wordt.

## 3. Duidelijkere comments toevoegen

### Probleem
Tijdens de code reviews werd aangegeven dat er nog duidelijke comments ontbreken.
Ik ben vooral met technische details bezig geweest en ben de comments een beetje vergeten. Hierdoor kan mijn code voor anderen erg onoverzichtelijk zijn.

### Verbetering
Ik zou eigenlijk nog zoveel mogelijk overzichtelijke comments moeten toevoegen zoals:

- Het berekenen van de bewegingsrichting van een tank.
- Het bepalen van de juiste watertextures.
- Het zoeken naar vrije spawnlocaties voor power-ups.
- Het berekenen van de richting waarin een kogel wordt afgeschoten.

Een voorbeeld hiervan is de berekening van de snelheid van een tank:

```javascript
// At rotation 0 the tank faces upwards.
// The minus sign is needed because the screen's y-axis points downwards.
var x_velocity = this.speed * Math.sin(rotation) * direction;
var y_velocity = -this.speed * Math.cos(rotation) * direction;
```

Door deze comment begrijpt iemand beter waarom sinus, cosinus en een minteken worden gebruikt.

### Afweging
Duidelijke comments maken de code begrijpelijker voor andere programmeurs en voor mijzelf, dus die moeten eigenlijk gewoon nog worden toegevoegd.



## 4. De toegankelijkheid van de brug verbeteren

### Probleem
Tijdens de review kwam naar voren dat een muur bij de brug het lastig maakte om goed via de brug te rijden. Dit zag er lelijk en onlogisch uit.

### Verbetering
Er zijn twee muren voor de brug weggehaald, hierdoor ziet de map er netter uit en kan de brug beter worden gebruikt.


Een voorbeeld van deze aanpassing in de map-array is:

```javascript
// Voor de aanpassing
[0, 1, 1, 4, 4, 4]

// Na de aanpassing
[0, 0, 0, 4, 4, 4]
```

### Afweging
Door een muur weg te halen krijgen spelers meer bewegingsvrijheid en wordt de brug beter bruikbaar.


## 5. De spawnposities van de tanks afwisselen

### Probleem
Een ander verbeterpunt dat tijdens de review naar voren kwam, is dat beide tanks iedere ronde op dezelfde positie beginnen.

Omdat de map niet volledig symmetrisch is, kan het voorkomen dat één speler een gunstigere startpositie heeft.

Dit kan ervoor kunnen zorgen dat één speler gedurende het hele spel een klein voordeel heeft.

### Verbetering
Een mogelijke oplossing is om de spawnposities van de tanks na iedere ronde om te wisselen.


### Afweging
Het voordeel is dat beide spelers afwisselend op beide startposities spelen. Hierdoor wordt een mogelijk voordeel van één startpositie verminderd.

Een nadeel is dat spelers iedere ronde opnieuw moeten opletten waar hun tank begint. 

Een andere oplossing zou zijn om een volledig symmetrische map te ontwerpen. 

## Conclusie

De code reviews helpen me goed bij het kritisch kijken naar mijn project.

Zelf zou ik graag de mapdata beter willen scheiden van de programmeercode, de lange create functie opdelen en veel duidelijke comments toevoegen.

Ik heb geleerd dat het bij het ontwerpen van een game belangrijk is om niet alleen te kijken naar de functionaliteit en het uiterlijk, maar ook naar eerlijkheid en speelbaarheid tijdens het spelen van de game.
