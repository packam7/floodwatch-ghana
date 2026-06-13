// FloodWatch Ghana — seed report data
const REPORTS = [
  {
    id: 1, type: 'flooded', location: 'Lapaz, Accra',
    desc: 'Chest-deep water on main road. Multiple vehicles submerged. Residents evacuating.',
    severity: 'high', time: '12 mins ago', upvotes: 14, lat: 5.6037, lng: -0.2500
  },
  {
    id: 2, type: 'traffic', location: 'Kwame Nkrumah Circle, Accra',
    desc: 'Severe gridlock due to flooded underpass. 3+ hour delay expected. Use Graphic Road or Farrar Ave.',
    severity: 'high', time: '18 mins ago', upvotes: 22, lat: 5.5502, lng: -0.2174
  },
  {
    id: 3, type: 'risk', location: 'Kumasi Atonsu',
    desc: 'Drainage channels overwhelmed after heavy overnight rain. Likely to flood within hours.',
    severity: 'medium', time: '35 mins ago', upvotes: 8, lat: 6.6606, lng: -1.6150
  },
  {
    id: 4, type: 'flooded', location: 'Odaw River area, Accra',
    desc: 'River burst banks. Kaneshie and Abossey Okai streets impassable. Avoid completely.',
    severity: 'high', time: '42 mins ago', upvotes: 31, lat: 5.5600, lng: -0.2300
  },
  {
    id: 5, type: 'traffic', location: 'N1 Highway, Achimota',
    desc: 'Bumper-to-bumper from Achimota overpass to Abeka junction. 45-min delay.',
    severity: 'medium', time: '55 mins ago', upvotes: 11, lat: 5.6160, lng: -0.2337
  },
  {
    id: 6, type: 'risk', location: 'Tema Motorway, Teshie stretch',
    desc: 'Standing water on road surface after rain. Hydroplaning risk. Reduce speed.',
    severity: 'medium', time: '1 hr ago', upvotes: 6, lat: 5.5899, lng: -0.1654
  },
  {
    id: 7, type: 'flooded', location: 'Takoradi Market Circle',
    desc: 'Market area flooded. Stalls affected, main road blocked. Divert via Circular Road.',
    severity: 'high', time: '1.5 hrs ago', upvotes: 17, lat: 4.8897, lng: -1.7554
  },
  {
    id: 8, type: 'risk', location: 'Tamale Kaladan area',
    desc: 'Low-lying area at risk after heavy rainfall recorded at Tamale Airport overnight.',
    severity: 'low', time: '2 hrs ago', upvotes: 3, lat: 9.4008, lng: -0.8423
  },
  {
    id: 9, type: 'traffic', location: 'Spintex Road, Accra',
    desc: 'Slow-moving traffic past Baatsona junction. Road partially waterlogged. 30-min delay.',
    severity: 'low', time: '2 hrs ago', upvotes: 9, lat: 5.6278, lng: -0.1403
  },
  {
    id: 10, type: 'flooded', location: 'Nima, Accra',
    desc: 'Flash flood in Nima. Several homes inundated. Nima Highway partially blocked.',
    severity: 'high', time: '2.5 hrs ago', upvotes: 26, lat: 5.5804, lng: -0.2185
  },
  {
    id: 11, type: 'risk', location: 'Weija-Gbawe, Accra',
    desc: 'Dam spillage risk following heavy rains. Residents in low zones urged to be alert.',
    severity: 'high', time: '3 hrs ago', upvotes: 41, lat: 5.5689, lng: -0.3500
  },
  {
    id: 12, type: 'traffic', location: 'Liberation Road, Airport area',
    desc: 'Heavy traffic near Airport roundabout. Drainage work causing lane closures.',
    severity: 'medium', time: '3 hrs ago', upvotes: 7, lat: 5.6052, lng: -0.1717
  },
  {
    id: 13, type: 'flooded', location: 'Madina, La-Nkwantanang',
    desc: 'Gutter overflow flooding residential streets. Some homes reporting water ingress.',
    severity: 'medium', time: '4 hrs ago', upvotes: 13, lat: 5.6804, lng: -0.1678
  },
  {
    id: 14, type: 'risk', location: 'Sunyani, Brong-Ahafo',
    desc: 'Prolonged rainfall saturating soil. Low-lying farms and roads at risk.',
    severity: 'low', time: '5 hrs ago', upvotes: 2, lat: 7.3349, lng: -2.3288
  },
  {
    id: 15, type: 'traffic', location: 'Cape Coast Bypass',
    desc: 'Single lane passable after road collapse. Police managing traffic. Expect delays.',
    severity: 'high', time: '6 hrs ago', upvotes: 19, lat: 5.1053, lng: -1.2466
  },
];

// City coordinate lookup for new reports
const CITY_COORDS = {
  'accra':       { lat: 5.6037, lng: -0.1870 },
  'kumasi':      { lat: 6.6884, lng: -1.6244 },
  'tamale':      { lat: 9.4008, lng: -0.8423 },
  'takoradi':    { lat: 4.8897, lng: -1.7554 },
  'tema':        { lat: 5.6698, lng: -0.0166 },
  'sunyani':     { lat: 7.3349, lng: -2.3288 },
  'ho':          { lat: 6.6011, lng: 0.4712  },
  'koforidua':   { lat: 6.0936, lng: -0.2587 },
  'cape coast':  { lat: 5.1053, lng: -1.2466 },
  'obuasi':      { lat: 6.2033, lng: -1.6665 },
  'bolgatanga':  { lat: 10.7869, lng: -0.8514 },
  'wa':          { lat: 10.0601, lng: -2.5099 },
  'nima':        { lat: 5.5804, lng: -0.2185 },
  'lapaz':       { lat: 5.6037, lng: -0.2500 },
  'madina':      { lat: 5.6804, lng: -0.1678 },
  'spintex':     { lat: 5.6278, lng: -0.1403 },
  'circle':      { lat: 5.5502, lng: -0.2174 },
  'achimota':    { lat: 5.6160, lng: -0.2337 },
  'weija':       { lat: 5.5689, lng: -0.3500 },
  'kasoa':       { lat: 5.5341, lng: -0.4268 },
  'odaw':        { lat: 5.5600, lng: -0.2300 },
};

const TYPE_LABELS = {
  flooded: 'FLOODED',
  risk:    'FLOOD RISK',
  traffic: 'TRAFFIC JAM',
};

const TYPE_COLORS = {
  flooded: { fill: '#378ADD', dark: '#185FA5', bg: '#E6F1FB', textColor: '#0C447C' },
  risk:    { fill: '#EF9F27', dark: '#BA7517', bg: '#FAEEDA', textColor: '#633806' },
  traffic: { fill: '#E24B4A', dark: '#A32D2D', bg: '#FCEBEB', textColor: '#791F1F' },
};

const RADIUS_BY_SEVERITY = { high: 20, medium: 14, low: 9 };

let nextId = REPORTS.length + 1;
let upvotedIds = new Set();
