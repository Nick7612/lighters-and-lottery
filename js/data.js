/* ==========================================================================
   LIGHTERS & LOTTERY — content pack
   A tabletop roleplaying game of bad odds and worse decisions.
   All game text lives here so the engine can stay (mostly) respectable.
   ========================================================================== */
window.DATA = (function () {
  'use strict';

  const START_CHIPS = 12;
  const SCENES_PER_RUN = 7;

  const STAT_ORDER = ['luck', 'nerve', 'scam', 'flame'];

  const STATS = {
    luck: {
      name: 'LUCK',
      emoji: '🍀',
      blurb: "The universe's opinion of you. Currently: mixed."
    },
    nerve: {
      name: 'NERVE',
      emoji: '💪',
      blurb: "How much you're willing to do before thinking about it."
    },
    scam: {
      name: 'SCAM',
      emoji: '🎭',
      blurb: 'The art of being believed. Also the art of the deal.'
    },
    flame: {
      name: 'FLAME',
      emoji: '🔥',
      blurb: 'Your relationship with fire, and with being seen.'
    }
  };

  /* ------------------------------------------------------------------ */
  /*  LIGHTERS — your class. The disposable heroes of the Gaslight Age.  */
  /* ------------------------------------------------------------------ */
  const LIGHTERS = [
    {
      id: 'torch',
      name: 'THE TORCH LIGHTER',
      emoji: '🔥',
      tagline: 'Not a metaphor. A problem.',
      desc: 'You are a torch lighter: a small blue scream in a plastic body. You have been used to light candles, weld a mailbox, and intimidate a raccoon. You are not subtle. Subtlety is for people with fluid left.',
      bonus: { nerve: 2, flame: 1 },
      ability: {
        id: 'torch-max',
        name: 'MAX FLAME',
        emoji: '🔥',
        desc: '+4 to a roll. Twice per run.',
        charges: 2,
        effect: 'boost',
        amount: 4
      }
    },
    {
      id: 'corona',
      name: 'BOTTLE OF CORONA',
      emoji: '🍺',
      tagline: 'A cold one with a warm destiny.',
      desc: 'You are a bottle of Corona with a lime wedge, a sense of purpose, and no hands. Somehow you keep winning. The lime is not a garnish. The lime is a familiar.',
      bonus: { luck: 1, nerve: 1, scam: 1 },
      ability: {
        id: 'corona-lime',
        name: 'LIME WEDGE',
        emoji: '🍋',
        desc: '+3 chips. Twice per run.',
        charges: 2,
        effect: 'chips',
        amount: 3
      }
    },
    {
      id: 'powerball',
      name: 'NY LOTTERY POWERBALL',
      emoji: '🗽',
      tagline: 'Five numbers and a dream, all from New York.',
      desc: 'You are a Powerball ticket from New York: five numbers, one Powerball, and a deeply unearned sense of destiny. You have been folded in a wallet for three years. You are still valid. You are still hopeful. It is devastating.',
      bonus: { luck: 2, scam: 1 },
      ability: {
        id: 'power-play',
        name: 'POWER PLAY',
        emoji: '💥',
        desc: 'Triple a winning payout. Once per run.',
        charges: 1,
        effect: 'multiply',
        multiplier: 3
      }
    }
  ];

  /* ------------------------------------------------------------------ */
  /*  NJ SCRATCH-OFF — the fourth playable "lighter".                    */
  /*  The House prints a brand new card every run. The odds are the odds. */
  /* ------------------------------------------------------------------ */
  const SCRATCH_OFF = {
    tickets: [1, 2, 5, 10, 20, 30],
    prizes: ['$1,000,000', '$500,000', '$250,000', '$100,000', '$50,000', '$20,000', '$10,000', '$5,000', '$2,000'],
    games: [
      'CASH BONANZA',
      'LUCKY 7S',
      'MEGA CASH',
      'GOLD RUSH',
      'MONEY MAKER',
      'JACKPOT JUBILEE',
      'BINGO BUCKS',
      'CASH CRAZE',
      'TRIPLE 7S',
      'PENNY PINCHER',
      'DOLLAR DAZE',
      'INSTANT MILLIONS',
      'CASH ATTACK',
      "LUCKY LARRY'S PAYDAY",
      'SCRATCH SCRATCH BANG BANG'
    ],
    emojis: ['🎟️', '💵', '🍀', '💰', '7️⃣', '🤑'],
    spreads: [
      { luck: 2, scam: 1 },
      { nerve: 2, flame: 1 },
      { flame: 2, luck: 1 },
      { scam: 2, nerve: 1 },
      { luck: 2, flame: 1 },
      { nerve: 2, scam: 1 },
      { luck: 1, nerve: 1, scam: 1 },
      { luck: 1, flame: 1, nerve: 1 },
      { scam: 1, flame: 1, luck: 1 },
      { nerve: 1, flame: 1, scam: 1 },
      { luck: 3 },
      { luck: 1, nerve: 1, scam: 1, flame: 1 }
    ],
    abilities: [
      {
        name: 'LUCKY 7',
        emoji: '7️⃣',
        desc: '+4 to a roll. Twice per run.',
        charges: 2,
        effect: 'boost',
        amount: 4,
        weight: 16
      },
      {
        name: 'INSTANT CASH',
        emoji: '💵',
        desc: '+3 chips. Twice per run.',
        charges: 2,
        effect: 'chips',
        amount: 3,
        weight: 18
      },
      {
        name: 'DOUBLE YOUR MONEY',
        emoji: '👓',
        desc: 'Double a winning payout. Once per run.',
        charges: 1,
        effect: 'multiply',
        multiplier: 2,
        weight: 15
      },
      {
        name: 'INSTANT WIN',
        emoji: '🏆',
        desc: 'Auto-succeed one check. Once per run.',
        charges: 1,
        effect: 'force',
        weight: 12
      },
      {
        name: 'SECOND CHANCE',
        emoji: '🛡️',
        desc: 'Your next lost check costs 0. Once per run.',
        charges: 1,
        effect: 'shield',
        weight: 13
      },
      {
        name: 'CLAIM PRIZE',
        emoji: '💰',
        desc: '+7 chips. Once per run.',
        charges: 1,
        effect: 'chips',
        amount: 7,
        weight: 10
      },
      {
        name: 'TRIPLE THREAT',
        emoji: '💥',
        desc: 'Triple a winning payout. Once per run.',
        charges: 1,
        effect: 'multiply',
        multiplier: 3,
        weight: 5
      },
      {
        name: 'FREE TICKET',
        emoji: '🎲',
        desc: '+1 reroll token. Once per run.',
        charges: 1,
        effect: 'reroll',
        weight: 6
      }
    ]
  };

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function weightedPick(list) {
    const total = list.reduce((sum, item) => sum + (item.weight || 1), 0);
    let roll = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      roll -= list[i].weight || 1;
      if (roll <= 0) return Object.assign({}, list[i]);
    }
    return Object.assign({}, list[list.length - 1]);
  }

  function makeScratchOff() {
    const game = pick(SCRATCH_OFF.games);
    const prize = pick(SCRATCH_OFF.prizes);
    const price = pick(SCRATCH_OFF.tickets);
    const ability = weightedPick(SCRATCH_OFF.abilities);
    ability.id = 'scratch-' + game.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 9999);
    return {
      id: 'scratchoff',
      name: game,
      kind: 'NJ LOTTERY SCRATCH-OFF',
      emoji: pick(SCRATCH_OFF.emojis),
      tagline: 'A $' + price + ' New Jersey scratch-off. Top prize: ' + prize + '.',
      desc: 'You are a $' + price + ' "' + game + '" ticket from New Jersey. The top prize is ' + prize + ', and the odds of winning it are printed in a font too small to legally exist. You have been in a glovebox for two years. You are ready. You are always ready.',
      bonus: Object.assign({}, pick(SCRATCH_OFF.spreads)),
      prize: prize,
      price: price,
      scratchoff: true,
      ability: ability
    };
  }

  /* ------------------------------------------------------------------ */
  /*  ORIGINS — the lottery half. What your ticket says about you.       */
  /* ------------------------------------------------------------------ */
  const ORIGINS = [
    {
      id: 'saint',
      name: 'SCRATCH-OFF SAINT',
      emoji: '🎟️',
      desc: 'You have never won anything, but you have never stopped scratching. The gods respect the grind. The gods also own the gas station.',
      effect: '+1 reroll token.'
    },
    {
      id: 'prophet',
      name: 'POWERBALL PROPHET',
      emoji: '🔮',
      desc: 'You see the numbers in your dreams. They are mostly sixes. You take this as a sign and not, as your doctor suggests, a sleep disorder.',
      effect: 'Your lucky number pays +3 chips instead of +1.'
    },
    {
      id: 'keno',
      name: 'KENO KID',
      emoji: '🐎',
      desc: 'You were raised by a race track. You have a healthy relationship with risk and an unhealthy relationship with hot dogs. The track has a healthy relationship with your college fund.',
      effect: '+2 extra chips whenever you clear a scene.'
    },
    {
      id: 'banshee',
      name: 'BINGO BANSHEE',
      emoji: '👻',
      desc: 'You died once, briefly, in a bingo hall. You came back with a coupon and a scream. The coupon is expired. The scream is not.',
      effect: 'Start with DOUBLE VISION: your next win pays double.'
    }
  ];

  /* ------------------------------------------------------------------ */
  /*  SCRATCH CARDS — one free comp per visit. The foil is the fun part. */
  /* ------------------------------------------------------------------ */
  const CARDS = [
    {
      id: 'fiver',
      name: 'LOOSE FIVER',
      emoji: '💵',
      weight: 22,
      desc: '+5 chips.',
      type: 'chips',
      amount: 5,
      color: 'green'
    },
    {
      id: 'tenner',
      name: 'STRAY TENNER',
      emoji: '💰',
      weight: 13,
      desc: '+10 chips.',
      type: 'chips',
      amount: 10,
      color: 'gold'
    },
    {
      id: 'reroll',
      name: 'SECOND CHANCE',
      emoji: '🎲',
      weight: 18,
      desc: '+1 reroll token.',
      type: 'reroll',
      color: 'cyan'
    },
    {
      id: 'boost',
      name: 'LUCKY STREAK',
      emoji: '🍀',
      weight: 18,
      desc: '+3 on your next roll.',
      type: 'boost',
      color: 'green'
    },
    {
      id: 'insurance',
      name: 'HOUSE ERROR',
      emoji: '🧾',
      weight: 11,
      desc: 'Your next lost check costs 0 chips.',
      type: 'insurance',
      color: 'cyan'
    },
    {
      id: 'double',
      name: 'DOUBLE VISION',
      emoji: '👓',
      weight: 8,
      desc: 'Your next win pays double.',
      type: 'double',
      color: 'pink'
    },
    {
      id: 'jackpot',
      name: 'MINI JACKPOT',
      emoji: '🎰',
      weight: 5,
      desc: '+20 chips. The machine is being weirdly nice.',
      type: 'chips',
      amount: 20,
      color: 'gold'
    },
    {
      id: 'cursed',
      name: 'CURSED PENNY',
      emoji: '🪙',
      weight: 5,
      desc: '−2 chips and +1 reroll. It followed you home.',
      type: 'cursed',
      color: 'purple'
    }
  ];

  /* ------------------------------------------------------------------ */
  /*  THE PIT STOP — shop. Prices are in chips, sanity not accepted.     */
  /* ------------------------------------------------------------------ */
  const SHOP = [
    {
      id: 'reroll',
      name: 'REROLL TOKEN',
      emoji: '🎲',
      price: 3,
      desc: 'One more chance, because the last chance was defective.'
    },
    {
      id: 'boost',
      name: 'LUCKY CIGARETTE',
      emoji: '🚬',
      price: 2,
      desc: '+3 on your next roll. Do not inhale the luck.'
    },
    {
      id: 'insurance',
      name: 'HOUSE INSURANCE',
      emoji: '🧾',
      price: 3,
      desc: 'Your next lost check costs 0 chips. Terms apply. There are no terms.'
    },
    {
      id: 'mystery',
      name: 'MYSTERY BOX',
      emoji: '📦',
      price: 4,
      desc: 'A box. It is a mystery. Gary says it is "mostly chips."'
    },
    {
      id: 'gary',
      name: "GARY'S SPECIAL",
      emoji: '🧔',
      price: 6,
      desc: 'Gary scratches a card with his own thumbnail and hands you whatever is under the foil.'
    }
  ];

  /* ------------------------------------------------------------------ */
  /*  THE SLOT MACHINE — pair returns your chip. Triples are dreams.     */
  /* ------------------------------------------------------------------ */
  const SLOT = [
    { id: 'cherry', emoji: '🍒', weight: 28, triple: 4 },
    { id: 'lemon', emoji: '🍋', weight: 24, triple: 6 },
    { id: 'bell', emoji: '🔔', weight: 20, triple: 10 },
    { id: 'star', emoji: '⭐', weight: 15, triple: 20 },
    { id: 'fire', emoji: '🔥', weight: 10, triple: 40 },
    { id: 'clover', emoji: '🍀', weight: 3, triple: 100 }
  ];
  const SLOT_COST = 1;
  const SLOT_PAIR_PAY = 1;

  /* ------------------------------------------------------------------ */
  /*  SCENES — seven are drawn per run. The other five are jealous.      */
  /* ------------------------------------------------------------------ */
  const SCENES = [
    {
      id: 'gas-station',
      title: 'THE GAS STATION AT THE EDGE OF FOREVER',
      emoji: '⛽',
      blurb: 'The pumps are staffed by a skeleton in a name tag that says BRAD. The prices are in blood or exact change. A lottery machine hums in the corner like it knows something.',
      options: [
        {
          label: 'Sweet-talk Brad into free premium',
          stat: 'scam',
          dc: 11,
          win: "Brad's jaw unhinges in what you choose to read as a smile. He comps you the good stuff and a bag of expired pork rinds.",
          lose: 'Brad has heard every line since 1974. He charges you a talking fee.'
        },
        {
          label: 'Siphon the gas with your mouth',
          stat: 'nerve',
          dc: 12,
          win: 'You taste the rainbow. The rainbow tastes like gasoline. You are alive and also slightly psychic now.',
          lose: 'You swallow approximately one (1) ghost. Brad laughs until his skull falls off.'
        },
        {
          label: 'Scratch the last lottery ticket in the machine',
          stat: 'luck',
          dc: 10,
          win: "Three cherries and a phone number. You'll call it later. You always say that.",
          lose: "It's a coupon for a free colonoscopy. The machine accepts no refunds."
        }
      ]
    },
    {
      id: 'bingo',
      title: 'THE BINGO HALL OF BROKEN DREAMS',
      emoji: '🎱',
      blurb: 'Every table is full of ghosts playing bingo for their old Social Security checks. The caller is a woman with too many arms and a voice like a smoke alarm.',
      options: [
        {
          label: 'Take a seat and play a card',
          stat: 'luck',
          dc: 11,
          win: 'B-9. The ghosts shriek. You win a jar of nickels and a haunted cough drop.',
          lose: 'You mishear N-34 as N-43 and the ghosts throw their dentures at you.'
        },
        {
          label: 'Pose as the new caller',
          stat: 'scam',
          dc: 12,
          win: "You call O-69 and the room loses its collective mind. You pocket the pot during the riot.",
          lose: "You call BINGO by accident. The spirits take this personally."
        },
        {
          label: 'Light the memorial candles',
          stat: 'flame',
          dc: 10,
          win: 'Every candle catches at once. The ghosts weep and tip you in phantom quarters you can somehow spend.',
          lose: "You light the curtains. The ghosts are already dead, but the fire marshal isn't."
        }
      ]
    },
    {
      id: 'pawn',
      title: 'THE PAWN SHOP OF REGRETS',
      emoji: '🪙',
      blurb: "Behind the counter: a man made entirely of receipts. Everything here was somebody's wedding ring, or their grandmother's urn, or both.",
      options: [
        {
          label: 'Haggle for the mystery box',
          stat: 'scam',
          dc: 12,
          win: 'It is a box of mystery! Inside: a lighter, a lottery ticket, and a tooth that is not yours.',
          lose: 'The receipt man itemizes your last four bad decisions and charges you for the audit.'
        },
        {
          label: "Pawn something you'll regret",
          stat: 'nerve',
          dc: 11,
          win: 'You pawn your left shoe. You feel lighter already. Unrelated: your left foot is now lucky.',
          lose: "You try to pawn a memory. The receipt man says memories are worth negative three dollars, then takes your shoe anyway."
        },
        {
          label: 'Buy back your own losing ticket',
          stat: 'luck',
          dc: 13,
          win: 'You buy back the ticket you lost with. It hits. The universe folds itself into a small, screaming cube.',
          lose: "It loses again, but now it's your fault specifically."
        }
      ]
    },
    {
      id: 'vending',
      title: 'THE VENDING MACHINE THAT KNOWS YOUR NAME',
      emoji: '🥤',
      blurb: "It has no brand. It has a camera. It has been waiting. 'HELLO,' it says in the voice of your childhood dentist. 'I HAVE YOUR FAVORITE SNACK. I HAVE HAD IT FOR FORTY YEARS.'",
      options: [
        {
          label: 'Negotiate with the machine',
          stat: 'scam',
          dc: 12,
          win: "You convince it you're the repair guy. It dispenses a lifetime supply of pretzels and one (1) unmarked bill.",
          lose: 'It calls you by your full legal name and refuses service. The pretzels are watching you now.'
        },
        {
          label: 'Kick it exactly right',
          stat: 'nerve',
          dc: 11,
          win: 'The machine apologizes. You have never felt so powerful. A thousand chips clatter into the tray.',
          lose: 'The machine kicks back. You respect it. Your shin does not.'
        },
        {
          label: 'Melt the lock with your lighter',
          stat: 'flame',
          dc: 12,
          win: 'The lock becomes soup. Inside: chips, cough drops, and a Polaroid of you that has not been taken yet.',
          lose: 'You set your sleeve on fire. The machine sells you a fire extinguisher for nine dollars.'
        }
      ]
    },
    {
      id: 'motel',
      title: 'THE MOTEL 6,000',
      emoji: '🛏️',
      blurb: "The clerk is a small dog in a bow tie. The vacancy sign is always on. There is always a room. There has always been a room. Room 13 has your name on the doorknob. It's spelled wrong.",
      options: [
        {
          label: 'Stay in Room 13',
          stat: 'luck',
          dc: 12,
          win: 'The room contains a mirror that shows you as a winner. You look great. You find chips in the bible.',
          lose: 'You wake at 3:33 AM to a wet cough and a bill for a minibar you never touched. The dog is holding your wallet.'
        },
        {
          label: 'Pretend to be the health inspector',
          stat: 'scam',
          dc: 11,
          win: 'The dog comps your stay and gives you a coupon for the waffle iron. You did not inspect anything.',
          lose: 'The dog asks for your badge. You show it a Blockbuster card. The dog is disappointed in you, specifically.'
        },
        {
          label: 'Sleep in the ice machine',
          stat: 'nerve',
          dc: 13,
          win: "You are cold, but you are free. You dream of an enormous jackpot. You wake holding a stranger's casino loyalty card.",
          lose: "You are ejected through the ice chute at four in the morning and into the motel's outdoor pool, which is also the parking lot."
        }
      ]
    },
    {
      id: 'dog-track',
      title: 'THE DOG TRACK OF THE DAMNED',
      emoji: '🐕',
      blurb: 'The greyhounds are made of smoke and bad intentions. The lure is a dollar bill on a fishing rod. The man beside you is crying into a bucket of popcorn and winning.',
      options: [
        {
          label: 'Bet on the smoke dog named NANCY',
          stat: 'luck',
          dc: 11,
          win: "NANCY wins. NANCY always wins. NANCY gives you a look that says 'you owe me.'",
          lose: "NANCY loses by a nose made of smoke. You suspect she did it on purpose."
        },
        {
          label: 'Swap the lure for a real dollar',
          stat: 'scam',
          dc: 12,
          win: 'The dogs riot. The bookies pay you to leave. The popcorn man salutes you through tears.',
          lose: 'The dogs unionize immediately and you are elected treasurer against your will.'
        },
        {
          label: 'Run the track yourself',
          stat: 'nerve',
          dc: 13,
          win: 'You outrun a dozen smoke hounds and one very confused security guard. A sponsorship deal is incoming.',
          lose: 'You are trampled by a single, extremely apologetic smoke dog.'
        }
      ]
    },
    {
      id: 'church',
      title: 'THE CHURCH OF THE HOLY SCRATCH-OFF',
      emoji: '⛪',
      blurb: 'The televangelist is named Pastor Dollar. He has a microphone made of teeth. The congregation is scratching cards in perfect unison, snot and tears and hope.',
      options: [
        {
          label: 'Fake a miracle',
          stat: 'scam',
          dc: 12,
          win: "You 'heal' a volunteer's credit score. The plate comes to you. Pastor Dollar winks with both eyes.",
          lose: "Pastor Dollar asks you to repeat the miracle. You produce a coin from a child's ear. It is not your coin. It is not your child."
        },
        {
          label: 'Speak in tongues of fire',
          stat: 'flame',
          dc: 11,
          win: 'The congregation sees the flames and mistakes them for the Holy Ghost. They empty their pockets as an offering.',
          lose: "You singe Pastor Dollar's eyebrows, which are structural. The ushers escort you out with great violence and great courtesy."
        },
        {
          label: 'Tithe 2 chips to the casino gods',
          stat: 'luck',
          dc: 10,
          win: 'The gods of compound interest smile. Your chips come back with friends.',
          lose: 'The offering plate is a mimic. Of course it is a mimic.'
        }
      ]
    },
    {
      id: 'dmv',
      title: 'THE DEPARTMENT OF MYSTIC VEHICLES',
      emoji: '🗂️',
      blurb: 'A waiting room with no exit, no windows, and a number dispenser that has been giving out the number 404 since 1999. Everyone here is technically still in line.',
      options: [
        {
          label: 'Cut the entire line',
          stat: 'nerve',
          dc: 12,
          win: 'You stride past forty dead-eyed citizens to the counter. The clerk rewards initiative with a stamp and a sandwich.',
          lose: 'The line remembers you. The line is older than you. The line has a knife.'
        },
        {
          label: 'Forge the paperwork',
          stat: 'scam',
          dc: 13,
          win: 'You invent a form SO-13B and a clerk notarizes it purely out of relief. Reality updates. You are now legally a vehicle.',
          lose: 'You are now legally a vehicle in the state of Ohio, which is not a state. The paperwork has consequences.'
        },
        {
          label: 'Just wait. Statistically, the line must end.',
          stat: 'luck',
          dc: 9,
          win: 'Against all odds, 404 is called. You get the last of the luck. The clerk nods slowly.',
          lose: 'You are now the line. The next person in line is you. You have been here since 1999.'
        }
      ]
    },
    {
      id: 'karaoke',
      title: 'THE KARAOKE BAR OF SOULS',
      emoji: '🎤',
      blurb: 'The stage is lit by one dying lighter. The crowd is a mixture of the damned and the merely tipsy. The machine knows every song, including yours. It knows yours.',
      options: [
        {
          label: 'Lip sync for your life',
          stat: 'scam',
          dc: 11,
          win: "You mouth 'Total Eclipse of the Heart' with such conviction that a stranger's heart actually eclipses. The crowd throws chips.",
          lose: 'The screen shows the lyrics to your search history. You leave in shame and also in a small fire.'
        },
        {
          label: 'Scream the entire song',
          stat: 'nerve',
          dc: 12,
          win: 'The sound engineer is moved. The sound engineer is deaf. Either way, you win the crowd.',
          lose: 'You shatter the dying lighter on the first note. The bar goes dark. The bar goes feral.'
        },
        {
          label: 'Set the stage on fire (professionally)',
          stat: 'flame',
          dc: 13,
          win: "It's a metaphor! It's a miracle! The bar is full of tiny flames that sing backup. You get the night's tips.",
          lose: "It's not a metaphor. The bartender puts out the fire with your wallet."
        }
      ]
    },
    {
      id: 'alley',
      title: 'THE ALLEY BEHIND THE CASINO',
      emoji: '🦝',
      blurb: "A man named Teeth is crouched by the dumpster with a briefcase of loose chips and a raccoon that works for him. 'You look like somebody who's about to make a good decision,' says Teeth.",
      options: [
        {
          label: 'Negotiate with Teeth',
          stat: 'scam',
          dc: 12,
          win: 'You talk Teeth into paying YOU for the privilege. The raccoon gives you a standing ovation using a trash lid.',
          lose: "Teeth violates the terms of a deal you were not aware you'd agreed to. Your pockets feel lighter."
        },
        {
          label: 'Wrestle the raccoon for the briefcase',
          stat: 'nerve',
          dc: 13,
          win: 'The raccoon respects strength. The raccoon relinquishes the briefcase. The raccoon is now your friend and co-signer.',
          lose: 'The raccoon wins. The raccoon was always going to win. Teeth takes your shoe again.'
        },
        {
          label: 'Just take a chip and run',
          stat: 'luck',
          dc: 10,
          win: 'You palm one (1) chip. Nobody notices. This will not be a recurring theme, but it is a nice moment.',
          lose: 'You palm a raccoon. The raccoon is not a chip. The raccoon is a raccoon.'
        }
      ]
    },
    {
      id: 'chapel',
      title: 'THE WEDDING CHAPEL OF THE KING',
      emoji: '💒',
      blurb: 'An Elvis impersonator who insists he is the real Elvis — and honestly the evidence is mounting — offers a two-for-one wedding to literally anyone. There is a buffet. There is a cash bar. There is a jackpot registry.',
      options: [
        {
          label: 'Marry a stranger for the buffet coupon',
          stat: 'scam',
          dc: 11,
          win: 'You are now married! Your spouse is a lovely person named Deb who also wanted the buffet. You split the winnings and the shrimp.',
          lose: 'You are now married to the Elvis. The Elvis takes half your chips and all your cool.'
        },
        {
          label: 'Object during the ceremony',
          stat: 'nerve',
          dc: 12,
          win: 'The Elvis is so delighted by the drama he tips you personally. The buffet is now free. The Elvis is now your father-in-law.',
          lose: 'You object to your own wedding. The Elvis declares you husband and wife to yourself. You are now legally your own spouse. Your chips are shared.'
        },
        {
          label: 'Win the bouquet toss',
          stat: 'luck',
          dc: 12,
          win: 'You catch it. The bouquet is actually a bundle of scratch cards, all winners. Deb is screaming. You are screaming. The Elvis is crying. It is beautiful.',
          lose: "You catch the bouquet and it catches you back. You're engaged to the bouquet. The buffet coupon is in the bouquet."
        }
      ]
    },
    {
      id: 'atm',
      title: 'THE ATM THAT GIVES BACK',
      emoji: '🏧',
      blurb: "An ATM with a handwritten sign: 'I GIVE BACK.' It does not explain how. There is a small line. Everyone in the line is smiling. That's the scary part.",
      options: [
        {
          label: 'Withdraw chips and thank it',
          stat: 'luck',
          dc: 11,
          win: "The machine dispenses your chips, then a single flower, then a long receipt that reads 'I LOVE YOU.'",
          lose: 'The machine dispenses your chips and then your PIN, out loud, to the whole street.'
        },
        {
          label: 'Hack the ATM with your lighter',
          stat: 'scam',
          dc: 13,
          win: 'You do not hack it so much as flatter it. The ATM opens its tray and confides in you. Free chips, plus gossip about the other machines.',
          lose: "The ATM screams. It's a real scream. Everyone in line screams back. You are asked to leave."
        },
        {
          label: "Just kick it. It's an ATM.",
          stat: 'nerve',
          dc: 11,
          win: "It dispenses chips out of respect. There is a small plaque inside reading 'THANK YOU FOR THE VIOLENCE.'",
          lose: "It dispenses a single coin and a note that says 'NO.' The line laughs at you. The line is now your enemy."
        }
      ]
    }
  ];

  /* ------------------------------------------------------------------ */
  /*  THE HOUSE — final boss. Best of three. No credit.                  */
  /* ------------------------------------------------------------------ */
  const BOSS = {
    title: 'THE HOUSE',
    emoji: '🎰',
    blurb: "At the top of the Strip, the neon stops and THE HOUSE begins: a slot machine the size of a cathedral, all arms and no face. 'WELCOME BACK,' it says, in the voice of every landlord you have ever had. 'BEST OF THREE. YOUR SOUL OR THE JACKPOT.'",
    rules: 'Win 2 of 3 hands. You may wager up to your entire bankroll on each hand. The House does not offer credit, refunds, or emotional support.',
    rounds: [
      {
        name: 'HAND ONE — THE COIN FLIP',
        text: 'The House produces a coin the size of a manhole cover. One side says WIN. The other side says WIN. You are suspicious.',
        options: [
          {
            label: 'Call it in the air',
            stat: 'luck',
            dc: 14,
            win: 'The coin lands on its edge. The House calls that a win for you, then quietly files an incident report.',
            lose: "The coin lands on WIN. For the House. It's a technicality, and technicalities are the House's whole thing."
          },
          {
            label: 'Cheat the flip',
            stat: 'scam',
            dc: 14,
            win: 'You palm the coin and replace it with a poker chip. The House is impressed, then bills you for the coin.',
            lose: 'The House has 4,000 cameras and one of them is your mother. She is disappointed.'
          }
        ]
      },
      {
        name: 'HAND TWO — THE ARM WRESTLE',
        text: "An arm extends from the machine. It is enormous, hairy, and wearing a watch that says YOUR TIME IS UP. The House does not have a body. The arm is a loaner.",
        options: [
          {
            label: 'Flex back',
            stat: 'nerve',
            dc: 15,
            win: 'You slam the arm down. The House congratulates you by dispensing a commemorative towel and a small amount of respect.',
            lose: 'The arm wins. The arm is gracious about it. The arm takes your chips and your parking validation.'
          },
          {
            label: 'Apply fire to the elbow',
            stat: 'flame',
            dc: 15,
            win: "You find the arm's weak point: it hates being warm. It taps out and offers you a sponsorship.",
            lose: 'The arm is fireproof. The arm is also, somehow, your father. He asks why you never call.'
          }
        ]
      },
      {
        name: 'HAND THREE — THE LAST FLICK',
        text: "The House opens a tiny door in its chest. Inside is a wick. Above the wick is the Eternal Jackpot, glowing like a city you can't afford. 'ONE FLICK,' it says. 'MAKE IT COUNT.'",
        options: [
          {
            label: 'One perfect flick',
            stat: 'flame',
            dc: 16,
            win: 'The flame catches. The jackpot roars. Every slot machine in the city pays out at once, and for one glorious second, everyone is rich.',
            lose: "Your lighter clicks. Nothing. The House says 'TYPICAL' and the wick goes out."
          },
          {
            label: 'Bluff the House into flicking it for you',
            stat: 'scam',
            dc: 16,
            win: 'You convince the House that lighting your own wick is, legally, arson. It flicks the wick itself. You win by paperwork.',
            lose: 'The House has read every contract ever written. It hands you a pen and a bill for the flame.'
          }
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------ */
  /*  Copy & flavor                                                      */
  /* ------------------------------------------------------------------ */
  const TAGLINES = [
    'The house always wins. You are not the house.',
    'A roleplaying game of bad odds and worse decisions.',
    'Your lighter has one flick left. Spend it wisely.',
    'D&D, if D&D owed money to a raccoon.',
    'Statistically, you should walk away. You will not.',
    'The chips are fake. The regret is real.',
    'One more hand. One more hand. One more hand.'
  ];

  const ENDINGS = {
    jackpot: {
      kicker: 'THE ETERNAL JACKPOT',
      title: 'YOU HIT IT',
      emoji: '🎰',
      text: 'You hit the Eternal Jackpot. The lights in the city flicker — not from strain, but from respect. Somewhere, a slot machine weeps. You are now legally a folk hero in three counties and a person of interest in two. The House gives you a commemorative pen and a look that says it will remember this.',
      scoreLabel: 'FINAL HAUL',
      bonus: 25
    },
    broke: {
      kicker: 'OUT OF CHIPS',
      title: 'THE HOUSE ALWAYS WINS',
      emoji: '💸',
      text: "You are down to your last chip, and then you are down to no chips. A clerk in a small hat escorts you from the premises. Your lighter is repossessed. The raccoon gets your shoes. The House always wins — but honestly, it was a close thing.",
      scoreLabel: 'DIED WITH',
      bonus: 0
    },
    house: {
      kicker: 'THE HOUSE COLLECTS',
      title: 'THE HOUSE ALWAYS WINS',
      emoji: '🎰',
      text: 'The House takes the last hand. Your lighter is repossessed. Your name is entered into a ledger that is also a menu. Somewhere in the back, Pastor Dollar is already selling your story as a cautionary tale. The buffet is closed.',
      scoreLabel: 'LEFT WITH',
      bonus: 0
    },
    cashout: {
      kicker: 'YOU WALKED AWAY',
      title: 'A SENSIBLE MISTAKE',
      emoji: '🚪',
      text: 'You take the money and run. Somewhere, a slot machine screams your name and is politely ignored. You buy a sensible sandwich. You sleep for eleven hours. The universe files a complaint and you frame it.',
      scoreLabel: 'BANKED',
      bonus: 0
    }
  };

  const TIERS = [
    { min: 120, title: 'THE HOUSE, NOW', sub: 'You own the casino. The casino owns you. It is complicated.' },
    { min: 80, title: 'PATRON SAINT OF THE JACKPOT', sub: 'Small children will rub your head for luck. It will not help them.' },
    { min: 50, title: 'BARON OF THE BUFFET LINE', sub: 'You are legally allowed to cut the line. You have earned this.' },
    { min: 30, title: 'DUKE OF THE DIME TRAY', sub: 'The coins know your name. The coins are afraid of you.' },
    { min: 15, title: 'PRINCE OF THE PENNY SLOTS', sub: 'A minor noble. A major problem. A lifetime free beverage.' },
    { min: 0, title: 'COMPED ROOM AT THE MOTEL 6,000', sub: 'The dog in the bow tie respects you. That is enough.' }
  ];

  const NAMES = {
    first: ['Darlene', 'Cletus', 'Tammy', 'Rocco', 'Deb', 'Bex', 'Marv', 'Kiki', 'Duke', 'Rhonda', 'Gary', 'Lupe', 'Skeeter', 'Brandy', 'Otis', 'Wanda', 'Chad', 'Delores', 'Manny', 'Trish', 'Vern', 'Nita', 'Bo', 'Cassandra', 'Hank', 'Peaches', 'Sal', 'Junie', 'Midge', 'Tank'],
    last: ['Two-Slots', 'Nickelback', 'Ashtray', 'Coinmouth', 'McJackpot', 'Bingo', 'Cashout', 'Lightfinger', 'Pennywise', 'Buffet', 'Scratch', 'Houseedge', 'Fivebucks', 'NoRefunds', 'Winstreak', 'Dimebag', 'Allin', 'Luckless', 'Raccoon', 'Freebies', 'Token', 'Leisure', 'Oddsbody']
  };

  const HOWTO = [
    {
      n: '01',
      title: 'SCRATCH YOUR BIRTH CARD',
      text: 'Your stats are not chosen. They are revealed, like a rash. Scratch the foil to find your LUCK, NERVE, SCAM, and FLAME.'
    },
    {
      n: '02',
      title: 'PICK A HERO & AN ORIGIN',
      text: 'Your hero is your class: a torch lighter, a bottle of Corona, a Powerball ticket, or a freshly printed NJ scratch-off with randomly generated stats and powers. Your Origin is your lottery fate: a stat bonus, a re-roll, or a curse with good branding.'
    },
    {
      n: '03',
      title: 'SURVIVE SEVEN SCENES',
      text: 'Each scene offers three bad ideas. Pick one, choose a wager, and roll d20 + stat against the House Number. Win and double your wager. Lose and it is gone.'
    },
    {
      n: '04',
      title: 'SPEND, SCRATCH, SPIN',
      text: 'At each Pit Stop you get one free scratch card, a shop full of questionable upgrades, and a slot machine with a 100-chip dream in it.'
    },
    {
      n: '05',
      title: 'BEAT THE HOUSE',
      text: 'Two out of three hands against The House itself. Win and take the Eternal Jackpot. Or cash out early like someone with a functioning survival instinct.'
    },
    {
      n: '06',
      title: 'REMEMBER THE ONLY RULE',
      text: 'Chips are your bankroll, your health bar, and your self-worth. At zero chips you are broke, which in this city is a medical condition. The House does not accept apologies.'
    }
  ];

  const FINE_PRINT = [
    'No real money. No real lighters. Please do not gamble your actual rent.',
    'The slot machine has a house edge. That is not a bug, that is the entire point.',
    'Side effects of the Eternal Jackpot may include: local fame, mild haunting, and the inability to stop talking about it.',
    'The raccoon is a co-signer, not a financial advisor.',
    'The House rolls a dodecahedron with twenty outcomes. Geometry has filed a complaint.',
    'If you are reading this in a real casino, put the phone down.'
  ];

  return {
    START_CHIPS,
    SCENES_PER_RUN,
    STAT_ORDER,
    STATS,
    LIGHTERS,
    SCRATCH_OFF,
    makeScratchOff,
    ORIGINS,
    CARDS,
    SHOP,
    SLOT,
    SLOT_COST,
    SLOT_PAIR_PAY,
    SCENES,
    BOSS,
    TAGLINES,
    ENDINGS,
    TIERS,
    NAMES,
    HOWTO,
    FINE_PRINT
  };
})();
