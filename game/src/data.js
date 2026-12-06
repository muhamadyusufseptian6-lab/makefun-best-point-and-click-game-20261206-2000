// MARROWLIGHT v3 — world data.
// Everything the player can see, take, read or talk to, as plain tables. No
// logic lives here: puzzles.js reads these tables and decides what happens, so
// a line of dialogue or a hotspot's place can change without touching a rule.
// Geometry is in canvas pixels (1280 x 720). Every hotspot has a stand point:
// where Wren walks to before she uses it — walking and using answer at once.

// ---------------------------------------------------------------- items
// Thirteen keepsakes in all. The strip starts with the watch and the candle;
// the other eleven are found by playing. `icon` names the shape paint.js draws.
export const ITEMS = {
  watch: {
    name: 'Brass pocket watch',
    icon: 'watch',
    blurb: "Bram's watch. It stopped at 4:47 — the hour the gale took the lens.",
  },
  candle: {
    name: 'Stub candle',
    icon: 'candle',
    blurb: 'A stub of candle. It smells of beeswax and Bram’s pipe.',
  },
  fish: {
    name: 'Dried fish',
    icon: 'fish',
    blurb: 'Salt-dried, stiff as a ruler. Mischief has been staring at it all week.',
  },
  key: {
    name: 'Brass key',
    icon: 'key',
    blurb: 'Warm from the cat. It fits the lighthouse door, if the rust agrees.',
  },
  oil: {
    name: 'Oil can',
    icon: 'oil',
    blurb: 'Heavy, sloshing, smelling of whale oil. Enough for one good lighting.',
  },
  resin: {
    name: 'Pine resin',
    icon: 'resin',
    blurb: 'A golden lump, sticky as treacle. It mends glass, or so Bram claims.',
  },
  rag: {
    name: 'Rag',
    icon: 'rag',
    blurb: 'Washed up in the tide pool, still good. Salt-stiff, but clean enough.',
  },
  crank: {
    name: 'Crank handle',
    icon: 'crank',
    blurb: 'Bram’s crank, oiled and ready. It turns the clockwork that turns the lens.',
  },
  matches: {
    name: 'Matches',
    icon: 'matches',
    blurb: 'Six matches, dry as bone. Bram counts them every morning. Now five.',
  },
  needle: {
    name: 'Sail needle',
    icon: 'needle',
    blurb: 'A sail needle, thick as a nail, from Bram’s workbench. It mends canvas — and flags.',
  },
  flag: {
    name: 'Storm flag',
    icon: 'flag',
    blurb: 'The town’s storm flag, torn across the middle. Red as the scarf Wren wears.',
  },
  lantern: {
    name: 'Harbour lantern',
    icon: 'lantern',
    blurb: 'A harbour lantern, brass and glass, from the quay shed. It burns on the quay post, where the Gullwing can see it.',
  },
  rope: {
    name: 'Mooring rope',
    icon: 'rope',
    blurb: 'A coil of mooring rope, salt-stiff and strong. The quay post is waiting for it.',
  },
};

// ---------------------------------------------------------------- dialogue
// Bram remembers what you did: the line he gives depends on the flags in
// state.js. Wren's thought-lines narrate the lamp room, where nobody talks.
export const BRAM_LINES = {
  first: [
    'The lamp’s been dark since the gale, Wren.',
    'Light her before the Gullwing rounds the point, and Mara comes home.',
  ],
  afterCat: [
    'Mischief gave up her key? She never gives up anything.',
    'You might make a keeper yet.',
  ],
  afterBoathouse: [
    'You got the boathouse door open? Those hinges haven’t moved since my father’s day.',
    'The storm flag’s in there, torn. Mara’s ship looks for that flag before the light.',
  ],
  afterFlag: [
    'The flag’s flying again. Red as your scarf, Wren — Mara will see it before she sees the light.',
    'Now finish it. The lamp, the lens, the crank — then home.',
  ],
  afterQuay: [
    'The quay lamp burns again — Mara will see the harbour lit before she sees the light.',
    'And the rope is tied, so the Gullwing has somewhere to come home to. Now finish it. The lamp, the lens, the crank.',
  ],
  afterLens: [
    'The lens, mended. I cracked that same lens in ’89 and wept into the resin.',
    'You’re faster than I was. The crank’s on the hook — wind her slow.',
  ],
  afterLamp: [
    'There she goes. Mara’s coming home, Wren.',
    'You lit the Marrowlight.',
  ],
  idle: [
    'The Gullwing rounds the point at dusk. Thirty moves of light, give or take.',
    'Mind the gulls on the cliff. They steal anything that smells of fish.',
  ],
};

export const WREN_THOUGHTS = {
  lampRoomFirst:
    'The great lens, cracked like a dropped plate. The lamp below, dry as a bone.',
  lensMended:
    'The lens is clear as creek water. One turn of the crank, and she’ll sing.',
  lampFilled: 'Oil in the lamp. She only needs the crank — and a match.',
  clockWound:
    'The clockwork ticks, slow as a heartbeat. Now the match. Now the light.',
  boathouseFirst:
    'The boathouse smells of tar and old rope. The storm flag lies torn in its chest — and a sail needle waits on the bench.',
  boathouseNeedle:
    'The needle is in hand. The flag still lies torn in its chest, waiting to be mended.',
  boathouseFlagMended:
    'The flag is mended, red and whole. It belongs on the cliff flagpole, where the Gullwing can see it.',
  quayFirst:
    'The quay, grey planks and salt air. The harbour lantern waits in the shed, the bell hangs silent — and out past the point, the Gullwing, coming on.',
  quayLanternLit:
    'The harbour lantern burns, gold over the grey water. The bell is ready to ring, and the mooring post waits for its rope.',
  quayReady:
    'The lantern burns, the rope is tied. The quay is ready — all it needs now is the light.',
};

// ---------------------------------------------------------------- rooms
// Each room: its floor line, its painted focal point (paint.js), and its
// hotspots. `verb` is what the cursor chip says: look, talk, take, use, go.
// `take` names the item a hotspot hands over (once). `use` is read by
// puzzles.js. `go` walks Wren to another room. `locked` needs the key.
export const ROOMS = {
  cottage: {
    name: 'Keeper’s Cottage',
    floorY: 600,
    focal: 'The fire in the grate, and Bram in his chair beside it.',
    hotspots: [
      {
        id: 'cupboard', x: 56, y: 300, w: 132, h: 260, stand: 150,
        label: 'Cupboard', verb: 'take',
        examine: 'Bram’s cupboard. Salt pork, ship’s biscuits — and one dried fish, hung high.',
        take: 'fish', takeLine: 'You take the dried fish. Somewhere behind you, a cat sits up.',
        takenLine: 'The cupboard holds salt pork and ship’s biscuits. Nothing else worth taking.',
      },
      {
        id: 'desk', x: 228, y: 380, w: 190, h: 180, stand: 330,
        label: 'Desk drawer', verb: 'take',
        examine: 'The logbook lies open: “Nov 30 — lens cracked in the gale. Gullwing due at dusk.”',
        take: 'matches', takeLine: 'You take the matches from the drawer. Six, dry as bone.',
        takenLine: 'The drawer holds the logbook, a pencil stub, and nothing else.',
      },
      {
        id: 'fireplace', x: 462, y: 330, w: 170, h: 230, stand: 550,
        label: 'Fireplace', verb: 'use',
        examine: 'The fire pops and settles. It has burned in this grate for forty winters.',
      },
      {
        id: 'cat', x: 676, y: 500, w: 130, h: 100, stand: 680,
        label: 'Mischief the cat', verb: 'use',
        examine: 'Mischief, black as the inside of the lamp. She watches the cupboard like it owes her fish.',
      },
      {
        id: 'bram', x: 856, y: 300, w: 140, h: 300, stand: 840,
        label: 'Old Bram', verb: 'talk',
        examine: 'Old Bram, keeper of the Marrowlight for forty years. White beard, navy coat, tired eyes.',
      },
      {
        id: 'oilcan', x: 1016, y: 330, w: 80, h: 110, stand: 1050,
        label: 'Oil can', verb: 'take',
        examine: 'The oil can hangs by the door, heavy and sloshing. Enough for one good lighting.',
        take: 'oil', takeLine: 'You take the oil can. It sloshes, heavy as a promise.',
        takenLine: 'The hook by the door is empty now.',
      },
      {
        id: 'crankhook', x: 1108, y: 330, w: 60, h: 110, stand: 1130,
        label: 'Crank handle', verb: 'take',
        examine: 'Bram’s crank, oiled and ready, hangs on its hook.',
        take: 'crank', takeLine: 'You take the crank handle. It turns smooth as a well-kept secret.',
        takenLine: 'The hook is empty. The crank is in your pocket.',
      },
      {
        id: 'door', x: 1180, y: 300, w: 96, h: 300, stand: 1220,
        label: 'Door to the cliff', verb: 'go', go: 'cliff',
        examine: 'The door to the cliff path. The sea air comes in under it, cold as a coin.',
      },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    floorY: 584,
    focal: 'The lighthouse, white against a bruised dusk sky.',
    hotspots: [
      {
        id: 'pathdown', x: 28, y: 380, w: 110, h: 204, stand: 90,
        label: 'Path to the cottage', verb: 'go', go: 'cottage',
        examine: 'The path winds back down to the cottage, warm light in its windows.',
      },
      {
        id: 'quaysteps', x: 28, y: 600, w: 120, h: 100, stand: 90,
        label: 'Steps down to the quay', verb: 'go', go: 'quay',
        examine: 'Stone steps cut into the cliff, worn smooth by forty years of boots. They drop to the quay, where the Gullwing will tie up.',
      },
      {
        id: 'boathousedoor', x: 150, y: 380, w: 110, h: 204, stand: 210,
        label: 'Boathouse door', verb: 'go', go: 'boathouse', locked: true, lockedFlag: 'hingesOiled',
        lockedLine: 'Rusted shut. The hinges haven’t moved since Bram’s father’s day — a few drops of oil might persuade them.',
        examine: 'A low wooden door set into the cliff, green with salt. The boathouse behind it holds the town’s storm flag.',
      },
      {
        id: 'tidepool', x: 300, y: 510, w: 170, h: 74, stand: 385,
        label: 'Tide pool', verb: 'take',
        examine: 'A tide pool, clear as glass. Something pale is caught on the rocks — a rag, still good.',
        take: 'rag', takeLine: 'You fish the rag out of the tide pool. Salt-stiff, but clean enough.',
        takenLine: 'The tide pool holds water, weed, and one very smug crab.',
      },
      {
        id: 'gulls', x: 420, y: 110, w: 220, h: 120, stand: 520,
        label: 'Gulls', verb: 'look',
        examine: 'Three gulls ride the wind, screaming about nothing. One of them is definitely judging you.',
      },
      {
        id: 'sea', x: 0, y: 0, w: 1280, h: 100, stand: 640,
        label: 'The sea', verb: 'look',
        examine: 'The sea, grey-green and restless. Somewhere out there, the Gullwing is coming home.',
      },
      {
        id: 'winch', x: 640, y: 420, w: 130, h: 164, stand: 700,
        label: 'Old winch', verb: 'look',
        examine: 'The old winch, rusted solid. It lifted lamp oil up the cliff in Bram’s father’s day.',
      },
      {
        id: 'flagpole', x: 800, y: 220, w: 50, h: 364, stand: 825,
        label: 'Flagpole', verb: 'use',
        examine: 'The flagpole stands bare against the dusk. The town’s storm flag belongs up there, where the Gullwing can see it.',
      },
      {
        id: 'pine', x: 880, y: 180, w: 180, h: 404, stand: 960,
        label: 'Pine tree', verb: 'take',
        examine: 'A wind-bent pine, weeping golden resin where the gale tore a branch.',
        take: 'resin', takeLine: 'You prise a lump of pine resin free. Sticky as treacle, golden as the lamp.',
        takenLine: 'The pine keeps its resin now. The tear has sealed itself.',
      },
      {
        id: 'lighthousedoor', x: 1100, y: 240, w: 160, h: 344, stand: 1170,
        label: 'Lighthouse door', verb: 'go', go: 'lamp', locked: true, lockedFlag: 'doorUnlocked',
        lockedLine: 'Locked. The brass keyhole is green with age — and the key is somewhere in this town.',
        examine: 'The lighthouse door, iron-bound, locked. The brass keyhole is green with age.',
      },
    ],
  },
  boathouse: {
    name: 'Boathouse',
    floorY: 600,
    focal: 'The rowboat under its tarpaulin, and the flag chest beside the bench.',
    hotspots: [
      {
        id: 'backtocliff', x: 28, y: 400, w: 110, h: 206, stand: 90,
        label: 'Stairs to the cliff', verb: 'go', go: 'cliff',
        examine: 'The stairs climb back to the cliff path, cold and salt-smelling.',
      },
      {
        id: 'toolrack', x: 170, y: 300, w: 100, h: 80, stand: 220,
        label: 'Tool rack', verb: 'take',
        examine: 'A rack of sailmaker’s tools above the bench: awls, twine, and a sail needle, thick as a nail.',
        take: 'needle', takeLine: 'You take the sail needle from the rack. It mends canvas — and flags.',
        takenLine: 'The rack holds awls and twine. The needle is in your pocket.',
      },
      {
        id: 'workbench', x: 170, y: 380, w: 220, h: 220, stand: 280,
        label: 'Workbench', verb: 'use',
        examine: 'Bram’s workbench: tar pot, sailcloth, and room enough to spread a torn flag and stitch it whole.',
      },
      {
        id: 'flagchest', x: 430, y: 420, w: 180, h: 180, stand: 520,
        label: 'Flag chest', verb: 'take',
        examine: 'The flag chest, salt-swollen. Inside, folded small, lies the town’s storm flag — torn across the middle.',
        take: 'flag', takeLine: 'You lift the storm flag out of the chest. Torn, but red as ever.',
        takenLine: 'The chest holds folded sailcloth and the smell of tar.',
      },
      {
        id: 'boat', x: 660, y: 380, w: 260, h: 220, stand: 790,
        label: 'Rowboat', verb: 'look',
        examine: 'Bram’s old rowboat, tarred and patient under its canvas. It has carried a hundred winters of fish — and one keeper’s daughter, once.',
      },
      {
        id: 'nets', x: 960, y: 300, w: 200, h: 180, stand: 1060,
        label: 'Fishing nets', verb: 'look',
        examine: 'Fishing nets, hung to dry. Mischief sleeps on them when the cat has eaten — which, today, she has.',
      },
      {
        id: 'mischief', x: 980, y: 440, w: 120, h: 120, stand: 1040,
        label: 'Mischief the cat', verb: 'use',
        examine: 'Mischief followed you here, black as the inside of the lamp. She watches the flag chest like it owes her fish.',
      },
    ],
  },
  quay: {
    name: 'The Quay',
    floorY: 600,
    focal: 'The Gullwing at anchor past the point, and the harbour lantern post waiting for its light.',
    hotspots: [
      {
        id: 'quaysteps', x: 28, y: 400, w: 110, h: 200, stand: 90,
        label: 'Steps to the cliff', verb: 'go', go: 'cliff',
        examine: 'Stone steps climb back to the cliff path, cold and salt-smelling.',
      },
      {
        id: 'shed', x: 170, y: 380, w: 180, h: 220, stand: 260,
        label: 'Quay shed', verb: 'take',
        examine: 'The quay shed, tarred boards and a door that sticks. Inside, on a hook, hangs the harbour lantern.',
        take: 'lantern', takeLine: 'You lift the harbour lantern off its hook. Brass and glass, heavy as a promise.',
        takenLine: 'The shed holds coiled rope and the smell of tar. The lantern is in your hand.',
      },
      {
        id: 'crates', x: 400, y: 460, w: 160, h: 140, stand: 480,
        label: 'Crates', verb: 'take',
        examine: 'Crates of winter stores, nailed shut, waiting for the Gullwing to take them aboard.',
        take: 'rope', takeLine: 'You take the mooring rope from the crates. Salt-stiff, strong, ready.',
        takenLine: 'The crates hold winter stores, nailed shut. Nothing else worth taking.',
      },
      {
        id: 'lanternpost', x: 600, y: 280, w: 80, h: 320, stand: 640,
        label: 'Harbour lantern post', verb: 'use',
        examine: 'The harbour lantern post, tall and iron-bound. Its lantern is gone — it hangs in the shed.',
      },
      {
        id: 'mooringpost', x: 720, y: 460, w: 90, h: 140, stand: 765,
        label: 'Mooring post', verb: 'use',
        examine: 'A mooring post, iron-bound, its ring worn smooth. It waits for a rope — and a ship.',
      },
      {
        id: 'bell', x: 860, y: 300, w: 100, h: 120, stand: 910,
        label: 'Harbour bell', verb: 'use',
        examine: 'The harbour bell, green with salt. Ring it when the quay is ready, and the Gullwing will answer.',
      },
      {
        id: 'gullwing', x: 980, y: 180, w: 300, h: 240, stand: 1130,
        label: 'The Gullwing', verb: 'look',
        examine: 'The Gullwing at anchor past the point — grey on grey, masts bare, waiting for a light to come home to.',
      },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    floorY: 606,
    focal: 'The great lens, cracked, waiting for light.',
    hotspots: [
      {
        id: 'stairsdown', x: 28, y: 400, w: 110, h: 206, stand: 90,
        label: 'Stairs down', verb: 'go', go: 'cliff',
        examine: 'The spiral stairs wind down to the cliff path, cold and salt-smelling.',
      },
      {
        id: 'gears', x: 170, y: 400, w: 220, h: 206, stand: 280,
        label: 'Brass clockwork', verb: 'use',
        examine: 'The clockwork, brass and patient. It turns the lens — when somebody winds it.',
      },
      {
        id: 'lens', x: 470, y: 120, w: 340, h: 300, stand: 640,
        label: 'The great lens', verb: 'use',
        examine: 'The great lens, cracked like a dropped plate. Light would scatter through that crack like gossip.',
      },
      {
        id: 'lamp', x: 540, y: 420, w: 200, h: 186, stand: 640,
        label: 'Oil lamp', verb: 'use',
        examine: 'The oil lamp, dry as a bone, waiting under the lens like a held breath.',
      },
      {
        id: 'window', x: 900, y: 120, w: 300, h: 260, stand: 1040,
        label: 'Window', verb: 'look',
        examine: 'Through the glass: the sea, the point, and — grey on grey — the Gullwing, coming on.',
      },
    ],
  },
};

// Room exits, for the keyboard: arrow keys walk Wren, Enter uses the hovered
// hotspot. The map screen is the room name; the game never leaves these five.
export const ROOM_ORDER = ['cottage', 'cliff', 'boathouse', 'quay', 'lamp'];
