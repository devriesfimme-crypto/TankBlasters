# Assessment

## Onderdelen die ik wil uitlichten

### 1. De Tank-class (in tank.js)

Voor de tanks heb ik gebruikgemaakt van objectgeoriënteerd
programmeren. Beide spelers maken gebruik van dezelfde Tank-class,
maar hebben een andere besturing, kleur en startpositie.

Hierdoor hoef ik de code voor het bewegen, draaien, schieten,
herladen en gebruiken van power-ups maar één keer te schrijven. Anders zou mijn game.js heel veel code worden (waarvan dus ook dubbele code) en een stuk onoverzichtelijkere code.

### 2. Beweging en schieten (in tank.js)

Een onderdeel dat ik zelf leuk vind, is het gebruik van
goniometrie bij bewegen en schieten van de tanks.

Met behulp van sinus en cosinus worden de horizontale en verticale
snelheid berekend op basis van de hoek (in radialen) van de tank. Dit kon ik ook handig
gebruiken om de positie en richting van een
afgeschoten kogel te bepalen.

Dit is vooral terug te vinden in de functies move() en shoot().
Ik vond het leuk om (simpele maar overzichtelijke) wiskundige kennis toe te passen in mijn project.

### 3. Kaatsende kogels en botsingen (in game.js en tank.js)

De kogels kunnen tegen muren en de buitenkant van het speelveld
kaatsen. Er wordt per kogel bijgehouden hoe vaak deze heeft
gekaatst, zodat kogels niet onbeperkt in het speelveld blijven.

Daarnaast kunnen kogels elkaar en breekbare muren vernietigen.
Er wordt ook bijgehouden van welke speler een kogel afkomstig is,
zodat spelers niet door hun eigen kogels worden uitgeschakeld (dit wou ik eerst wel, maar ik kwam er al snel achter dat dit voor mijn spel niet heel handig was).

Dit maakt het spel strategischer, omdat spelers hun tegenstander
ook indirect kunnen raken.

### 4. Het genereren van de map (in maps.js en game.js)

De map wordt gegenereerd aan de hand van een tweedimensionale
array. Verschillende getallen in deze array staan voor
verschillende onderdelen van de map, zoals muren, water en bruggen.

Met een dubbele for-loop wordt de volledige array doorlopen en
worden de bijbehorende objecten op de juiste posities aangemaakt.

Ik heb de map eerst zelf op papier ontworpen en vervolgens
met behulp van ChatGPT omgezet naar een array.


### 5. Het algemene power-upsysteem (in powerups.js en tank.js)

Het spel bevat zes verschillende power-ups:

- Speed
- Shield
- Reload
- Reverse Controls
- Big Bullet
- Machine Gun

In de PowerUpSystem-class worden de power-ups willekeurig
geselecteerd en op een geschikte locatie in de map geplaatst.

Bij het bepalen van een locatie wordt rekening gehouden met
omliggende muren, water en de posities van de spelers.

Alle power-ups maken gebruik van hetzelfde systeem voor het
spawnen, verzamelen en opnieuw verschijnen.

De effecten zelf worden geregeld in de Tank-class. Ook zijn er
visuele balkjes toegevoegd die aangeven hoelang tijdelijke
power-ups nog actief zijn.

Bij het uitwerken van dit algemene power-upsysteem heb ik
gebruikgemaakt van door ChatGPT gegenereerde code, ik had namelijk aan het einde niet veel tijd meer over power ups is wel echt een goede feature voor het spel.

### 6. Rondes, scores en visuele feedback (in game.js en tank.js)

Het spel houdt bij hoeveel rondes beide spelers hebben gewonnen.
Wanneer een speler wordt uitgeschakeld, wordt automatisch een
nieuwe ronde gestart.

Daarnaast wordt visueel aangegeven hoeveel munitie een speler
nog heeft en hoelang bepaalde power-ups werkzaam zijn.

Hierdoor hoeven spelers niet zelf bij te houden wanneer ze weer
kunnen schieten of wanneer een power-up is afgelopen.


## Belangrijkste ontwerpbeslissingen

### 1. Gebruikmaken van Phaser

Aan het begin van het project had ik nog weinig ervaring met
JavaScript en het ontwikkelen van games. Ik heb ervoor gekozen
om Phaser te gebruiken, omdat dit framework veel mogelijkheden
biedt voor het maken van tweedimensionale games.

Zonder een dergelijk framework zou ik veel meer tijd kwijt zijn
geweest aan het zelf implementeren van beweging, botsingen en
het weergeven van afbeeldingen.

Achteraf ben ik tevreden met deze keuze, omdat ik hierdoor
meer tijd kon besteden aan de functionaliteit en het ontwerp
van mijn spel.

### 2. Tweedimensionale array voor inladen van de map

Ik heb ervoor gekozen om de map op te slaan in een
tweedimensionale array in plaats van ieder onderdeel van de
map afzonderlijk aan te maken.

Hierdoor kan ik de map aanpassen zonder de code voor het
genereren van muren, water en bruggen te hoeven veranderen.

Ik ben nog steeds tevreden met het principe om de map vanuit
data te genereren. Wel zou ik achteraf liever een CSV-bestand
gebruiken in plaats van een grote array in een JavaScript-bestand,
zoals ook naar voren kwam tijdens de code review.

### 3. Van één power-up naar een algemeen power-upsysteem

In eerste instantie had ik alleen een Speed-power-up die op
een vaste locatie in de map verscheen.

Toen ik meer power-ups wilde toevoegen, zou het onhandig zijn
geweest om voor iedere power-up afzonderlijk functies te maken
voor het spawnen, verzamelen en opnieuw verschijnen.

Daarom heb ik met behulp van ChatGPT een algemeen
power-upsysteem gemaakt in een apart bestand.

Hierdoor kan dezelfde code worden gebruikt voor verschillende
power-ups. Ook is het hierdoor makkelijker om in de toekomst
nieuwe power-ups toe te voegen.

Ik ben tevreden met deze keuze, omdat het spel hierdoor meer
variatie heeft gekregen zonder voor iedere power-up dezelfde
code te hoeven herhalen.

### 4. Het startmenu toevoegen

In eerste instantie werd het spel direct gestart wanneer de
webpagina werd geopend.

Uiteindelijk heb ik ervoor gekozen om het startmenu in een
aparte Phaser-scene te plaatsen. Hierdoor blijft de code voor
het menu gescheiden van de code voor de gameplay.

Dit maakt het spel gebruiksvriendelijker, omdat spelers eerst
de besturing kunnen bekijken voordat ze beginnen met spelen.

### 5. Eén map

Mijn oorspronkelijke idee was om uiteindelijk meerdere maps
te maken waaruit spelers konden kiezen.

Vanwege de beperkte tijd heb ik ervoor gekozen om meer
tijd te besteden aan de gameplay, de power-ups en het uiterlijk
van de bestaande map.

Hoewel ik graag meerdere maps had willen toevoegen, ben ik
tevreden met de hoeveelheid functionaliteit die het spel nu
bevat. Ik vond het belangrijker om één goed speelbare map te
hebben dan meerdere minder goed uitgewerkte maps.