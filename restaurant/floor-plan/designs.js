// The event designs. Same metres and same shell as data.js, only the loose furniture changes.
// tables: [x,z,w,d,top,[n,s,e,w] chairs,chair,rot,dressing,[n,s,e,w] places on a built-in bench,height]   items: [kind,x,z,rot,options], front faces +z at rot 0
{
const P = PLACE, A = P.asis, FN = 17.96;

// Everything that can be placed besides tables and chairs. n: [one, many] when it has to be brought in.
P.kinds = {
  high: { w: .6, d: .6, round: 1, c: '#fffdf8', n: ['high table with a cloth', 'high tables with cloths'] },
  fridge: { w: 1.1, d: .75, c: '#9fd0de', n: ['open display fridge', 'open display fridges'] },
  cooler: { w: .9, d: 1.8, c: '#a9cf8f', n: ['chilled vegetable island', 'chilled vegetable islands'] },
  sauce: { w: 2.6, d: .6, c: '#e3b778', n: ['sauce bar', 'sauce bars'] },
  buffet: { w: 3.2, d: .85, c: '#e9c79a', n: ['two-sided buffet table', 'two-sided buffet tables'] },
  chafers: { w: 2.5, d: .4, on: 1, c: '#d8dadd', n: ['row of buffet warmers', 'rows of buffet warmers'] },
  dessert: { w: 1.2, d: .4, on: 1, c: '#f3cfd0' },
  drinks: { w: 1.6, d: .6, c: '#b9d6e2', n: ['drinks table with ice tubs', 'drinks tables with ice tubs'] },
  dj: { w: 2.2, d: .6, c: '#5c2a87', n: ['DJ table with two speakers', 'DJ tables with two speakers each'] },
  speaker: { w: .36, d: .36, on: 1, c: '#2b2b2e', n: ['speaker for the stage', 'speakers for the stage'] },
  mic: { w: .3, d: .3, on: 1, c: '#2b2b2e', n: ['microphone and stand', 'microphones and stands'] },
  dance: { w: 3.4, d: 2.8, flat: 1, c: '#d9d3ea', n: ['dance floor, 3.4 × 2.8 m', 'dance floors, 3.4 × 2.8 m'] },
  runner: { w: 1.3, d: 8.2, flat: 1, c: '#fffaf0', n: ['aisle runner', 'aisle runners'] },
  arch: { w: 2.2, d: .4, on: 1, c: '#e3a9ae', n: ['flower arch', 'flower arches'] },
  photo: { w: 2.2, d: .5, c: '#c9a4df', n: ['photo backdrop', 'photo backdrops'] },
  cake: { w: .85, d: .85, round: 1, c: '#f3cfd0', n: ['cake table', 'cake tables'] },
  gifts: { w: 1.6, d: .6, c: '#f3cfd0', n: ['gift and guest book table', 'gift and guest book tables'] },
  easel: { w: .7, d: .5, c: '#d3a874', n: ['seating chart on an easel', 'seating charts on easels'] },
  sofa: { w: 1.7, d: .85, seats: 2, c: '#7fa9b5', n: ['two-seat sofa', 'two-seat sofas'] },
  coffee: { w: .9, d: .5, c: '#d3a874', n: ['coffee table', 'coffee tables'] },
  plant: { w: .4, d: .4, round: 1, c: '#7fae6c', n: ['tall plant', 'tall plants'] },
  drape: { w: 3.0, d: .2, on: 1, c: '#fffaf0', n: ['curtain behind the arch', 'curtains behind the arch'] },
  pedestal: { w: .3, d: .3, c: '#e3a9ae', n: ['flower stand', 'flower stands'] },
  football: { w: 1.4, d: .75, c: '#a9cf8f', n: ['table football', 'table football tables'] },
  arcade: { w: .7, d: .7, c: '#e8917d', n: ['arcade machine', 'arcade machines'] },
  trays: { w: .6, d: .5, c: '#c9ccd0', n: ['tray return rack', 'tray return racks'] },
  signing: { w: .9, d: .5, on: 1, c: '#fffdf8', n: ['small signing table', 'small signing tables'] },
  tray: { w: .45, d: .32, on: 1, c: '#e3b778' },
};

// ---------- pieces that several designs share ----------
const small = z => [4.3, z, .65, .65, 'marble', [0, 0, 1, 0], 'k', 0, 'drinks', [0, 0, 0, 2]];           // beside the red bench
const redBench = [small(20.5), small(21.75), small(23.0)];
const benchRow = (kind, w, st = 'k') => [10.0, 11.7, 13.4, 15.1].map(x => [x, 1.14, w, w === 1.4 ? .8 : .75, 'marble', [0, 2, 0, 0], st, 0, kind, [2, 0, 0, 0]]);
const music = t => [['dance', 9.35, 20.35], ['dj', 10.7, 18.45, 0, { t }]];
const longCabinet = [5.83, 27.42, 227.7], shortCabinet = [7.48, 25.87, 218.7];
const fnBulbs = [[3.3, 18.6, 11.6, 21.0], [3.3, 21.6, 11.6, 18.5], [-1.6, 24.6, 6.4, 26.6], [-1.6, 28.4, 7.6, 24.6]];
const lounge = [['sofa', 0, 29.3, 180], ['coffee', 0, 28.2], ['sofa', -.95, 27.2, 90, { w: 1.7 }], ['coffee', .15, 27.2, 90, { w: .8 }]];
const people = 'All sizes here are estimates. Measure on site and confirm how many people each room may hold before you send invitations.';

PLACE.designs = [
  {
    id: 'staff-party', tab: 'Party, function room', name: 'Staff party in the function room', c: '#5c2a87', scope: FN, light: 0xffc79a,
    intro: 'One room for the team. The rest of the restaurant stays set for guests as it is now.',
    view: [[4.6, 23.6], [13, 13, 37]],
    tables: [...A.tables.filter(t => t[1] < FN), ...redBench,
      [-.15, 27.05, .85, 4.0, 'marble', [1, 1, 7, 7], 'k', 0, 'banquet'], [2.3, 26.45, .85, 3.0, 'marble', [1, 0, 5, 5], 'k', 0, 'banquet']],
    rounds: A.rounds, seats: A.seats.filter(s => s[1] < FN), loose: A.loose.filter(l => l.z < FN),
    items: [['drinks', 7.0, 18.47, 0, { m: 'plum', w: 1.3 }], ...music("Marko's"), ['photo', 7.93, 23.6, 270, { w: 2.0 }], ['chafers', ...longCabinet], ['dessert', ...shortCabinet]],
    strings: fnBulbs,
    zones: [
      { n: 'Welcome drinks', at: [5.7, 19.9], look: 45, lab: [6.9, 18.6], t: 'A table against the wall, just inside the doorway.' },
      { n: 'Dance floor and awards', at: [6.6, 21.2], look: 65, lab: [9.4, 20.4], t: 'Open floor in front of the projector screen. The DJ stands against the glass, which leaves the shrine corner clear.' },
      { n: 'Red bench', at: [6.2, 20.2], look: 235, lab: [4.2, 21.75], t: 'The built-in bench stays, with three small tables for people who want to talk.' },
      { n: 'Photo corner', at: [5.6, 23.7], look: 92, lab: [7.7, 23.6], t: 'A backdrop over the purple curtain, near the door so people pass it.' },
      { n: 'Buffet', at: [4.7, 26.1], look: 140, lab: [6.2, 27.0], t: 'Hot food on the long cabinet and dessert on the short one. No extra tables needed.' },
      { n: 'Dinner tables', at: [3.9, 25.0], look: 245, lab: [1.1, 26.6], t: 'Two long tables side by side, so everyone eats in the same room.' },
    ],
    check: ['The doorway is narrow, about 0.85 m. Keep the welcome table and any queue off to the side of it, and measure it before you hire furniture.', 'Keep loud music on this side of the glass and warn the dining room, since both run at once.', people],
  },
  {
    id: 'whole-place-party', tab: 'Party, whole place', name: 'Staff party across the whole place', c: '#17607a', light: 0xffc79a,
    intro: 'Close to the public for one night. Drinks at the front, dinner in the middle, music and games at the back.',
    tables: [...benchRow('banquet', 1.5), ...[8.85, 11.0].map(z => [11.1, z, 4.8, .8, 'marble', [8, 8, 0, 0], 'w', 0, 'banquet']), [10.25, 13.5, 5.4, .8, 'marble', [9, 9, 0, 0], 'w', 0, 'banquet'], [6.75, 8.3, 1.4, .8, 'marble', [2, 2, 0, 0], 'w', 0, 'banquet'], ...[8.15, 9.85].map(z => [15.6, z, .8, 1.4, 'cream', [0, 0, 2, 2], 'k', 0, 'banquet']), ...redBench],
    rounds: [], seats: [], loose: [],
    items: [['photo', 12.6, 5.52, 180, { w: 2.6 }], ['high', 10.9, 4.1], ['high', 14.6, 4.0], ['high', 14.4, 5.3], ['buffet', 7.3, 3.0, 90], ['drinks', 14.0, 13.75, 0, { w: 1.3 }],
      ['mic', 11.95, 16.35, 180, { y: .38 }], ['speaker', 10.45, 16.4, 180, { y: .38 }], ['speaker', 13.45, 16.4, 180, { y: .38 }],
      ...music('Team night'), ...lounge, ['football', 3.1, 26.4, 90], ['arcade', .8, 24.55, 0, { t: 'Play' }], ['arcade', 1.7, 24.55, 0, { t: 'Race' }], ['dessert', 5.83, 27.42, 227.7, { w: 2.4 }]],
    strings: [[9.4, 1.6, 16.2, 5.4], [9.4, 5.4, 16.2, 1.6], [6.4, 7.6, 16.5, 10.6], [6.4, 11.0, 16.5, 8.0], [9.7, 13.2, 15.2, 15.6], [9.7, 15.6, 16.0, 13.4], ...fnBulbs],
    zones: [
      { n: 'Arrival drinks', at: [17.6, 1.7], look: 170, lab: [18.1, 2.95], t: 'The coffee bar pours the first drink, right inside the front door.' },
      { n: 'Photo wall', at: [12.5, 2.9], look: 180, lab: [12.6, 5.3], t: 'A backdrop on the picture wall with high tables on both sides.' },
      { n: 'Blue bench tables', at: [15.9, 3.0], look: 285, lab: [12.6, 1.0], t: 'Four tables along the built-in bench.' },
      { n: 'Buffet', at: [8.4, 5.1], look: 330, lab: [7.3, 3.0], t: 'Guests serve themselves from both sides. Staff refill it from the service corridor, behind the queue.' },
      { n: 'Long tables', at: [14.0, 8.3], look: 242, lab: [10.9, 11.0], t: 'Three tables across the main room, two small ones at the street windows and one by the purple curtain.' },
      { n: 'Stage', at: [11.9, 15.0], look: 180, lab: [11.95, 16.9], t: 'Speeches, awards and karaoke. A second drinks table stands by the column.' },
      { n: 'Dance floor', at: [6.6, 21.2], look: 65, lab: [9.4, 20.4], t: 'The music stays in the function room, away from the dinner tables.' },
      { n: 'Games and sofas', at: [4.3, 24.9], look: 243, lab: [1.0, 26.3], t: 'Table football, two arcade machines and a quiet corner in the bay window.' },
    ],
    check: ['Keep the front door, the glass lobby doors and the function room doorway clear all night.', 'Put one person in charge of the front door, since the coffee bar is also the entrance.', people],
  },
  {
    id: 'hotpot', tab: 'Self-serve hotpot', name: 'Self-serve hotpot', c: '#a82a1c', light: 0xffb089,
    intro: 'Guests order a broth, fill a tray at the fridges and cook at the table. The dashed line shows the way round.',
    tables: [...benchRow('hotpot', 1.4), ...[11.2, 14.1].map(x => [x, 4.15, 2.4, .8, 'marble', [4, 4, 0, 0], 'k', 0, 'hotpot']),
      ...[[8.9, 9.35], [10.9, 9.35], [12.9, 9.35], [9.4, 11.5], [11.4, 11.5], [7.6, 13.8], [9.6, 13.8], [11.6, 13.8]].map(([x, z]) => [x, z, 1.4, .8, 'marble', [2, 2, 0, 0], 'w', 0, 'hotpot']),
      ...[8.4, 10.05].map(z => [15.6, z, .8, 1.4, 'cream', [0, 0, 2, 2], 'w', 0, 'hotpot']), [14.75, 14.85, 1.4, .8, 'cream', [2, 2, 0, 0], 'k', 0, 'hotpot'],
      ...[20.7, 22.6].map(z => [4.3, z, .8, 1.4, 'marble', [0, 0, 2, 0], 'k', 0, 'hotpot', [0, 0, 0, 2]]), ...[6.9, 10.2].map(x => [x, 20.05, .8, 2.4, 'marble', [0, 0, 4, 4], 'w', 0, 'hotpot']),
      [-.15, 27.05, .85, 4.2, 'marble', [0, 0, 7, 7], 'k', 0, 'hotpot'], [2.3, 26.45, .85, 3.0, 'marble', [0, 0, 5, 5], 'k', 0, 'hotpot']],
    rounds: [], seats: [], loose: [],
    items: [['tray', 19.05, 4.5, 90], ['fridge', 5.95, .46, 0, { t: 'Meat', s: 0 }], ['fridge', 7.1, .46, 0, { t: 'Seafood', s: 2 }], ['fridge', 8.25, .46, 0, { t: 'Meatballs', s: 4 }], ['fridge', 5.65, 3.05, 90, { w: 1.25, t: 'Vegetables', s: 1 }], ['fridge', 5.65, 4.35, 90, { w: 1.25, t: 'Noodles and tofu', s: 5 }],
      ['cooler', 7.5, 3.45], ['sauce', 12.6, 7.14], ['sauce', 5.3, 24.55, 0, { w: 1.5, t: 'Sauces' }], ['fridge', 6.32, 7.66, 90, { w: 1.1, t: 'Cold drinks', s: 3 }], ['fridge', 6.32, 8.82, 90, { w: 1.1, t: 'Ice cream', s: 6 }], ['trays', 7.55, 11.2, 180],
      ['plant', 10.5, 16.4, 0, { y: .38, on: 1 }], ['plant', 11.95, 16.9, 0, { y: .38, on: 1 }], ['plant', 13.4, 16.4, 0, { y: .38, on: 1 }]],
    lanterns: [[10.4, 2.65], [12.6, 2.65], [14.8, 2.65], [7.3, 1.7, 2.2], [14.4, 8.2], [14.3, 10.8], [7.4, 10.1], [9.9, 8.6], [11.9, 10.5], [10.6, 14.6, 2.3], [12.8, 13.6, 2.3], [10.7, 16.9, 2.3, .26], [11.95, 16.5, 2.4, .26], [13.2, 16.9, 2.3, .26], [6.9, 19.4], [10.2, 20.6], [8.5, 21.2], [1.05, 25.6], [1.05, 28.0], [4.6, 25.8]],
    flow: [[19.2, 1.2], [18.1, 1.95], [16.2, 2.62], [9.6, 2.62], [9.25, 3.0], [8.65, 2.9], [8.4, 1.75], [6.6, 1.75], [6.5, 4.85], [8.5, 5.1], [9.5, 5.9], [9.9, 8.05], [13.2, 8.05]],
    zones: [
      { n: 'Broth and trays', at: [17.7, 1.8], look: 165, lab: [18.1, 2.95], t: 'Guests choose a broth at the coffee bar and pick up a tray.' },
      { n: 'Fridge market', at: [8.45, 5.2], look: 325, lab: [7.0, 2.2], t: 'Five fridges and a vegetable island in the service area. Staff restock from the corridor behind.' },
      { n: 'Front tables', at: [15.9, 2.6], look: 262, lab: [14.4, 2.6], t: 'Four tables on the blue bench and two for groups of eight.' },
      { n: 'Sauce bar', at: [14.2, 9.0], look: 319, lab: [12.6, 7.1], t: 'On the back of the picture wall, a few steps from most tables. A smaller one serves the function room.' },
      { n: 'Main tables', at: [14.1, 8.1], look: 240, lab: [10.4, 11.5], t: 'Tables for four, one pot each. The stage stays empty: hot broth and a step do not mix.' },
      { n: 'Drinks and ice cream', at: [7.8, 10.35], look: 322, lab: [6.3, 8.25], t: 'Two more fridges along the purple curtain. The tray return stands by the kitchen opening.' },
      { n: 'Group room', at: [8.55, 18.9], look: 205, lab: [5.6, 22.2], t: 'Longer tables for parties. Close the glass doors when the room is not needed.' },
    ],
    check: ['Power first. {pots} cookers at about 2 kW each is about {kw} kW with everything on, so an electrician must check the supply and add floor or table outlets.', 'Steam needs extraction over the tables. Ask what the ceiling ducts seen in the photos can carry.', 'No cables across walkways, and no pots beside the doorway.', 'Raw meat and seafood need their own fridges and tongs. Check the food safety rules with your council.', people],
  },
  {
    id: 'wedding', tab: 'Wedding', name: 'Wedding', c: '#9a4258', light: 0xffd2b8,
    intro: 'Vows on the stage, dinner in the same room, dancing in the function room. Guests have drinks at the front while the main room is changed over.',
    shared: {
      tables: [[11.45, 1.14, 1.5, .75, 'marble', [0, 2, 0, 0], 'k', 0, 'drinks', [2, 0, 0, 0]], [15.1, 1.14, 1.5, .75, 'marble', [0, 2, 0, 0], 'k', 0, 'drinks', [2, 0, 0, 0]], ...redBench],
      items: [['high', 10.9, 3.9], ['high', 13.0, 3.55], ['high', 14.7, 4.3], ['gifts', 12.5, 5.45, 180], ['easel', 14.72, 6.0, 180], ['drape', 11.95, 17.76, 180, { y: .38, w: 3.3 }], ['arch', 11.4, 17.5, 180, { y: .38 }], ['pedestal', 10.42, 16.25, 0, { y: .38, on: 1 }], ['pedestal', 13.48, 16.25, 0, { y: .38, on: 1 }],
        ...music('Just married'), ['photo', 7.93, 23.6, 270, { w: 2.0, theme: 'wed' }], ...lounge, ['dessert', 5.83, 27.42, 227.7, { w: 2.4 }], ['sofa', 2.6, 28.0, 180]],
      strings: [[9.4, 1.6, 16.2, 5.4], [9.4, 5.4, 16.2, 1.6], ...fnBulbs],
      front: [
        { n: 'Welcome drinks', at: [17.6, 1.7], look: 170, lab: [18.1, 2.95], t: 'Served at the coffee bar, then carried to the high tables in the front room.' },
        { n: 'Gifts and guest book', at: [12.6, 2.7], look: 180, lab: [12.5, 5.3], t: 'Against the picture wall, with the seating chart where guests turn into the main room.' },
      ],
      back: [
        { n: 'First dance', at: [6.6, 21.2], look: 65, lab: [9.4, 20.4], t: 'Dance floor and DJ in the function room, ready from the start of the day.' },
        { n: 'Photo corner', at: [5.6, 23.7], look: 92, lab: [7.7, 23.6], t: 'A flower backdrop over the purple curtain.' },
        { n: 'Dessert and sofas', at: [3.9, 25.0], look: 215, lab: [1.6, 27.6], t: 'Dessert on the long cabinet, with sofas in the bay window for older guests and children.' },
      ],
    },
    phases: [
      {
        name: 'Ceremony', tables: [], items: [['runner', 11.4, 11.3], ['signing', 13.0, 16.95, 180, { y: .38 }], ...[8.7, 11.4, 14.1].flatMap(z => [['pedestal', 10.52, z - .45, 0, { w: .22, d: .22, h: .7, r: .13 }], ['pedestal', 12.28, z - .45, 0, { w: .22, d: .22, h: .7, r: .13 }]])],
        seats: [8.7, 9.6, 10.5, 11.4, 12.3, 13.25, 14.15].flatMap((z, i) => [...[10.15, 9.6, 9.05, 8.5, 7.95].slice(0, [5, 5, 5, 3, 3, 4, 3][i]), ...[12.65, 13.2, 13.75, 14.3, 14.85].slice(0, [5, 5, 5, 5, 1, 4, 3][i])].map(x => [x, z, 180, 'w'])),      // fewer places where the menu pillar and the column stand
        strings: [[6.4, 7.4, 13.0, 11.3], [16.4, 7.4, 9.9, 11.3], [9.7, 13.2, 10.5, 17.6], [15.4, 13.4, 13.4, 17.6]],
        zones: [
          { n: 'Aisle', at: [11.4, 7.6], look: 180, lab: [11.4, 10.0], t: 'It starts just round the corner of the picture wall, so the walk begins out of sight of the guests.' },
          { n: 'Vows', at: [11.4, 14.95], look: 180, lab: [11.6, 16.9], t: 'The couple stand on the stage under the flower arch, 38 cm above the room, so the back row can see. A curtain behind them covers the glass and the picture window.' },
        ],
      },
      {
        name: 'Dinner', seats: [], tables: [...[9.5, 12.05].map(x => [x, 10.7, .85, 5.4, 'marble', [0, 0, 9, 9], 'w', 0, 'wedding']), [15.3, 9.0, .85, 3.0, 'marble', [1, 1, 5, 5], 'w', 0, 'wedding'], [6.8, 8.45, .85, 2.4, 'marble', [0, 0, 4, 4], 'w', 0, 'wedding'], [11.4, 16.65, 1.6, .7, 'marble', [0, 2, 0, 0], 'w', 0, 'wedding', [0, 0, 0, 0], .38]],
        items: [['cake', 14.0, 14.5]],
        strings: [[6.4, 7.4, 16.5, 11.0], [6.4, 11.2, 16.5, 7.6], [9.7, 13.2, 15.2, 15.6], [9.7, 15.6, 16.0, 13.4]],
        zones: [
          { n: 'Long tables', at: [13.6, 7.6], look: 222, lab: [10.7, 10.6], t: 'Two long tables running towards the couple, one along the street windows and a small one by the purple curtain. The open floor before the stage is for speeches.' },
          { n: 'Couple’s table', at: [11.4, 14.7], look: 180, lab: [11.4, 16.7], t: 'On the stage, facing everyone, with the arch still behind them.' },
          { n: 'Cake', at: [11.9, 15.3], look: 69, lab: [14.0, 14.5], t: 'Beside the column, in view of every table.' },
        ],
      },
    ],
    check: ['Decide where the dinner tables wait during the ceremony. There is no spare room for them on this floor plan.', 'The lobby’s glass doors open beside the bar, in the same room as the vows. Ask the hotel to keep them quiet.', people],
  },
];

// Flatten the wedding's shared pieces into each phase, and give every design the same shape
for (const d of P.designs) {
  const s = d.shared || {};
  d.layouts = (d.phases || [d]).map(p => ({
    scope: d.scope, light: d.light, phase: p.name, tables: [...(s.tables || []), ...p.tables], rounds: p.rounds || [], seats: p.seats, loose: p.loose || [], items: [...(s.items || []), ...p.items],
    strings: [...(s.strings || []), ...(p.strings || [])], lanterns: p.lanterns, flow: p.flow, zones: [...(s.front || []), ...p.zones, ...(s.back || [])],
  }));
}
}
