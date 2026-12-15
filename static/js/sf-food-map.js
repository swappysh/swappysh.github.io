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
