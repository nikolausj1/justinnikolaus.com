// Each collectible has a permanent ID. Family GLBs contain material slots,
// optional variant meshes, and sphere contacts for the physical claw.
const families = [
  {
    family: 'robot', emoji: '🤖', span: .33,
    description: 'A pocket tin robot with an enamel chest dial and a brass winding key.',
    colors: [
      ['mint', 'Mint wind-up robot', '#75C4AE', {}],
      ['cobalt', 'Cobalt wind-up robot', '#3974C7', {body:'#3974C7', accent:'#FFD65B', trim:'#DFE9EF'}],
      ['cherry', 'Cherry wind-up robot', '#E65661', {body:'#E65661', accent:'#90D8C6', trim:'#E5C180'}],
    ],
  },
  {
    family: 'dragon', emoji: '🐉', span: .32,
    description: 'A baby dragon peeks over the jagged rim of its speckled egg.',
    colors: [
      ['lilac', 'Lilac hatching dragon', '#BE91DD', {}],
      ['ember', 'Ember hatching dragon', '#F28B52', {body:'#F28B52', accent:'#BC4F39', trim:'#FFE1A5', belly:'#FFD186', shell:'#86B7C7', speckle:'#41758A'}],
      ['tide', 'Tidepool hatching dragon', '#67B8AC', {body:'#67B8AC', accent:'#347D87', trim:'#F6D4A0', belly:'#C9E9BD', shell:'#D5A5DB', speckle:'#8F69A6'}],
    ],
  },
  {
    family: 'axolotl', emoji: '🧸', span: .34,
    description: 'A smiling plush axolotl with six feathery gills and a curling tail.',
    colors: [
      ['rose', 'Rose axolotl plush', '#F79DBC', {}],
      ['mango', 'Mango axolotl plush', '#FFCA65', {body:'#FFCA65', accent:'#FF875C', trim:'#FFE6AF', seam:'#B97736'}],
      ['lagoon', 'Lagoon axolotl plush', '#74CEC3', {body:'#74CEC3', accent:'#9B83D2', trim:'#D4F1E3', seam:'#438F91'}],
    ],
  },
  {
    family: 'doughnut', emoji: '🍩', span: .29,
    description: 'A foam bakery squishy with dripping glaze and a ring of candy sprinkles.',
    colors: [
      ['strawberry', 'Strawberry sprinkle doughnut', '#FF81A6', {}],
      ['chocolate', 'Chocolate sprinkle doughnut', '#8B5042', {frosting:'#874C3B', sprinkle_yellow:'#F0BB77', sprinkle_cyan:'#F7EEE0', sprinkle_lime:'#F999A4', sprinkle_lilac:'#CE9053'}],
      ['blueberry', 'Blueberry sprinkle doughnut', '#9185DA', {frosting:'#8B80DC', sprinkle_yellow:'#F8DE64', sprinkle_cyan:'#B6EDFB', sprinkle_lime:'#F3AED2', sprinkle_lilac:'#565196'}],
    ],
  },
  {
    family: 'planet', emoji: '🪐', span: .32,
    description: 'A rubber planet small enough to fit in the palm of your hand.',
    colors: [
      ['saturn', 'Ringed Saturn bouncy ball', '#5774D7', {}],
      ['jupiter', 'Stormy Jupiter bouncy ball', '#D8A079', {}],
      ['neptune', 'Deep-blue Neptune bouncy ball', '#3671BD', {}],
    ],
  },
  {
    family: 'truck', emoji: '🛻', span: .35,
    description: 'A pull-back truck with chunky tires, flared fenders and roof lights.',
    colors: [
      ['tangerine', 'Tangerine monster truck', '#F48224', {}],
      ['glacier', 'Glacier monster truck', '#508EC1', {body:'#508EC1', accent:'#DBEFF4', hub:'#99DCD6'}],
      ['rally', 'Cherry rally monster truck', '#D64D53', {body:'#D64D53', accent:'#F4C555', hub:'#F6D36D'}],
    ],
  },
  {
    family: 'miniclaw', collection: 2, emoji: '🕹️', span: .36,
    colors: [
      ['duck', 'Lucky duck mini claw machine', '#FFD23E', {'candy pink':'#FFD23E', mint:'#69CDB9', 'deep navy':'#244459'}, 'A little open claw hangs above the original yellow duck in a sunny yellow cabinet.'],
      ['robot', 'Tin robot mini claw machine', '#68CBB0', {'candy pink':'#68CBB0', mint:'#BDDCE9', 'deep navy':'#28495B'}, 'Peer past the joystick and through the window to find a mint wind-up robot.'],
      ['doughnut', 'Sweet shop mini claw machine', '#F279A4', {'candy pink':'#F279A4', mint:'#F8D8A7', 'deep navy':'#623E64'}, 'A strawberry sprinkle doughnut waits under the claw inside the pink cabinet.'],
    ],
  },
  {
    family: 'hermit', collection: 2, emoji: '🐚', span: .32,
    colors: [
      ['shell', 'Seashell hermit crab', '#F17658', {}, 'A little coral crab carries a striped spiral shell on its back.'],
      ['teacup', 'Teacup hermit crab', '#719DC6', {}, 'This crab moved into an upside-down china teacup, handle and all.'],
      ['castle', 'Sandcastle hermit crab', '#DBB170', {}, 'Two claws and a pair of eyes peek out beneath a tiny sandcastle.'],
    ],
  },
  {
    family: 'skate', collection: 2, emoji: '🛼', span: .34,
    colors: [
      ['cherry', 'Cherry checker roller skate', '#DC495F', {}, 'A laced high-top on four wheels, with red checkerboard panels and a toe stop.'],
      ['lightning', 'Teal lightning roller skate', '#30B9B1', {}, 'A bright lightning bolt runs down the side of this teal quad skate.'],
      ['disco', 'Purple disco roller skate', '#9862CB', {}, 'Little disco tiles brighten the purple boot above its four wheels.'],
    ],
  },
  {
    family: 'icepop', collection: 2, emoji: '🍉', span: .32,
    colors: [
      ['watermelon', 'Watermelon ice pop', '#EB6172', {}, 'Black seeds and a green rind surround a watermelon pop with a bite out of the corner.'],
      ['creamsicle', 'Orange creamsicle', '#F49B49', {}, 'A bite through the orange shell reveals the vanilla center on its wooden stick.'],
      ['rocket', 'Rainbow rocket ice pop', '#6F9CCE', {}, 'A rocket-shaped ice pop with colorful layers and a scalloped bite.'],
    ],
  },
  {
    family: 'submarine', retired: true, collection: 2, emoji: '🛟', span: .35,
    colors: [
      ['frog', 'Frog explorer submarine', '#F3C62E', {}, 'A frog peers out of the porthole on a yellow exploration sub.'],
      ['octopus', 'Octopus rescue submarine', '#F47F70', {}, 'A little octopus pilots a coral rescue sub with a raised periscope.'],
      ['shark', 'Sleepy shark submarine', '#334F87', {}, 'A sleepy shark rides in the forward porthole of a midnight-blue submarine.'],
    ],
  },
  {
    family: 'mimic', retired: true, collection: 2, emoji: '💎', span: .32,
    colors: [
      ['pirate', 'Pirate gold mimic chest', '#C88F3B', {}, 'Turn the wooden treasure chest around to see the feet, teeth and tongue.'],
      ['ice', 'Ice crystal mimic chest', '#82CFE8', {}, 'Icy crystals grow from the lid of this little fanged treasure chest.'],
      ['forest', 'Mossy forest mimic chest', '#679A61', {}, 'A moss-covered chest stands on little feet and grins under its leafy lid.'],
    ],
  },
  {
    family: 'mower', collection: 3, emoji: '🌱', span: .36,
    colors: [
      ['push', 'Garden green push mower', '#56A669', {}, 'A green garden mower with four tires and a tall loop handle.'],
      ['rideon', 'Cherry red riding mower', '#D85450', {}, 'A red lawn tractor with a tiny driver’s seat, steering wheel and mowing deck.'],
      ['robot', 'Bumblebee robot mower', '#F1C650', {}, 'A low yellow robot mower that rolls across the imaginary lawn.'],
    ],
  },
  {
    family: 'bow', collection: 3, emoji: '🏹', span: .36,
    colors: [
      ['woodland', 'Woodland bow and arrow', '#C88A52', {}, 'A leaf badge and mint-green vanes decorate this little bow and its rubber suction-cup arrow.'],
      ['comet', 'Comet bow and arrow', '#6777D3', {limbs:'#6555AE',grip:'#315486',trim:'#FFD26B',shaft:'#9AE5F4',rubber:'#FF855C',vanes:'#56D1CD',cord:'#75BADE'}, 'A golden shooting star sits above the blue grip, beside an arrow with a bright orange suction cup.'],
      ['candy', 'Candy swirl bow and arrow', '#E784A9', {limbs:'#E88DB3',grip:'#9572B9',trim:'#FFF0CB',shaft:'#CDA6DA',rubber:'#DE4872',vanes:'#8BD6CC',cord:'#F7CDDD'}, 'A peppermint swirl, pink limbs and a berry-red suction cup make a candy-colored toy set.'],
    ],
  },
  {
    family: 'chicken', collection: 3, emoji: '🐔', span: .32,
    colors: [
      ['hen', 'Barnyard hen', '#CA7647', {}, 'A russet hen with a red comb and folded wings.'],
      ['chick', 'Buttercup chick', '#F8D663', {}, 'A little yellow chick with a round body and tiny wings.'],
      ['rooster', 'Sunrise rooster', '#C36442', {}, 'A bright farmyard rooster with a tall comb and long curved tail feathers.'],
    ],
  },
  {
    family: 'nuggets', collection: 3, emoji: '🍗', span: .32,
    colors: [
      ['classic', 'Classic chicken nugget carton', '#D95C4B', {}, 'Golden, breaded chicken nuggets peek over the rim of a red-and-white carton.'],
      ['dino', 'Dinosaur chicken nuggets', '#DBAE61', {}, 'Little dinosaurs with crunchy golden edges make a playful nugget meal.'],
      ['dip', 'Chicken nuggets with BBQ dip', '#B77846', {}, 'A serving of chicken nuggets comes with its own little cup of barbecue sauce.'],
    ],
  },
  {
    family: 'eiffel', collection: 3, emoji: '🗼', span: .37,
    colors: [
      ['bronze', 'Bronze Eiffel Tower', '#AA7954', {}, 'A bronze Paris souvenir with four arched legs, stacked decks and open latticework.'],
      ['gold', 'Golden Eiffel Tower', '#DAB25B', {}, 'A gold Eiffel Tower stands on a dark display base.'],
      ['night', 'Midnight Eiffel Tower', '#596A99', {}, 'Warm gold lights dot the deep-blue tower from its lower arches to its spire.'],
    ],
  },
  {
    family: 'whale', collection: 3, emoji: '🐋', span: .37,
    colors: [
      ['humpback', 'Blue humpback whale', '#618BA8', {}, 'Long flippers and a grooved chin distinguish this blue humpback.'],
      ['orca', 'Orca whale', '#344351', {}, 'White eye patches, a pale belly and a tall dorsal fin mark this black-and-white orca.'],
      ['beluga', 'Snowy beluga whale', '#CADFE8', {}, 'An ivory-white beluga with a rounded forehead and small flippers.'],
    ],
  },
  {
    family: 'sleigh', collection: 3, emoji: '🛷', span: .36,
    colors: [
      ['classic', 'Santa’s classic sleigh', '#CB4B4F', {}, 'Santa’s red sleigh carries a sack of presents above curling gold runners.'],
      ['frost', 'Santa’s frosted sleigh', '#90C8E6', {}, 'An ice-blue sleigh carries snowy gifts on silver runners.'],
      ['peppermint', 'Santa’s peppermint sleigh', '#62AB7A', {}, 'Striped candy-cane runners curve beneath a green sleigh full of parcels.'],
    ],
  },
  {
    family: 'soda', collection: 4, emoji: '🥤', span: .31,
    colors: [
      ['coke', 'Coca-Cola', '#D5202A', {}, 'A red Coca-Cola can with white script. Its silver tab pops when it lands in the prize chute.'],
      ['sprite', 'Sprite', '#178746', {}, 'A green Sprite can that sprays a fizzy burst of lemon-lime soda when it lands.'],
      ['root-beer', 'A&W Root Beer', '#934827', {}, 'An A&W can that opens with a burst of root beer and creamy foam.'],
      ['fanta', 'Fanta Orange', '#FF851E', {}, 'A bright orange Fanta can with a silver pull tab and a splash of orange soda inside.'],
      ['dr-pepper', 'Dr Pepper', '#841631', {}, 'A deep red Dr Pepper can that lets out a fizzy spray when it hits the return tray.'],
    ],
  },
];

export const PRIZE_SERIES = families.flatMap(({family, collection = 1, retired = false, emoji, span, description, colors}) =>
  colors.map(([variant, name, dot, palette, variantDescription]) => Object.freeze({
    id: family + '-' + variant, family, variant, collection, name, dot, emoji, description: variantDescription ?? description,
    span, palette, retired, tricky: false, weight: 1,
  }))
);
