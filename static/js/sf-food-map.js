(() => {
  const spots = [["Burma Superstar",37.782814,-122.4625643,"Restaurant"],["Chīsai Sushi Club",37.7426883,-122.4215631,"Restaurant"],["City View Restaurant",37.7948942,-122.4059429,"Restaurant"],["Delicious Dim Sum",37.7960142,-122.407539,"Restaurant"],["Dumpling Home",37.7758205,-122.422636,"Restaurant"],["Enjoy Vegetarian",37.7958591,-122.4052689,"Restaurant"],["Flour + Water",37.7589397,-122.4122858,"Restaurant"],["Foreign Cinema",37.7564917,-122.4191194,"Restaurant"],["Good Mong Kok Bakery",37.795455,-122.408356,"Restaurant"],["HINODEYA Ramen Japantown",37.786185,-122.4302014,"Restaurant"],["Hon’s Wun-Tun House",37.7950328,-122.4060592,"Restaurant"],["Kava Indian and Himalayan Cuisine",37.7995115,-122.4368372,"Restaurant"],["Khao Tiew",37.7410871,-122.4650679,"Restaurant"],["Lokma",37.782193,-122.4785914,"Restaurant"],["Loveski Jackson Square",37.7963058,-122.4032,"Restaurant"],["Mamahuhu",37.7826936,-122.4647804,"Restaurant"],["Mr. Charlie’s Told Me So",37.7895966,-122.4075812,"Restaurant"],["Nepa Indian Cuisine",37.7743733,-122.4379873,"Restaurant"],["Rice Roll Express",37.7962296,-122.4084831,"Restaurant"],["Sforno Pizzeria Napoletana",37.7769588,-122.4245219,"Restaurant"],["Supreme Dumplings Stonestown",37.727826,-122.4774808,"Restaurant"],["The Morris",37.7629795,-122.4084795,"Restaurant"],["Tony’s Pizza Napoletana",37.8003815,-122.4090457,"Restaurant"],["Toyose",37.7531997,-122.5047022,"Restaurant"],["Z & Y Restaurant",37.79603,-122.4060612,"Restaurant"],["AA Bakery & Cafe",37.795691,-122.4080348,"Bakery, sweets & boba"],["BaklavaStory",37.7679708,-122.4137207,"Bakery, sweets & boba"],["Banán Noe Valley",37.751722,-122.4288625,"Bakery, sweets & boba"],["Bi-Rite Creamery",37.76159,-122.425717,"Bakery, sweets & boba"],["Bones Bagels",37.751337,-122.4362175,"Bakery, sweets & boba"],["By Me Boba Tea",37.7955908,-122.407335,"Bakery, sweets & boba"],["Cinderella Bakery & Cafe",37.7774329,-122.4636615,"Bakery, sweets & boba"],["Jina Bakes",37.7849195,-122.4318718,"Bakery, sweets & boba"],["Juniper",37.7897419,-122.4207557,"Bakery, sweets & boba"],["Kahnfections",37.7587553,-122.4152537,"Bakery, sweets & boba"],["Little Sweet",37.7813701,-122.4606779,"Bakery, sweets & boba"],["Na Ya Dessert Cafe",37.7772013,-122.4250074,"Bakery, sweets & boba"],["Philmore Creamery",37.7865433,-122.4332707,"Bakery, sweets & boba"],["Black Bird Bookstore & Café",37.7620739,-122.5067778,"Café"],["Fox and Lion Bread",37.7621039,-122.4184789,"Café"],["Sana’a Cafe",37.7865419,-122.3992419,"Café"],["Side Characters",37.7971789,-122.4219002,"Café"],["Stonemill Matcha",37.7639681,-122.4216256,"Café"]];
  const panel = document.getElementById('sf-food-map-panel');
  const view = document.getElementById('sf-food-map');
  const chooser = document.getElementById('sf-food-spot');
  const message = document.getElementById('sf-food-map-note');
  if (!panel || !view || !chooser || !message) return;

  const visited = new Set(["Burma Superstar","Mamahuhu","Sforno Pizzeria Napoletana","Bi-Rite Creamery","Cinderella Bakery & Cafe","Sana’a Cafe","Stonemill Matcha"]);
  const toTry = new Set(["Chīsai Sushi Club","City View Restaurant","Delicious Dim Sum","Dumpling Home","Juniper","Philmore Creamery","Supreme Dumplings Stonestown","Tony’s Pizza Napoletana","Jina Bakes","Kahnfections"]);
  const status = n => visited.has(n) ? 'visited' : toTry.has(n) ? 'todo' : 'unknown';
  const statuses = {visited: ['Visited', '#217953'], todo: ['Still to try', '#ad5c04'], unknown: ['Visit status unknown', '#185d8d']};
  const normal = [37.764, -122.453];
  let center = [...normal], zoom = 12, active = '', drag = null, filter = 'all', overview = true;
  const el = (type, text) => {
    const node = document.createElement(type);
    if (text) node.textContent = text;
    return node;
  };
  const project = (lat, lon, z) => {
    const m = 256 * 2 ** z;
    const phi = lat * Math.PI / 180;
    return [(lon + 180) / 360 * m, (1 - Math.asinh(Math.tan(phi)) / Math.PI) / 2 * m];
  };
  const unproject = (x, y, z) => {
    const m = 256 * 2 ** z;
    return [Math.atan(Math.sinh(Math.PI * (1 - 2 * y / m))) * 180 / Math.PI, x / m * 360 - 180];
  };
  function layer(z) {
    const l = el('div');
    l.style.cssText = 'position:absolute;inset:0;z-index:' + z + ';pointer-events:none';
    view.append(l);
    return l;
  }
  const tiles = layer(0), pins = layer(1);
  const controls = el('div');
  controls.style.cssText = 'position:absolute;z-index:3;left:8px;top:8px;display:flex;gap:4px';
  function control(label, title, handler) {
    const b = el('button', label);
    b.type = 'button'; b.setAttribute('aria-label', title);
    b.style.cssText = 'background:#fff;color:#172333;border:1px solid #8a9dab;border-radius:5px;padding:5px 9px;cursor:pointer';
    b.addEventListener('click', handler);
    controls.append(b);
  }
  function reset() {
    center = [...normal]; zoom = view.clientWidth < 350 ? 11 : 12; active = ''; overview = true;
    chooser.value = ''; message.replaceChildren(); draw();
  }
  control('+', 'Zoom in', () => { overview = false; zoom = Math.min(17,zoom+1); draw(); });
  control('−', 'Zoom out', () => { overview = false; zoom = Math.max(10,zoom-1); draw(); });
  control('Reset', 'Reset map view', () => { filterSelect.value = 'all'; applyFilter(); });
  view.append(controls);
  const credit = el('a','© OpenStreetMap contributors');
  credit.href = 'https://www.openstreetmap.org/copyright';
  credit.style.cssText = 'position:absolute;right:0;bottom:0;z-index:3;background:#ffffffef;color:#112b41;padding:1px 5px;font-size:11px';
  view.append(credit);
  view.style.cssText += ';position:relative;overflow:hidden;cursor:grab;touch-action:pan-y';
  view.tabIndex = 0;
  view.setAttribute('aria-label','San Francisco food and cafés. Use the arrow keys to pan, or choose a place above.');
  panel.hidden = false;

  function choose(name, recenter) {
    const spot = spots.find(s => s[0] === name);
    if (!spot) { reset(); return; }
    active = name; chooser.value = name;
    if (recenter) { center = [spot[1],spot[2]]; zoom = 14; overview = false; }
    const title = el('strong',name);
    const a = el('a','Open in Google Maps');
    a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' San Francisco');
    message.replaceChildren(title, document.createTextNode(' · ' + spot[3] + ' · ' + statuses[status(name)][0] + ' · '), a);
    draw();
  }
  const filterLabel = el('label', 'Filter by visit status');
  const filterSelect = el('select');
  filterSelect.id = 'sf-food-status';
  filterLabel.htmlFor = filterSelect.id;
  filterSelect.style.cssText = 'display:block;max-width:100%;margin:0.35rem 0 0.45rem;padding:0.4rem;font:inherit';
  filterSelect.add(new Option('All statuses', 'all'));
  for (const [key, [label]] of Object.entries(statuses)) filterSelect.add(new Option(label, key));
  const legend = el('p');
  legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.25rem 0.85rem;margin:0 0 0.75rem;font-size:0.875rem';
  for (const [label, color] of Object.values(statuses)) {
    const item = el('span'), dot = el('span', '●');
    dot.setAttribute('aria-hidden', 'true'); dot.style.color = color;
    item.append(dot, document.createTextNode(' ' + label)); legend.append(item);
  }
  view.before(filterLabel, filterSelect, legend);
  const sorted = [...spots].sort((a,b)=>a[0].localeCompare(b[0]));
  const matches = n => filter === 'all' || status(n) === filter;
  function applyFilter() {
    filter = filterSelect.value;
    const shown = sorted.filter(([n]) => matches(n));
    chooser.replaceChildren(new Option('All ' + shown.length + ' matching places', ''));
    for (const [n] of shown) chooser.add(new Option(n,n));
    reset();
  }
  filterSelect.addEventListener('change', applyFilter);
  chooser.addEventListener('change',()=>choose(chooser.value,true));

  function draw() {
    const w=view.clientWidth, h=view.clientHeight;
    if (!w || !h) return;
    if (overview) zoom = w < 350 ? 11 : 12;
    const [cx,cy]=project(...center,zoom), left=cx-w/2, top=cy-h/2;
    const keys=new Set();
    for (let x=Math.floor(left/256);x<=Math.floor((left+w)/256);x++) {
      for (let y=Math.floor(top/256);y<=Math.floor((top+h)/256);y++) {
        if(x<0||y<0||x>=2**zoom||y>=2**zoom) continue;
        const key=zoom+'/'+x+'/'+y;
        keys.add(key);
        let img=[...tiles.children].find(t=>t.dataset.tile===key);
        if (!img) {
          img=el('img'); img.alt=''; img.draggable=false; img.dataset.tile=key;
          img.style.cssText='position:absolute;width:256px;height:256px;max-width:none;margin:0';
          img.src='https://tile.openstreetmap.org/'+key+'.png'; tiles.append(img);
        }
        img.style.left=(256*x-left)+'px'; img.style.top=(256*y-top)+'px';
      }
    }
    for (const img of [...tiles.children]) if(!keys.has(img.dataset.tile))img.remove();
    pins.replaceChildren();
    for(const [n,lat,lon] of spots) {
      if (!matches(n)) continue;
      const [x,y]=project(lat,lon,zoom);
      if(x-left<0||x-left>w||y-top<0||y-top>h) continue;
      const b=el('button');
      b.type='button'; b.setAttribute('aria-label',n); b.title=n+' · '+statuses[status(n)][0]; b.tabIndex=-1;
      const selected = active===n;
      b.style.cssText='position:absolute;pointer-events:auto;cursor:pointer;transform:translate(-50%,-50%);padding:0;border:2px solid white;border-radius:50%;box-shadow:0 1px 4px #172333;'+
        'background:'+statuses[status(n)][1]+';'+(selected?'z-index:2;width:20px;height:20px':'width:15px;height:15px');
      b.style.left=(x-left)+'px'; b.style.top=(y-top)+'px';
      b.addEventListener('click',()=>choose(n,false)); pins.append(b);
    }
  }
  function pan(dx,dy) {
    overview = false;
    const [x,y]=project(...center,zoom);
    const [lat,lon]=unproject(x+dx,y+dy,zoom);
    center=[Math.max(37.60,Math.min(37.93,lat)),Math.max(-122.70,Math.min(-122.20,lon))];
    draw();
  }
  view.addEventListener('keydown',e=>{
    if(e.target!==view) return;
    const offsets={ArrowLeft:[-75,0],ArrowRight:[75,0],ArrowUp:[0,-75],ArrowDown:[0,75]};
    if(offsets[e.key]) {e.preventDefault();pan(...offsets[e.key]);}
  });
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button,a'))return;
    drag=[e.clientX,e.clientY];
    view.setPointerCapture(e.pointerId);
    view.style.cursor='grabbing';
  });
  view.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY;
    drag=[e.clientX,e.clientY];
    if(dx||dy)pan(dx,dy);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,()=>{drag=null;view.style.cursor='grab';});
  if(window.ResizeObserver)new ResizeObserver(draw).observe(view);
  else window.addEventListener('resize',draw);
  applyFilter();
})();
