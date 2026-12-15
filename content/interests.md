+++
title = "Good Places & Things"
date = 2026-09-30T00:00:00Z
draft = false
description = "A running list of good places to eat, hike, and sit with coffee, plus the hobbies I keep coming back to."
+++

## Food

- **Madras Cafe** — my go-to for South Indian food.
- **Base Camp**: Indian restaurant in SF.
- **Kola pasi**: Indian restaurant in SF.
- Palak paneer is the dish I actually cook at home when I want something real instead of ordering in.
- Spots jotted down to try or go back to: Terun Pizza, Ramen Kowa, La Bodeguita del Medio, Indo.

### Map: want to go or revisit

Saved places to try or go back to. Pins aren't ratings.

<div id="sf-food-map-panel" hidden>
<label for="sf-food-spot">Find a place</label>
<select id="sf-food-spot" style="display:block;max-width:100%;margin:0.35rem 0 0.75rem;padding:0.4rem;font:inherit">
  <option value="">All 43 places</option>
</select>
<div id="sf-food-map" role="region" aria-label="Map of saved San Francisco food and café spots" style="height:clamp(330px,58vh,480px);width:100%;background:#e9eef0;border-radius:8px;isolation:isolate"></div>
<p id="sf-food-map-note" aria-live="polite"></p>
</div>

<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
 integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
 integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
<script>
(() => {
  const spots = [["Burma Superstar",37.782814,-122.4625643,"Restaurant"],["Chīsai Sushi Club",37.7426883,-122.4215631,"Restaurant"],["City View Restaurant",37.7948942,-122.4059429,"Restaurant"],["Delicious Dim Sum",37.7960142,-122.407539,"Restaurant"],["Dumpling Home",37.7758205,-122.422636,"Restaurant"],["Enjoy Vegetarian",37.7958591,-122.4052689,"Restaurant"],["Flour + Water",37.7589397,-122.4122858,"Restaurant"],["Foreign Cinema",37.7564917,-122.4191194,"Restaurant"],["Good Mong Kok Bakery",37.795455,-122.408356,"Restaurant"],["HINODEYA Ramen Japantown",37.786185,-122.4302014,"Restaurant"],["Hon’s Wun-Tun House",37.7950328,-122.4060592,"Restaurant"],["Kava Indian and Himalayan Cuisine",37.7995115,-122.4368372,"Restaurant"],["Khao Tiew",37.7410871,-122.4650679,"Restaurant"],["Lokma",37.782193,-122.4785914,"Restaurant"],["Loveski Jackson Square",37.7963058,-122.4032,"Restaurant"],["Mamahuhu",37.7826936,-122.4647804,"Restaurant"],["Mr. Charlie’s Told Me So",37.7895966,-122.4075812,"Restaurant"],["Nepa Indian Cuisine",37.7743733,-122.4379873,"Restaurant"],["Rice Roll Express",37.7962296,-122.4084831,"Restaurant"],["Sforno Pizzeria Napoletana",37.7769588,-122.4245219,"Restaurant"],["Supreme Dumplings Stonestown",37.727826,-122.4774808,"Restaurant"],["The Morris",37.7629795,-122.4084795,"Restaurant"],["Tony’s Pizza Napoletana",37.8003815,-122.4090457,"Restaurant"],["Toyose",37.7531997,-122.5047022,"Restaurant"],["Z & Y Restaurant",37.79603,-122.4060612,"Restaurant"],["AA Bakery & Cafe",37.795691,-122.4080348,"Bakery, sweets & boba"],["BaklavaStory",37.7679708,-122.4137207,"Bakery, sweets & boba"],["Banán Noe Valley",37.751722,-122.4288625,"Bakery, sweets & boba"],["Bi-Rite Creamery",37.76159,-122.425717,"Bakery, sweets & boba"],["Bones Bagels",37.751337,-122.4362175,"Bakery, sweets & boba"],["By Me Boba Tea",37.7955908,-122.407335,"Bakery, sweets & boba"],["Cinderella Bakery & Cafe",37.7774329,-122.4636615,"Bakery, sweets & boba"],["Jina Bakes",37.7849195,-122.4318718,"Bakery, sweets & boba"],["Juniper",37.7897419,-122.4207557,"Bakery, sweets & boba"],["Kahnfections",37.7587553,-122.4152537,"Bakery, sweets & boba"],["Little Sweet",37.7813701,-122.4606779,"Bakery, sweets & boba"],["Na Ya Dessert Cafe",37.7772013,-122.4250074,"Bakery, sweets & boba"],["Philmore Creamery",37.7865433,-122.4332707,"Bakery, sweets & boba"],["Black Bird Bookstore & Café",37.7620739,-122.5067778,"Café"],["Fox and Lion Bread",37.7621039,-122.4184789,"Café"],["Sana’a Cafe",37.7865419,-122.3992419,"Café"],["Side Characters",37.7971789,-122.4219002,"Café"],["Stonemill Matcha",37.7639681,-122.4216256,"Café"]];
  const wrapper = document.getElementById('sf-food-map-panel');
  const canvas = document.getElementById('sf-food-map');
  const select = document.getElementById('sf-food-spot');
  const notice = document.getElementById('sf-food-map-note');
  if (!window.L || !wrapper || !canvas || !select || !notice) return;

  wrapper.hidden = false;
  const map = L.map(canvas, {scrollWheelZoom: false, maxZoom: 18});
  const bounds = L.latLngBounds(spots.map(([, lat, lng]) => [lat, lng]));
  const fit = () => map.fitBounds(bounds, {padding: [24, 24], maxZoom: 13});
  fit();

  const basemap = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  basemap.on('tileerror', () => { notice.textContent = 'Some map tiles could not load. You can still select a place or use the Google Maps link.'; });
  basemap.addTo(map);

  const markers = {};
  spots.forEach(([name, lat, lng, kind]) => {
    const point = L.circleMarker([lat, lng], {
      radius: 7, color: '#fff', weight: 2, fillColor: '#215c83', fillOpacity: 1
    }).addTo(map);
    const popup = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = name;
    popup.append(title, document.createElement('br'));
    popup.append(document.createTextNode(kind + ' · Want to go or revisit'), document.createElement('br'));
    const link = document.createElement('a');
    link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' San Francisco');
    link.textContent = 'Open in Google Maps';
    popup.append(link);
    point.bindPopup(popup);
    markers[name] = point;
  });
  Object.keys(markers).sort((a,b) => a.localeCompare(b)).forEach(name => select.add(new Option(name, name)));
  select.addEventListener('change', () => {
    const point = markers[select.value];
    if (!point) { map.closePopup(); fit(); return; }
    map.setView(point.getLatLng(), 15);
    point.openPopup();
  });
  map.on('popupopen', e => {
    const name = Object.keys(markers).find(key => markers[key].getPopup() === e.popup);
    if (name) select.value = name;
  });
})();
</script>

[Open the map of all 43 spots in Google Maps](https://www.google.com/maps/d/viewer?mid=1_TaPm3oGaFzyM4F3gE5eMCRDTNKxtW0)

### SF spots to try or revisit

**Restaurants**

- [Burma Superstar](https://www.google.com/maps/search/?api=1&query=Burma%20Superstar%20San%20Francisco)
- [Chīsai Sushi Club](https://www.google.com/maps/search/?api=1&query=Ch%C4%ABsai%20Sushi%20Club%20San%20Francisco)
- [City View Restaurant](https://www.google.com/maps/search/?api=1&query=City%20View%20Restaurant%20San%20Francisco)
- [Delicious Dim Sum](https://www.google.com/maps/search/?api=1&query=Delicious%20Dim%20Sum%20San%20Francisco)
- [Dumpling Home](https://www.google.com/maps/search/?api=1&query=Dumpling%20Home%20San%20Francisco)
- [Enjoy Vegetarian](https://www.google.com/maps/search/?api=1&query=Enjoy%20Vegetarian%20San%20Francisco)
- [Flour + Water](https://www.google.com/maps/search/?api=1&query=Flour%20%2B%20Water%20San%20Francisco)
- [Foreign Cinema](https://www.google.com/maps/search/?api=1&query=Foreign%20Cinema%20San%20Francisco)
- [Good Mong Kok Bakery](https://www.google.com/maps/search/?api=1&query=Good%20Mong%20Kok%20Bakery%20San%20Francisco)
- [HINODEYA Ramen Japantown](https://www.google.com/maps/search/?api=1&query=HINODEYA%20Ramen%20Japantown%20San%20Francisco)
- [Hon’s Wun-Tun House](https://www.google.com/maps/search/?api=1&query=Hon%E2%80%99s%20Wun-Tun%20House%20San%20Francisco)
- [Kava Indian and Himalayan Cuisine](https://www.google.com/maps/search/?api=1&query=Kava%20Indian%20and%20Himalayan%20Cuisine%20San%20Francisco)
- [Khao Tiew](https://www.google.com/maps/search/?api=1&query=Khao%20Tiew%20San%20Francisco)
- [Lokma](https://www.google.com/maps/search/?api=1&query=Lokma%20San%20Francisco)
- [Loveski Jackson Square](https://www.google.com/maps/search/?api=1&query=Loveski%20Jackson%20Square%20San%20Francisco)
- [Mamahuhu](https://www.google.com/maps/search/?api=1&query=Mamahuhu%20San%20Francisco)
- [Mr. Charlie’s Told Me So](https://www.google.com/maps/search/?api=1&query=Mr.%20Charlie%E2%80%99s%20Told%20Me%20So%20San%20Francisco)
- [Nepa Indian Cuisine](https://www.google.com/maps/search/?api=1&query=Nepa%20Indian%20Cuisine%20San%20Francisco)
- [Rice Roll Express](https://www.google.com/maps/search/?api=1&query=Rice%20Roll%20Express%20San%20Francisco)
- [Sforno Pizzeria Napoletana](https://www.google.com/maps/search/?api=1&query=Sforno%20Pizzeria%20Napoletana%20San%20Francisco)
- [Supreme Dumplings Stonestown](https://www.google.com/maps/search/?api=1&query=Supreme%20Dumplings%20Stonestown%20San%20Francisco)
- [The Morris](https://www.google.com/maps/search/?api=1&query=The%20Morris%20San%20Francisco)
- [Tony’s Pizza Napoletana](https://www.google.com/maps/search/?api=1&query=Tony%E2%80%99s%20Pizza%20Napoletana%20San%20Francisco)
- [Toyose](https://www.google.com/maps/search/?api=1&query=Toyose%20San%20Francisco)
- [Z & Y Restaurant](https://www.google.com/maps/search/?api=1&query=Z%20%26%20Y%20Restaurant%20San%20Francisco)

**Bakeries, sweets & boba**

- [AA Bakery & Cafe](https://www.google.com/maps/search/?api=1&query=AA%20Bakery%20%26%20Cafe%20San%20Francisco)
- [BaklavaStory](https://www.google.com/maps/search/?api=1&query=BaklavaStory%20San%20Francisco)
- [Banán Noe Valley](https://www.google.com/maps/search/?api=1&query=Ban%C3%A1n%20Noe%20Valley%20San%20Francisco)
- [Bi-Rite Creamery](https://www.google.com/maps/search/?api=1&query=Bi-Rite%20Creamery%20San%20Francisco)
- [Bones Bagels](https://www.google.com/maps/search/?api=1&query=Bones%20Bagels%20San%20Francisco)
- [By Me Boba Tea](https://www.google.com/maps/search/?api=1&query=By%20Me%20Boba%20Tea%20San%20Francisco)
- [Cinderella Bakery & Cafe](https://www.google.com/maps/search/?api=1&query=Cinderella%20Bakery%20%26%20Cafe%20San%20Francisco)
- [Jina Bakes](https://www.google.com/maps/search/?api=1&query=Jina%20Bakes%20San%20Francisco)
- [Juniper](https://www.google.com/maps/search/?api=1&query=Juniper%20San%20Francisco)
- [Kahnfections](https://www.google.com/maps/search/?api=1&query=Kahnfections%20San%20Francisco)
- [Little Sweet](https://www.google.com/maps/search/?api=1&query=Little%20Sweet%20San%20Francisco)
- [Na Ya Dessert Cafe](https://www.google.com/maps/search/?api=1&query=Na%20Ya%20Dessert%20Cafe%20San%20Francisco)
- [Philmore Creamery](https://www.google.com/maps/search/?api=1&query=Philmore%20Creamery%20San%20Francisco)

## Coffee

- [Black Bird Bookstore & Café](https://www.google.com/maps/search/?api=1&query=Black%20Bird%20Bookstore%20%26%20Caf%C3%A9%20San%20Francisco)
- [Fox and Lion Bread](https://www.google.com/maps/search/?api=1&query=Fox%20and%20Lion%20Bread%20San%20Francisco)
- [Sana’a Cafe](https://www.google.com/maps/search/?api=1&query=Sana%E2%80%99a%20Cafe%20San%20Francisco)
- [Side Characters](https://www.google.com/maps/search/?api=1&query=Side%20Characters%20San%20Francisco)
- [Stonemill Matcha](https://www.google.com/maps/search/?api=1&query=Stonemill%20Matcha%20San%20Francisco)

## Hiking & trails

Mostly Peninsula and SF paths so far, good for a long walk or a bike:

- Sawyer Camp Trail (Peninsula, paved, along San Andreas Lake)
- Bay Trail (Foster City / Redwood City stretches, flat, easy pace)
- Crissy Field → Fort Point (SF waterfront, ends at the Golden Gate Bridge)
- Cañada Road (car-free Sundays, along Crystal Springs Reservoir)
- Angel Island (ferry out, full loop, old bunkers and bay overlooks)

## Beaches

Tide pools at Lands End and Fitzgerald Marine Reserve are on the list. Rest of this one is still getting built out.

## Places — visited, and want to go

- San Francisco: home base.
- Japan: want to go.
- Spain: keep coming back to the idea of living there for a while.

More to add as they actually happen, not just get imagined.

## Hobbies

- **Knitting** — mid-project right now, pulled toward the same textures I keep circling back to: jacquard, merino, chunky cable knit (more on that thread: [My Philosophy So Far](/now/)).
- **Crochet** — on the list, haven’t started yet.
- **Hardware** — list started, nothing built yet. Adding as I go.
- **Software** — [Chorus, No Adults, lekh.space, Mixmake, Beacon, Trait Dial and the rest live on the homepage](/). Two more still cooking: a Strudel RL pipeline (training a small model to write live-coding music via reinforcement learning), and “Daki boxes” — type in a problem and some options, the box picks one for you.
- **EDM / audiovisual project** — Max Cooper-inspired, generative visuals paired with original music, references collecting on Are.na as it goes.
- **Deep Dive** - MF doom doomsday, and lana del rey - music where people create whole personas.
- **TV shows to watch** - The office, The Jury

## Consciousness, attention, and the rest of it

Less a list, more a thread I keep pulling on: attention and will after Simone Weil, the hard problem, panpsychism, what a person or a model is actually made of. That thinking lives on its own pages: [Library](/library/) for what I'm reading, [My Philosophy So Far](/now/) for what's live right now. **No Adults** is where it turns into code instead of staying in my head: simulated characters that revisit memories and revise what they believe.
