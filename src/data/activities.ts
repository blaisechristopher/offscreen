import type {
  Activity,
  BadgeDefinition,
  BucketItem,
  MemoryEntry,
  MoodOption,
  RankDefinition,
} from '../types/offscreen';

export const MOOD_OPTIONS: MoodOption[] = [
  { id: 'calm', emoji: '🌿', label: 'Calm' },
  { id: 'energized', emoji: '⚡', label: 'Energized' },
  { id: 'inspired', emoji: '✨', label: 'Inspired' },
  { id: 'connected', emoji: '🤝', label: 'Connected' },
  { id: 'proud', emoji: '🏆', label: 'Proud' },
];

export const FIELD_RANKS: RankDefinition[] = [
  { level: 1, title: 'Pocket-Check Beginner', minXp: 0 },
  { level: 2, title: 'Porch Sitter', minXp: 150 },
  { level: 3, title: 'Sidewalk Wanderer', minXp: 400 },
  { level: 4, title: 'Analog Tinkerer', minXp: 800 },
  { level: 5, title: 'Golden Hour Chaser', minXp: 1400 },
  { level: 6, title: 'Deep Focus Naturalist', minXp: 2200 },
  { level: 7, title: 'Offscreen Explorer', minXp: 3200 },
  { level: 8, title: 'IRL Legend', minXp: 4500 },
];

export const FIELD_STAMPS: BadgeDefinition[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Complete your very first offline quest',
    accent: 'sage',
  },
  {
    id: 'hourglass',
    name: 'Hourglass',
    description: 'Complete a single session lasting 60+ minutes',
    accent: 'terracotta',
  },
  {
    id: 'ten-hour-club',
    name: '10-Hour Club',
    description: 'Reach 10 total hours offscreen',
    accent: 'sage',
  },
  {
    id: 'twenty-five-hour-club',
    name: '25-Hour Club',
    description: 'Reach 25 total hours offscreen',
    accent: 'terracotta',
  },
  {
    id: 'hat-trick',
    name: 'Hat Trick',
    description: 'Maintain a 3-day offscreen streak',
    accent: 'terracotta',
  },
  {
    id: 'unstoppable-week',
    name: 'Unstoppable Week',
    description: 'Maintain a 7-day offscreen streak',
    accent: 'sage',
  },
  {
    id: 'homebody-artist',
    name: 'Homebody Artist',
    description: 'Complete 5 Creative quests',
    accent: 'terracotta',
  },
  {
    id: 'fresh-air-fan',
    name: 'Fresh Air Fan',
    description: 'Complete 5 Outdoors or Walk / Bike quests',
    accent: 'sage',
  },
  {
    id: 'squad-goals',
    name: 'Squad Goals',
    description: 'Complete 5 With Friends or Social quests',
    accent: 'terracotta',
  },
  {
    id: 'cozy-soul',
    name: 'Cozy Soul',
    description: 'Complete 5 Cozy Solo quests',
    accent: 'sage',
  },
  {
    id: 'quest-crafter',
    name: 'Quest Crafter',
    description: 'Add and complete your own custom side quest',
    accent: 'terracotta',
  },
  {
    id: 'bucket-lister',
    name: 'Bucket Lister',
    description: 'Check off 3 items from your IRL Bucket List',
    accent: 'sage',
  },
];

// 90 unique, all-ages, free activities (6 per Where × Vibe combination)
export const BUILT_IN_ACTIVITIES: Activity[] = [
  // ============================================================================
  // AT HOME — CREATIVE (6)
  // ============================================================================
  {
    id: 'act-hc-1',
    title: 'Make a 20-page flipbook animation on sticky notes or scrap paper corners',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-hc-2',
    title: 'Invent a signature drink or snack using only ingredients already in the kitchen',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 30,
  },
  {
    id: 'act-hc-3',
    title: 'Draw a blind contour portrait of someone or a pet without looking down at the paper',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 20,
  },
  {
    id: 'act-hc-4',
    title: 'Fold 3 different paper airplane designs and test which flies farthest down the hall',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 20,
  },
  {
    id: 'act-hc-5',
    title: 'Create a 4-panel paper zine or comic strip using folded printer paper and a black pen',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-hc-6',
    title: 'Write a real handwritten postcard or letter to a friend or relative to mail later',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 25,
  },

  // ============================================================================
  // AT HOME — COZY SOLO (6)
  // ============================================================================
  {
    id: 'act-hs-1',
    title: 'Listen to a full music album from start to finish with zero distractions or skipping',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 45,
  },
  {
    id: 'act-hs-2',
    title: 'Build a cozy floor-pillow nook and read a physical book or comic for 45 minutes',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 45,
  },
  {
    id: 'act-hs-3',
    title: 'Do a paper crossword, sudoku, or jigsaw puzzle with a warm drink',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 40,
  },
  {
    id: 'act-hs-4',
    title: 'Sort through old photos, ticket stubs, or keepsakes and organize a memory box',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 60,
  },
  {
    id: 'act-hs-5',
    title: 'Sketch your bedroom window view, mug, or favorite sneakers slowly on paper',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 30,
  },
  {
    id: 'act-hs-6',
    title: 'Hand-write three journal pages about a place you want to visit on foot or bike',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 20,
  },

  // ============================================================================
  // AT HOME — ACTIVE (6)
  // ============================================================================
  {
    id: 'act-ha-1',
    title: 'Practice balancing or holding a wall handstand, crow pose, or plank challenge',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 20,
  },
  {
    id: 'act-ha-2',
    title: 'Learn a new footwork step, juggling pattern with 3 rolled-up socks, or pen-spinning trick',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 25,
  },
  {
    id: 'act-ha-3',
    title: 'Set up a living-room trick-shot challenge using a ping pong ball, paper ball, or bottle toss',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 30,
  },
  {
    id: 'act-ha-4',
    title: 'Do a 20-minute full-body stretch and mobility routine on a rug or mat',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 20,
  },
  {
    id: 'act-ha-5',
    title: 'Build the tallest freestanding card tower or domino chain you can without knocking it over',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 35,
  },
  {
    id: 'act-ha-6',
    title: 'Put on four upbeat songs and practice jump rope, shadowboxing, or freestyle dance',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 20,
  },

  // ============================================================================
  // AT HOME — OUTDOORS (6)
  // ============================================================================
  {
    id: 'act-ho-1',
    title: 'Sit on the porch, balcony, or by an open window and sketch five passing clouds or birds',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 20,
  },
  {
    id: 'act-ho-2',
    title: 'Plant kitchen herb cuttings or dry fruit seeds in recycled jars on a sunny windowsill or yard',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 30,
  },
  {
    id: 'act-ho-3',
    title: 'Spend 20 minutes in the yard or on the steps looking closely at moss, insects, and bark textures',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 20,
  },
  {
    id: 'act-ho-4',
    title: 'Bring a blanket into the yard or balcony and read an entire chapter under natural sunlight',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 45,
  },
  {
    id: 'act-ho-5',
    title: 'Trace shadows cast by plants or porch railings on paper every 15 minutes for an hour',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 60,
  },
  {
    id: 'act-ho-6',
    title: 'Step outside after dark and count how many stars, planets, or constellations you can name',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 20,
  },

  // ============================================================================
  // AT HOME — SOCIAL (6)
  // ============================================================================
  {
    id: 'act-hso-1',
    title: 'Cook dinner or build a homemade snack board together with family or housemates',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 60,
  },
  {
    id: 'act-hso-2',
    title: 'Call a grandparent, cousin, or faraway friend for a real voice catch-up while sipping tea',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 25,
  },
  {
    id: 'act-hso-3',
    title: 'Teach someone at home a card game, origami fold, or kitchen recipe you know by heart',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 35,
  },
  {
    id: 'act-hso-4',
    title: 'Pull out old family photo albums at the kitchen table and swap stories about the snapshots',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 45,
  },
  {
    id: 'act-hso-5',
    title: 'Host a living-room tea or lemonade tasting with two homemade mix-ins',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 30,
  },
  {
    id: 'act-hso-6',
    title: 'Interview a parent or sibling about their favorite childhood game and write down the rules',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 20,
  },

  // ============================================================================
  // WALK / BIKE — OUTDOORS (6)
  // ============================================================================
  {
    id: 'act-wo-1',
    title: 'Go outside 20 minutes before sunset and watch the sky colors change without taking photos',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 25,
  },
  {
    id: 'act-wo-2',
    title: 'Take a slow walk and find 5 cool architectural details, murals, or gardens you never noticed',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 40,
  },
  {
    id: 'act-wo-3',
    title: 'Sit on grass or a park bench for 15 minutes and identify 5 distinct outdoor sounds',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 20,
  },
  {
    id: 'act-wo-4',
    title: 'Go stargazing or cloud-spotting at a nearby open field and sketch what you see',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 45,
  },
  {
    id: 'act-wo-5',
    title: 'Collect 5 fallen leaves or seed pods on a walk and press them flat inside a heavy book',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 30,
  },
  {
    id: 'act-wo-6',
    title: 'Walk or bike to a nearby park with a field guide or notebook and spot 5 local bird species',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 60,
  },

  // ============================================================================
  // WALK / BIKE — ACTIVE (6)
  // ============================================================================
  {
    id: 'act-wa-1',
    title: 'Ride your bike or walk a brand-new route through your neighborhood without headphones',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 40,
  },
  {
    id: 'act-wa-2',
    title: 'Practice dribbling, kicking, or tossing a ball outside at a nearby court or field for 30 minutes',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 30,
  },
  {
    id: 'act-wa-3',
    title: 'Time yourself on a brisk neighborhood loop and try to beat your pace next week',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 25,
  },
  {
    id: 'act-wa-4',
    title: 'Practice skateboard, scooter, or bike slow-balance drills in an empty paved lot or path',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 35,
  },
  {
    id: 'act-wa-5',
    title: 'Go on a 1-hour long exploratory bike ride or walk to the farthest park within reach',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 60,
  },
  {
    id: 'act-wa-6',
    title: 'Do a stair-step and park-bench bodyweight circuit along a neighborhood walking loop',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 25,
  },

  // ============================================================================
  // WALK / BIKE — CREATIVE (6)
  // ============================================================================
  {
    id: 'act-wc-1',
    title: 'Do a color walk: pick one color like terracotta or sage and walk until you spot 12 examples',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 25,
  },
  {
    id: 'act-wc-2',
    title: 'Bring a pocket notebook and sketch three interesting front doors, mailboxes, or street trees',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 40,
  },
  {
    id: 'act-wc-3',
    title: 'Do bark and manhole-cover crayon or pencil rubbings on scrap paper along your block',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 30,
  },
  {
    id: 'act-wc-4',
    title: 'Draw a hand-drawn map of your neighborhood from memory after walking a new loop',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-wc-5',
    title: 'Write a 6-line observational poem on an index card while sitting outside near a trail',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 20,
  },
  {
    id: 'act-wc-6',
    title: 'Create a natural mandala on the ground using fallen twigs, pinecones, petals, and pebbles',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 35,
  },

  // ============================================================================
  // WALK / BIKE — COZY SOLO (6)
  // ============================================================================
  {
    id: 'act-ws-1',
    title: 'Walk to a quiet park bench with a paperback and a thermos and read for 45 minutes',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 45,
  },
  {
    id: 'act-ws-2',
    title: 'Visit your local public library on foot or bike and pick one wild-card book by cover alone',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 45,
  },
  {
    id: 'act-ws-3',
    title: 'Take an unhurried morning stroll with zero destination and notice every porch garden',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 25,
  },
  {
    id: 'act-ws-4',
    title: 'Sit under a shade tree at a nearby park and do a paper crossword or word puzzle',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 35,
  },
  {
    id: 'act-ws-5',
    title: 'Leave a friendly handwritten bookmark note inside a book at a Little Free Library',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 20,
  },
  {
    id: 'act-ws-6',
    title: 'Bike to a quiet lookout or creek bridge at golden hour and just sit for half an hour',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 40,
  },

  // ============================================================================
  // WALK / BIKE — SOCIAL (6)
  // ============================================================================
  {
    id: 'act-wso-1',
    title: 'Walk the neighborhood with a sibling or neighbor and greet every dog you pass',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 25,
  },
  {
    id: 'act-wso-2',
    title: 'Take a walk-and-talk loop with a friend instead of texting each other from home',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 40,
  },
  {
    id: 'act-wso-3',
    title: 'Walk together to check out two different Little Free Libraries and swap picks',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 35,
  },
  {
    id: 'act-wso-4',
    title: 'Organize an easy neighborhood trash-pickup walk with a pair of gloves and a bag',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 45,
  },
  {
    id: 'act-wso-5',
    title: 'Bike alongside a friend to a park pavilion to play a travel card game outdoors',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 60,
  },
  {
    id: 'act-wso-6',
    title: 'Drop off a handmade card or extra garden herbs at a nearby neighbor’s porch on foot',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 20,
  },

  // ============================================================================
  // WITH FRIENDS — SOCIAL (6)
  // ============================================================================
  {
    id: 'act-fs-1',
    title: 'Play a phone-free round of Mafia, 20 Questions, Charades, or a card and board game',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 60,
  },
  {
    id: 'act-fs-2',
    title: 'Do a blindfolded taste-test challenge with random snacks or fruits from the pantry',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 35,
  },
  {
    id: 'act-fs-3',
    title: 'Run a 3-round story chain where each person adds two spoken sentences before passing it on',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 25,
  },
  {
    id: 'act-fs-4',
    title: 'Host a living-room trivia quiz where everyone writes 5 weird questions on index cards',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 45,
  },
  {
    id: 'act-fs-5',
    title: 'Have a backyard or living-room picnic potluck where everyone brings one homemade snack',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 90,
  },
  {
    id: 'act-fs-6',
    title: 'Play two rounds of Telephone Pictionary (sketch-pass-guess) with scrap paper and pencils',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 35,
  },

  // ============================================================================
  // WITH FRIENDS — CREATIVE (6)
  // ============================================================================
  {
    id: 'act-fc-1',
    title: 'Create a giant sidewalk chalk mural or obstacle course outside on the driveway or sidewalk',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-fc-2',
    title: 'Have a speed-drawing contest where everyone gets 2 minutes to draw the exact same object',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 25,
  },
  {
    id: 'act-fc-3',
    title: 'Do a portrait swap: draw each other without looking down at the paper, then reveal together',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 20,
  },
  {
    id: 'act-fc-4',
    title: 'Make braided friendship bracelets, keychains, or origami frogs together at the kitchen table',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-fc-5',
    title: 'Build a newspaper-and-tape bridge or marshmallow-spaghetti tower and test how much it holds',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 45,
  },
  {
    id: 'act-fc-6',
    title: 'Write and perform a 3-minute kitchen-table radio play with homemade sound effects',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 60,
  },

  // ============================================================================
  // WITH FRIENDS — ACTIVE (6)
  // ============================================================================
  {
    id: 'act-fa-1',
    title: 'Play pickup basketball, soccer passing, frisbee, or four-square at a nearby park or driveway',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 50,
  },
  {
    id: 'act-fa-2',
    title: 'Set up a backyard or park mini-Olympics with bottle-flip, long-jump, and relay sprints',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 45,
  },
  {
    id: 'act-fa-3',
    title: 'Play a lively game of Capture the Flag, Kick the Can, or tag with neighborhood friends',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 60,
  },
  {
    id: 'act-fa-4',
    title: 'Challenge each other to a H-O-R-S-E basketball or soccer crossbar trick-shot round',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 30,
  },
  {
    id: 'act-fa-5',
    title: 'Go on a group neighborhood bike cruise to explore a nearby greenway trail',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 60,
  },
  {
    id: 'act-fa-6',
    title: 'Have a paper-ball wastebasket tournament or indoor sock-putt golf course',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 25,
  },

  // ============================================================================
  // WITH FRIENDS — OUTDOORS (6)
  // ============================================================================
  {
    id: 'act-fo-1',
    title: 'Pack blankets and flashlights for a backyard or park stargazing hangout with phones tucked away',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 60,
  },
  {
    id: 'act-fo-2',
    title: 'Run a neighborhood photo-free scavenger hunt using a handwritten checklist of 10 finds',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 45,
  },
  {
    id: 'act-fo-3',
    title: 'Watch the sunset from a nearby hill, dock, or open field together while sharing snacks',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 40,
  },
  {
    id: 'act-fo-4',
    title: 'Fly a kite or test-launch folded paper gliders on a breezy afternoon at the park',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 35,
  },
  {
    id: 'act-fo-5',
    title: 'Build a shaded blanket fort or picnic corner outside under trees and play cards',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 60,
  },
  {
    id: 'act-fo-6',
    title: 'Take a dusk firefly or owl-listening walk around a quiet park loop together',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 30,
  },

  // ============================================================================
  // WITH FRIENDS — COZY SOLO / PARALLEL QUIET HANGOUT (6)
  // ============================================================================
  {
    id: 'act-fcs-1',
    title: 'Host a 45-minute silent reading party with a friend: tea, blankets, and zero screen time',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 45,
  },
  {
    id: 'act-fcs-2',
    title: 'Do side-by-side quiet sketching or origami folding while a vinyl or full album plays',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 40,
  },
  {
    id: 'act-fcs-3',
    title: 'Work quietly together on a big jigsaw puzzle at the table with warm drinks',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 60,
  },
  {
    id: 'act-fcs-4',
    title: 'Trade favorite physical books or graphic novels and spend 30 minutes reading the first chapters',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 35,
  },
  {
    id: 'act-fcs-5',
    title: 'Sit on the porch together quietly watching rain, clouds, or twilight with hot cocoa',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 25,
  },
  {
    id: 'act-fcs-6',
    title: 'Journal or write letters to your future selves side-by-side at a sunny kitchen table',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 30,
  },

  // ============================================================================
  // VERY QUICK (5–10 MIN) QUESTS — 1 PER WHERE × VIBE COMBINATION (15)
  // ============================================================================
  {
    id: 'act-vq-hc',
    title: 'Draw a 60-second doodle of the nearest mug, shoe, or lamp using your non-dominant hand',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 5,
  },
  {
    id: 'act-vq-ho',
    title: 'Step onto a porch, balcony, or open window and watch clouds drift for 5 quiet minutes',
    where: 'At Home',
    vibe: 'Outdoors',
    durationMinutes: 5,
  },
  {
    id: 'act-vq-hs',
    title: 'Write a quick three-line thank-you or funny sticky note and leave it for someone at home',
    where: 'At Home',
    vibe: 'Social',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-hcs',
    title: 'Brew a cup of tea or pour cold water, sit away from screens, and savor it slowly',
    where: 'At Home',
    vibe: 'Cozy Solo',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-ha',
    title: 'Do a crisp 7-minute wall-sit, plank, and shoulder-opener reset between tasks',
    where: 'At Home',
    vibe: 'Active',
    durationMinutes: 8,
  },
  {
    id: 'act-vq-wc',
    title: 'Walk down your block and find 3 interesting textures—bark, brick, or leaves—to sketch from memory',
    where: 'Walk / Bike',
    vibe: 'Creative',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-wo',
    title: 'Take a brisk 10-minute lap around the block just to spot birds, wind, and sky colors',
    where: 'Walk / Bike',
    vibe: 'Outdoors',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-ws',
    title: 'Walk to a neighbor’s porch or sidewalk with a friend for a quick catch-up loop',
    where: 'Walk / Bike',
    vibe: 'Social',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-wcs',
    title: 'Sit on a park bench or front step for 8 minutes and count 5 distinct neighborhood sounds',
    where: 'Walk / Bike',
    vibe: 'Cozy Solo',
    durationMinutes: 8,
  },
  {
    id: 'act-vq-wa',
    title: 'Sprint or fast-walk to the end of your street and back twice to wake up your legs',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 8,
  },
  {
    id: 'act-vq-fc',
    title: 'Play a 5-minute Exquisite Corpse folding drawing game on one strip of scrap paper',
    where: 'With Friends',
    vibe: 'Creative',
    durationMinutes: 8,
  },
  {
    id: 'act-vq-fo',
    title: 'Step outside together for a 10-minute sunset check and pick the best cloud shape',
    where: 'With Friends',
    vibe: 'Outdoors',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-fs',
    title: 'Play two rapid rounds of Rock-Paper-Scissors tournament or thumb wrestling',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 5,
  },
  {
    id: 'act-vq-fcs',
    title: 'Share a quiet 10-minute snack break around the kitchen table with phones in another room',
    where: 'With Friends',
    vibe: 'Cozy Solo',
    durationMinutes: 10,
  },
  {
    id: 'act-vq-fa',
    title: 'See how many consecutive passes you can keep a paper ball or hacky sack off the floor',
    where: 'With Friends',
    vibe: 'Active',
    durationMinutes: 10,
  },
];

function daysAgoIso(daysAgo: number, hour = 17): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export const DEMO_INITIAL_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-demo-1',
    activityTitle:
      'Ride your bike or walk a brand-new route through your neighborhood without headphones',
    where: 'Walk / Bike',
    vibe: 'Active',
    durationMinutes: 35,
    mood: 'calm',
    note: 'Found a hidden community fig tree two blocks over and heard woodpeckers I always tuned out with earbuds.',
    completedAt: daysAgoIso(0, 17),
  },
  {
    id: 'mem-demo-2',
    activityTitle:
      'Invent a signature drink or snack using only ingredients already in the kitchen',
    where: 'At Home',
    vibe: 'Creative',
    durationMinutes: 50,
    mood: 'proud',
    note: 'Made crispy garlic flatbread and rosemary oil from pantry leftovers. The kitchen smelled amazing.',
    completedAt: daysAgoIso(1, 18),
  },
  {
    id: 'mem-demo-3',
    activityTitle:
      'Play a phone-free round of Mafia, 20 Questions, Charades, or a card and board game',
    where: 'With Friends',
    vibe: 'Social',
    durationMinutes: 65,
    mood: 'connected',
    note: 'Three intense rounds of rummy on the living room rug. Nobody checked a single notification for over an hour.',
    completedAt: daysAgoIso(2, 19),
  },
];

export const DEMO_INITIAL_BUCKET_LIST: BucketItem[] = [
  {
    id: 'buck-1',
    title: 'Learn to shuffle a deck of cards with a clean one-handed cut',
    category: 'Skill to Learn',
    completed: false,
    createdAt: daysAgoIso(5, 12),
  },
  {
    id: 'buck-2',
    title: 'Finish reading "The Earthsea Quartet" on the porch before sunset',
    category: 'Book & Media',
    completed: false,
    createdAt: daysAgoIso(4, 14),
  },
  {
    id: 'buck-3',
    title: 'Bike to the creek trail bridge and sketch the water reflections',
    category: 'Neighborhood',
    completed: false,
    createdAt: daysAgoIso(3, 16),
  },
  {
    id: 'buck-4',
    title: 'Organize an afternoon backyard paper-airplane distance contest',
    category: 'Hangout',
    completed: true,
    createdAt: daysAgoIso(6, 10),
    completedAt: daysAgoIso(2, 15),
  },
];
