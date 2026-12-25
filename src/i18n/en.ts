/**
 * Every word of the website that is not in a Markdown file under src/content/, in English.
 * This file is the source: each other language has a file of exactly the same shape beside
 * it (ja.ts, de.ts …), checked against this one by `npm run check:i18n`.
 *
 * Conventions:
 * - A key ending in `Html` is put on the page as HTML and may hold tags; everything else is
 *   plain text (write real characters, never entities such as &amp;).
 * - A function takes the facts that vary (a count, a name, a date already written out in the
 *   reader's language, a link) and returns the finished sentence, so each language can
 *   order its words and choose its plurals freely.
 * - Links are handed in as arguments, already pointing at the right language, so no path
 *   is ever written out in these files.
 * - Fish, pack, prop and style names are not here: they come from the app, in
 *   src/data/*.json, in every language.
 */

const en = {
  /** How this language writes a few small things. */
  format: {
    /** Between the items of a plain list: "Minimal, Deep Ocean, Pond". */
    listSeparator: ', ',
  },

  app: {
    /** The app's name on the App Store. */
    name: 'Companions - Widget Pets',
    tagline: 'A tiny aquarium on your Home Screen.',
    subtitle: 'Your fish swim around right on your widget, all day long.',
    oneLiner:
      'Companions is a free iPhone app that puts a little animated aquarium, or a garden of butterflies and bees, in a Home Screen widget: pick your fish and bugs, name them, and watch them every time you look at your phone.',
    madeIn: 'South Korea',
  },

  /** The link preview card (public/og/<language>.png, drawn by `npm run og`). */
  og: {
    titleHtml: 'A tiny aquarium on your Home&nbsp;Screen.',
    text: 'Your fish swim around right on your widget, all day long.',
    facts: 'Free on the App Store · iPhone, iPad, Mac and Apple Watch',
    imageAlt: (appName: string, tagline: string) => `${appName}: ${tagline}`,
  },

  /** Words that search engines read but visitors do not see (structured data). */
  ld: {
    jobTitle: 'Independent app developer',
    /** Other things people call the app when they search for it. */
    alternateNames: ['Companions aquarium widget', 'Companions fish tank widget', 'Companions garden widget', 'Companions butterfly widget'],
    offer:
      'Free download with the starter fish, the Freshwater Pack and three garden bugs; more fish and bugs come in one-time packs or the All Fish + Bugs unlock.',
    features: (c: { species: number; packs: number; bugs: number; bugPacks: number; props: number }) => [
      'Animated aquarium Home Screen widget in small, medium and large, and extra large on iOS 27',
      `${c.species} fish species in ${c.packs} packs, each tank keeps up to five fish`,
      `Animated garden widget with ${c.bugs} butterflies, moths and other bugs in ${c.bugPacks} packs`,
      `Nine water styles and ${c.props} props to arrange in a tank or a garden`,
      'Time, date, weather, step goal, Moon phase, day counter, countdown and clock complications in a corner',
      'StandBy, Apple Watch and Mac (iPhone widgets) support',
      'Share tanks and gardens with friends as codes or pictures',
      'No account, no advertising, no tracking',
    ],
  },

  common: {
    skipToContent: 'Skip to content',
    breadcrumb: 'Breadcrumb',
    updated: (date: string) => `Updated ${date}`,
  },

  nav: {
    /** Accessible names of the navigation landmarks. */
    site: 'Site',
    homeLabel: 'Companions home',
    menu: 'Menu',
    /** The top bar and its menu. Keep these to a word or two. */
    help: 'Help',
    blog: 'Blog',
    fish: 'Fish',
    gardens: 'Gardens',
    styles: 'Styles',
    whatsNew: "What's new",
    support: 'Support',
    press: 'Press kit',
    /** The App Store button in the top bar. */
    download: 'Get the app',
  },

  footer: {
    /** The accessible name of the list of pages. */
    site: 'Companions',
    help: 'Help and questions',
    blog: 'Blog',
    packs: 'Fish and packs',
    gardens: 'Gardens',
    styles: 'Tank styles',
    whatsNew: "What's new",
    press: 'Press kit',
    support: 'Support',
    privacy: 'Privacy policy',
    /** The line beside the two faces, as at the foot of the app's Settings page. */
    madeWith: 'Developed with ♡ in South Korea',
    legal: (year: number, owner: string) =>
      `© ${year} ${owner}. Apple, the Apple logo, iPhone, iPad, Mac, Apple Watch and App Store are trademarks of Apple Inc.`,
    /** The accessible name of the list of languages. */
    language: 'Language',
  },

  badge: {
    label: 'Download Companions on the App Store',
    alt: 'Download on the App Store',
  },

  /** A live tank's description for screen readers. */
  tank: {
    label: (size: 'small' | 'medium' | 'large' | 'watch', style: string, count: number) =>
      `A ${size} ${style} tank with ${count} fish`,
    /** The same for a garden, which has bugs in it. */
    gardenLabel: (size: 'small' | 'medium' | 'large' | 'watch', style: string, count: number) =>
      `A ${size} ${style} garden with ${count} ${count === 1 ? 'bug' : 'bugs'}`,
    /** A fish that has been given a name: "Bubbles, a Clownfish". */
    namedFish: (name: string, species: string) => `${name}, a ${species}`,
  },

  /** The home page's opening: the sea, and the phone it turns into. */
  hero: {
    /** The headline, in two lines. */
    titleHtml: 'A tiny aquarium<br />on your Home&nbsp;Screen.',
    lead: 'Companions is a free aquarium widget for iPhone. Your fish swim there all day.',
    /** Under the App Store badge: a tap drops a pinch of food. */
    tap: 'Tap the water to feed them.',
    /** Over the phone, once the sea has become the widget on it. */
    fitsTitle: 'All of it fits in a widget.',
    fitsHtml: (to: { ipad: string; mac: string; standby: string; watch: string }) =>
      `Small, medium or large, on your iPhone, <a href="${to.ipad}">iPad</a> and <a href="${to.mac}">Mac</a>, in <a href="${to.standby}">StandBy</a> and on <a href="${to.watch}">Apple Watch</a>.`,
    phoneAlt: 'An iPhone Home Screen with the Companions aquarium widget',
  },

  home: {
    title: (appName: string) => `${appName}: aquarium and garden widgets for iPhone`,
    description: (species: number) =>
      `Companions is a free aquarium widget for iPhone. Pick from ${species} fish and watch them swim on your Home Screen all day, or keep a garden widget of butterflies and bees.`,

    gardens: {
      title: 'Swipe up for a garden.',
      /** Follows the title: "it" is the garden. `url` is the gardens' page. */
      textHtml: (url: string) =>
        `It has a <a href="${url}">widget of its own</a>, where butterflies, moths, a bee and one slow caterpillar go from flower to flower.`,
    },

    fish: {
      title: 'Pick your fish.',
      lead: (species: number) =>
        `There are ${species} of them, from a goldfish to a megalodon. Eight are free, and the others come in packs of five that you buy once and keep.`,
      /** Both end in a list of the packs' names, each a link to its page. */
      packsHtml: (list: string) => `The packs: ${list}.`,
      bugsHtml: (count: number, list: string) => `And ${count} bugs for the garden: ${list}.`,
    },

    calm: {
      title: 'Easy to look after.',
      text: "Nothing needs feeding or cleaning, and nothing ever dies. If you forget about your fish for a month they'll be exactly as happy as you left them.",
      freeHtml: (to: { styles: string; prices: string }) =>
        `The app has no ads and no account to make. Every <a href="${to.styles}">water</a>, every plant and every widget size comes with it, <a href="${to.prices}">free</a>.`,
    },

    questions: {
      title: 'Questions',
      /** The link after each answer. */
      readMore: 'Read more',
      all: 'All questions and answers',
    },

    blog: {
      title: 'From the blog',
      all: 'Read the blog',
    },
  },

  /** Where every page ends: the App Store badge, and a crab walking past it. */
  shore: {
    title: 'Take a few home.',
    /** Only on pages that may not have said it yet. */
    text: 'Companions is a free aquarium and garden widget for iPhone.',
  },

  packGrid: {
    comesWithApp: 'Comes with the app',
    /** A pack that has just been added (`newPacks` in src/data/app.json). */
    newPack: 'New pack',
  },

  help: {
    title: 'Help and questions',
    description:
      'Answers to common questions about the Companions aquarium widget: adding the widget to your Home Screen, fish and packs, gardens and bugs, tank styles, complications, StandBy, Apple Watch, Mac, purchases and privacy.',
    h1: 'Questions, answered.',
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Everything people ask about Companions, in one place. Can't find yours? Email ${email} and a person will answer.`,
    /** The accessible name of the row of links to them. */
    categoriesLabel: 'Categories',
    categories: {
      'getting-started': 'Getting started',
      widgets: 'The widget',
      'fish-and-packs': 'Fish and packs',
      gardens: 'Gardens and bugs',
      'tanks-and-styles': 'Tanks, styles and props',
      complications: 'Complications',
      'other-devices': 'StandBy, Apple Watch, Mac and iPad',
      'privacy-and-purchases': 'Purchases and privacy',
      troubleshooting: 'When something looks wrong',
    },
    fullAnswer: 'Full answer',
    related: 'Related',
    stuckTitle: 'Still stuck?',
    /** `email` is the support address, already a link; `helpUrl` is the help index. */
    stuckHtml: (email: string, helpUrl: string) =>
      `Email ${email} with your iPhone model and iOS version and we'll sort it out. <a href="${helpUrl}">Back to all questions</a>.`,
  },

  blog: {
    title: 'Blog: iPhone widget ideas, app picks and guides',
    description:
      'The best aquarium, pet and cute widget apps for iPhone, aesthetic Home Screen ideas, fish facts and step-by-step guides to the Companions aquarium widget.',
    h1: 'Ideas for a happier Home Screen.',
    lead: 'Widget and pet apps worth trying, Home Screen ideas, fish facts and step-by-step guides, from the two people who make Companions.',
    /** The accessible name of the row of topic links. */
    topicsLabel: 'Topics',
    /** The blog's topics: each one's name, and the line under its heading on the blog's page. */
    categories: {
      'app-picks': {
        name: 'App picks',
        lead: 'Widget, pet and cozy apps worth a place on your iPhone.',
      },
      'home-screen': {
        name: 'Home Screen ideas',
        lead: 'Colours, layouts and widgets for a Home Screen you enjoy unlocking.',
      },
      fish: {
        name: 'Fish and bugs',
        lead: 'Fish and butterfly facts, name ideas and themed tanks to build.',
      },
      guides: {
        name: 'Companions guides',
        lead: 'Step by step through the widget, StandBy, Apple Watch, Mac and everything in the app.',
      },
      troubleshooting: {
        name: 'Troubleshooting',
        lead: 'When a widget misbehaves: what to check, in order.',
      },
    },
    by: (author: string) => `By ${author}`,
    /** How long a post takes to read, in whole minutes. */
    readingTime: (minutes: number) => `${minutes} min read`,
    onThisPage: 'On this page',
    more: 'Keep reading',
    /** The blog's name in feed readers. */
    feedTitle: 'The Companions blog',
    /** The link to the blog's RSS feed. */
    feed: 'RSS feed',
  },

  packs: {
    title: 'Every fish and every pack',
    description: (c: { species: number; free: number; bugs: number }) =>
      `All ${c.species} fish in the Companions aquarium widget, pack by pack, and the ${c.bugs} bugs in its garden: the ${c.free} free fish, what each pack holds, and how All Fish + Bugs works.`,
    h1: 'Every fish, every pack.',
    lead: (free: number) =>
      `The app comes with ${free} free fish: the three every tank starts with and the five of the Freshwater Pack. The other packs you buy once and keep, or all together with All Fish + Bugs.`,
    bugsTitle: 'And the bugs.',
    /** `url` is the gardens' page. */
    bugsLeadHtml: (url: string) =>
      `Butterflies, moths, a bee and a caterpillar live in <a href="${url}">the garden</a>, next to your tanks. The first three come with the app.`,
    /** The name of the list of packs, for search engines. */
    listName: 'Fish and bug packs in Companions',
    howTitle: 'How packs work',
    howHtml: [
      'A pack is a one-time purchase through the App Store, in your local currency. Buy it on your iPhone and it is yours on your iPad too, under the same Apple Account; Restore Purchases in Settings brings it back on a new device. Nothing expires, and nothing in a tank is ever taken away.',
      "<strong>All Fish + Bugs</strong> comes two ways: a one-time lifetime unlock, or a monthly plan while you want it. Either way it opens every pack, fish and bugs alike, every pack added later, and the complications (such as the time, the weather or a countdown in a tank's corner). If a monthly plan lapses, the animals you already added stay; only adding new ones from those packs waits until it is renewed.",
      'Prices are shown in the app, under Settings, in your own currency.',
    ],
  },

  /** One pack's page. */
  pack: {
    /** `fish` is the pack's fish names, already joined as a list. */
    title: (pack: string, fish: string) => `${pack}: ${fish}`,
    description: (c: { tagline: string; pack: string; count: number; fish: string; free: boolean }) =>
      `${c.tagline} The ${c.pack} in the Companions aquarium widget holds ${c.count} fish: ${c.fish}. ${c.free ? 'It comes with the app for free.' : 'A one-time in-app purchase, or part of All Fish + Bugs.'}`,
    fishAlt: (fish: string) => `${fish} as drawn in Companions`,
    /**
     * A sentence about one fish: how it moves (`swim`) and, when `scale` is not 1, how big
     * it is drawn beside a standard fish (1.2 is 20% bigger, 0.9 is a touch smaller).
     * `fish` is the name as the app shows it; it cannot be inflected, so build the
     * sentence around it.
     */
    fishText: (fish: string, swim: 'swimmer' | 'floater' | 'creeper' | 'uprightCreeper' | 'crawler', scale: number) => {
      const how = {
        swimmer: 'swims mid-water, gliding briskly with a little rise and fall',
        floater: 'floats rather than swims: it hangs anywhere a fish might, drifting slowly',
        creeper:
          'keeps to the bed and inches along it, so slowly it is hardly seen to move, leaning a little with its way',
        uprightCreeper: 'keeps to the bed and creeps along it, so slowly it is hardly seen to move',
        crawler: 'walks the bed at a scuttle, a touch up and down as its legs go',
      }[swim];
      const size =
        scale > 1
          ? `, and is drawn ${Math.round((scale - 1) * 100)}% bigger than a standard fish`
          : scale < 1
            ? ', and is drawn a touch smaller than a standard fish'
            : '';
      return `The ${fish.toLowerCase()} ${how}${size}.`;
    },
    /** A true thing about the real animal, for the packs that have them: by species id. */
    facts: {
      rock_goby: 'Its belly fins are joined into a sucker, so it can hold on to a rock when a wave comes in.',
      crab: 'Most crabs walk sideways, because that is the way their legs bend.',
      cuttlefish: 'A cuttlefish has three hearts, and can change colour in less than a second.',
      hermit_crab: 'It lives in an empty shell, and moves into a bigger one as it grows.',
      sea_urchin: 'A sea urchin gets about on hundreds of tiny tube feet.',
      plesiosaur: 'Not a dinosaur but a sea reptile, which "flew" through the water on four flippers.',
      mosasaur: 'A giant sea lizard. Its nearest living relatives are snakes and monitor lizards.',
      ichthyosaurus: 'A reptile the shape of a dolphin. Its name means "fish lizard".',
      megalodon: 'The biggest shark that ever lived, with teeth up to 18 centimetres long.',
      ammonite: 'A cousin of squid and octopuses that lived in a coiled shell. The last ones died out with the dinosaurs.',
      blue_morpho: 'There is almost no blue in its wings. Tiny ridges on the scales reflect only the blue part of the light.',
      honey_bee: 'Honey bees tell each other where the flowers are by dancing.',
      caterpillar: 'A caterpillar has one job, which is eating. Some grow to a thousand times the weight they hatched at.',
      monarch:
        'Every autumn monarchs fly up to 4,800 kilometres, from Canada and the United States to the mountains of Mexico.',
      cabbage_white: 'One of the most widespread butterflies in the world. Its caterpillars eat cabbages, hence the name.',
      tiger_swallowtail:
        'Some females are almost black instead of yellow, so birds take them for a butterfly that tastes terrible.',
      pink_glasswing:
        'Most of its wings are see-through. It flies low over the rainforest floor, where it is very hard to spot.',
      red_admiral: 'A friendly one: it sometimes lands on people. Its caterpillars live on stinging nettles.',
      blue_swallowtail: 'Also called the Ulysses butterfly. It lives in the rainforests of Australia and New Guinea.',
      buckeye: 'The big eyes on its wings are thought to startle hungry birds.',
      peacock: 'When something bothers it, it flashes its four eyes and rubs its wings together to hiss.',
      sulphur: 'Sulphurs like to gather around a puddle and sip the salts from the mud.',
      zebra_longwing: 'It eats pollen as well as nectar, and lives for months when most butterflies live for weeks.',
      rosy_maple_moth: 'Pink, yellow and very fluffy. Its caterpillars eat maple leaves, and the moth never eats at all.',
      atlas_moth: "One of the largest moths in the world, about 24 centimetres across. Its wing tips look like snakes' heads.",
      white_moth: 'Those feathery antennae are for smelling. A male moth can find a female in the dark by scent alone.',
      luna_moth: 'Its long tails spin as it flies, so bats go for the tails and miss the moth.',
      tiger_moth: 'It hides its orange wings until it is disturbed, then flashes them as a warning: it is poisonous.',
    } as Record<string, string>,
    howTitle: 'How to add these fish',
    step1Html: 'Open Companions and tap the <strong>+</strong> at the end of the tray under the tank.',
    step2Html: (pack: string) => `Find the <strong>${pack}</strong> in the list and tap a fish.`,
    step3FreeHtml: 'It drops into the water with a splash. Give it a name, or keep the one it came with.',
    step3PaidHtml:
      'If the pack is locked, tap <strong>Unlock</strong> and buy the pack once, or All Fish + Bugs for every pack. Then the fish drops into the water with a splash. Give it a name, or keep the one it came with.',
    after:
      'A tank holds five fish, and each widget size keeps its own set, so the small, medium and large tanks can be stocked differently.',
    /** The same for a pack of bugs, whose page shows a garden instead of a tank. */
    garden: {
      description: (c: { tagline: string; pack: string; count: number; bugs: string; free: boolean }) =>
        `${c.tagline} The ${c.pack} in the Companions garden widget holds ${c.count} bugs: ${c.bugs}. ${c.free ? 'It comes with the app for free.' : 'A one-time in-app purchase, or part of All Fish + Bugs.'}`,
      howTitle: 'How to add these bugs',
      step1Html:
        'Open Companions and swipe up on your tank. You are in the garden: tap the <strong>+</strong> at the end of the tray under it.',
      step2Html: (pack: string) => `Find the <strong>${pack}</strong> in the list and tap a bug.`,
      step3FreeHtml: 'It comes down into the garden. Give it a name, or keep the one it came with.',
      step3PaidHtml:
        'If the pack is locked, tap <strong>Unlock</strong> and buy the pack once, or All Fish + Bugs for every pack. Then the bug comes down into the garden. Give it a name, or keep the one it came with.',
      after:
        'A garden holds five bugs, and each widget size keeps its own set. Butterflies and moths land on whatever you plant, so give them a few flowers.',
    },
    others: 'Other packs',
  },

  /** The gardens' own page, at /gardens/. */
  gardens: {
    title: 'Butterfly and garden widget for iPhone',
    description: (bugs: number) =>
      `A tiny garden for your iPhone Home Screen, where butterflies, moths and bees fly about and land on the flowers. The widget is free, with ${bugs} bugs to collect.`,
    h1: 'A garden on your Home Screen.',
    lead: 'Butterflies, moths, a honey bee and one slow caterpillar, out and about in your widget all day. Plant a few flowers and they come down to sit on them.',
    tankLabel:
      'A garden with a tree, a fence, sunflowers, roses and lavender, where a blue morpho, a monarch, a luna moth, a honey bee and a caterpillar go about their day',
    lifeTitle: 'What goes on in there',
    life: [
      {
        title: 'They land on your flowers',
        text: 'A butterfly wanders about, comes down on a rose or a fence post, and sits there opening and closing its wings. The bee hovers. The caterpillar walks.',
      },
      {
        title: 'Rain makes a flower grow',
        text: 'Tap the watering can at the top of the app, then hold a finger on the garden. It rains, a flower comes up, and your bugs fly over for a drink.',
      },
      {
        title: 'No weeding, ever',
        text: 'Nobody goes hungry and nothing dies. Leave the garden for a month and your bugs are just as you left them.',
      },
    ],
    bugsTitle: 'Meet the bugs.',
    bugsLead:
      'Every garden starts with a Blue morpho, a Honey bee and a Caterpillar, and they are free to keep. The others come in packs you buy once, or all together with All Fish + Bugs.',
    plantTitle: 'Plant it your way.',
    plantLead:
      'Tulips, roses, sunflowers, lavender, trees, a bush, a bird\'s nest, a fence, a post box, a watering can. Start from a ready-made garden or an empty one, and drag things about until it feels like yours.',
    /** A small ready-made garden's description for screen readers. */
    plantLabel: (style: string) => `A small ready-made garden in the ${style} style`,
    howTitle: 'How to add the garden widget',
    stepsHtml: [
      'Open Companions and swipe up on your tank. That is your garden, with the first three bugs already in it.',
      'Go back to your Home Screen, touch and hold an empty spot, then tap <strong>Edit</strong> and <strong>Add Widget</strong>.',
      'Search for <strong>Companions</strong> and swipe past the fish tanks to <strong>Garden</strong>.',
      'Pick a size and tap <strong>Add Widget</strong>.',
    ],
    after:
      'The garden and the tank are two separate widgets, so you can keep both on one Home Screen, each with its own animals. The garden works in StandBy, on iPad, on your Mac and on Apple Watch too.',
    questionsTitle: 'Questions about gardens',
    questions: [
      {
        q: 'Is there a butterfly widget for iPhone?',
        a: 'Yes. Companions has a free garden widget where butterflies, moths and bees fly about on your Home Screen all day. It comes in small, medium and large, and in extra large on iOS 27.',
      },
      {
        q: 'Is the garden widget free?',
        a: 'Yes. The garden, its widget in every size, all the flowers and three bugs come with the free app: a blue morpho, a honey bee and a caterpillar. The other fifteen bugs come in three packs you can buy once.',
      },
      {
        q: 'Do the butterflies really move on the widget?',
        a: 'Yes, all day, with the app closed. iOS moves them the way it sweeps the hands of a clock, so nothing runs in the background. In Low Power Mode the movement can look a little choppy.',
      },
      {
        q: 'Do I have to water the garden?',
        a: 'No. Watering makes a flower grow and your bugs come to drink from it, but nothing happens if you never do.',
      },
      {
        q: 'Can I have a fish tank and a garden at the same time?',
        a: 'Yes. They are two widgets from the same app, so you can have either one or both, in any size.',
      },
    ],
    allQuestions: 'All questions and answers',
  },

  styles: {
    title: 'The nine tank styles',
    /** `styles` is the styles' names, already joined as a list. */
    description: (styles: string) =>
      `Every water the Companions aquarium widget comes in: ${styles}. What each looks like, which fish suit it, and how to change the style of a tank.`,
    h1: 'The same glass, different water.',
    lead: 'Every tank and every garden can have its own water. All nine are free, and your widget changes as soon as you pick another.',
    /** The accessible name of the row of nine drops that colour the page itself. */
    pickerLabel: 'Tank style',
    tankLabel: (style: string) => `The ${style} tank style, medium widget size`,
    blurbs: {
      minimal:
        'The blue tank the app launched with: lighter azure at the top, settling into a bright sky blue through the middle, over a white mist. Bright, clean, and the one most fish look best in.',
      deepOcean:
        'Sapphire where the light gets in at the top, falling through navy to an indigo that is all but black at the bottom. Jellyfish glow in it; reef fish pop.',
      pond: 'Sunlit green at the surface deepening to leaf green, turning a touch olive as it meets a bed of warm sand. Made for koi, trout and the pond creatures.',
      reed: 'A cooler, teal-leaning green, the nearest cousin to Minimal in temperature, over a muted tan bed. Switching between the two reads as a change of light rather than a different tank.',
      blossom:
        'Pale cherry-blossom pink at the surface settling into a soft rose, over the same white mist as Minimal. Kept on the cool side of pink so orange and red fish keep their edge.',
      dark: 'As black as the Home Screen allows, for all-black setups: neutral charcoal at the surface falling to true black under the bed, with the glass highlights turned down so it sits quietly among dark icons.',
      pumpkin:
        'Soft pumpkin orange at the surface settling into a deeper orange, over a white mist. Kept short of yellow so the goldfish and the gold koi still stand out.',
      holly:
        'A festive red, the red of a holly berry: a step deeper than the other bright waters, over a faint blush of mist rather than white. It is the water of the ready-made Christmas tanks. Blue and white fish shine in it; the octopus all but disappears.',
      lavender:
        'Minimal and Blossom with the hue turned to the lavender flower: as vivid as a lavender this light can be, over the same white mist. Discus and dartfish suit it.',
    },
    howTitle: "How to change a tank's style",
    stepsHtml: [
      'Open Companions and tap the <strong>⋯</strong> button at the top of the page, then <strong>Edit this tank</strong>.',
      'Open the style menu at the top of the Edit Tank page and pick a water. The tank changes under your finger.',
      'Tap the <strong>✓</strong> at the top of the page to keep the tank. The widget on your Home Screen updates to match.',
    ],
    after:
      'Styles belong to tanks, not to the app: on the My Tanks page you can keep a Blossom small tank and a Dark large tank side by side, and switch which one your widget shows. Gardens come in the same styles.',
  },

  whatsNew: {
    title: "What's new",
    /** `date` is the release date, already written out in the reader's language. */
    description: (version: string, date: string) =>
      `Release notes for the Companions aquarium widget app, version by version. The current version is ${version}, released ${date}.`,
    h1: 'Every version, in order.',
    lead: (version: string, date: string) =>
      `The current version is Companions ${version}, released ${date}. Updates arrive through the App Store.`,
    /** A release's heading in the list: "4.5: Different fish for every tank". */
    heading: (version: string, title: string) => `${version}: ${title}`,
    /** A release's own page title. */
    entryTitle: (version: string, title: string) => `Companions ${version}: ${title}`,
    version: (version: string) => `Version ${version}`,
    all: 'All versions',
  },

  support: {
    title: 'Support',
    description: (email: string) =>
      `Help with the Companions aquarium widget: common fixes, and how to reach the developer at ${email}.`,
    h1: "We'll sort it out.",
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Companions is made by two people, and one of us answers every email personally. Write to ${email}, or use the Email button in the app's Settings, which fills in the details for you.`,
    /** The page's name for search engines. */
    contactName: 'Companions support',
    beforeTitle: 'Before you write',
    beforeHtml: (helpUrl: string) =>
      `Most questions are answered on the <a href="${helpUrl}">help pages</a>. The ones we hear most:`,
    includeTitle: 'What to include',
    include: [
      'Your iPhone model and iOS version (Settings › General › About).',
      "The Companions version, shown at the bottom of the app's Settings.",
      'What you expected and what happened instead. A screenshot or a screen recording helps enormously.',
    ],
    purchasesTitle: 'Purchases and refunds',
    /** `reportUrl` is Apple's refund page, reportaproblem.apple.com. */
    purchasesHtml: (reportUrl: string) =>
      `Packs and All Fish + Bugs are sold by Apple through the App Store, so refunds go through Apple: visit <a href="${reportUrl}" rel="noopener">reportaproblem.apple.com</a>, sign in, and choose the purchase. If a pack you bought shows as locked, open Settings in the app and tap <strong>Restore Purchases</strong>; make sure you are signed in with the Apple Account that bought it.`,
    privacyTitle: 'Privacy',
    privacyHtml: (privacyUrl: string) =>
      `Companions keeps your tank on your device and collects no personal information. The <a href="${privacyUrl}">privacy policy</a> has the details.`,
    wishTitle: "Something you'd love to see?",
    wish: 'A fish, a prop, a style, a place the widget should live: tell us. Many of the packs began as an email.',
  },

  press: {
    title: 'Press kit',
    description:
      'Facts, description, icon and screenshots for Companions, the aquarium and garden Home Screen widget for iPhone, for anyone writing about it.',
    h1: 'Writing about Companions?',
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Everything here may be quoted and the pictures used freely in coverage of the app. For anything else, email ${email}.`,
    sentenceTitle: 'In one sentence',
    paragraphTitle: 'In a paragraph',
    paragraph: (c: { species: number; bugs: number; props: number; languages: number; developer: string }) =>
      `Companions is a free iPhone app that keeps a little fish tank in a Home Screen widget. You pick your fish from ${c.species} hand-drawn species, give each a name, and they swim in their own way at their own pace, every time you unlock your phone: in the widget, in StandBy while the phone charges, on your Mac desktop and on Apple Watch. Next to the tank is a garden, with a widget of its own, where ${c.bugs} butterflies, moths and other bugs fly about and land on the flowers. There is nothing to feed and nothing can die; feeding is a game you can play if you like. Tanks and gardens come in nine water styles with ${c.props} props to arrange, and can carry the time, the date, the weather, your step goal, the Moon or a countdown in a corner. Eight fish and three bugs come with the app; the rest arrive in packs bought once, or all together with All Fish + Bugs. Companions has no account, no advertising and no tracking, and is translated into ${c.languages} languages. It is made by ${c.developer} and Shea in South Korea.`,
    factsTitle: 'Facts',
    facts: {
      name: 'Name',
      what: 'What it is',
      whatValue:
        'An iPhone app with two Home Screen widgets: an animated aquarium you stock with fish and watch all day, and a garden for butterflies, moths and bees',
      price: 'Price',
      priceValue:
        'Free. Packs of fish and bugs are one-time in-app purchases; All Fish + Bugs unlocks everything as a lifetime purchase or a monthly plan',
      platforms: 'Platforms',
      platformsValue: (os: string) => `iPhone and iPad (${os} or later), Apple Watch app, Mac via iPhone widgets on Mac`,
      fish: 'Fish',
      fishValue: (species: number, packs: number) => `${species} species in ${packs} packs; eight come with the app`,
      bugs: 'Bugs',
      bugsValue: (bugs: number, packs: number) => `${bugs} species in ${packs} packs; three come with the app`,
      styles: 'Tank styles',
      props: 'Props',
      propsValue: (count: number) => `${count} decorations to arrange in a tank or a garden`,
      complications: 'Complications',
      complicationsValue:
        'Time, date, weather, step goal, Moon phase, day counter, countdown and clock, in a corner of the tank or garden',
      languages: 'Languages',
      firstReleased: 'First released',
      currentVersion: 'Current version',
      currentVersionValue: (version: string, date: string) => `${version} (${date})`,
      developer: 'Developer',
      developerValue: (developer: string) => `${developer} (design and code) and Shea (art), South Korea`,
      appStore: 'App Store',
      contact: 'Contact',
    },
    iconTitle: 'Icon',
    iconText: "The App Store icon at 1024 pixels. Please don't recolour it or put it in another shape.",
    iconAlt: "The Companions app icon: a goldfish's tail in pale blue water",
    screenshotsTitle: 'Screenshots',
    screenshotsText: 'The App Store screenshots, in order. Click one for the full-size file.',
    screenshotAlt: (index: number) => `Companions App Store screenshot ${index}`,
    downloadTitle: 'Download',
  },

  privacy: {
    title: 'Privacy policy',
    description:
      'Companions does not collect, sell or share any personal information. Your tank stays on your device; the only thing sent anywhere is anonymous usage statistics, which you can turn off.',
    h1: 'Your fish are your business.',
    /** `date` is already written out in the reader's language. */
    meta: (date: string) => `Last updated: ${date}. This is the same policy shown in the app under Settings.`,

    /**
     * The app's own policy (PrivacyPolicyView.swift), section by section. It is the policy
     * of record, so every language here must be the app's wording in that language, word
     * for word; only the tags (paragraphs, lists, bold lead-ins, links) are added.
     */
    sections: [
      {
        title: 'The short version',
        html: `<p>Companions does not collect, sell or share any personal information. There is no account to create, no advertising and no tracking of any kind, and everything the app knows about your tank stays on your device. The only thing Companions sends anywhere is anonymous usage statistics, so I can see which parts of the app are used; you can turn that off in Settings at any time.</p>`,
      },
      {
        title: 'What Companions stores',
        html: `<p>The only thing Companions saves is the tank itself:</p>
<ul>
<li>The fish in your tank, and which species each one is</li>
<li>The name you give each fish</li>
<li>A random identifier for each fish, so the app can tell two fish of the same species apart</li>
</ul>
<p>Names are stored exactly as you type them. If you name a fish after a friend or family member, that name is kept on your device like everything else, and nowhere else.</p>`,
      },
      {
        title: 'Where it is stored',
        html: `<p>Your tank is saved on your device, in a storage area that is shared between the Companions app and its Home Screen widget so the widget can show your fish. Companions never uploads this data anywhere.</p>
<p>If you back up your device with iCloud Backup or to a computer, Apple's backup may include Companions' data along with the rest of your apps. Those backups are controlled by you in iOS Settings and are covered by Apple's privacy policy, not this one.</p>`,
      },
      {
        title: 'Widgets',
        html: `<p>The Companions widget shows the fish in your tank on your Home Screen or Lock Screen. Like any widget, it is visible to anyone who can see your screen. If you use VoiceOver, the widget also reads out your fish's names. The widget reads your tank from the shared storage on your device; it does not send anything anywhere.</p>`,
      },
      {
        title: 'Usage statistics',
        html: `<p>To learn which parts of Companions people use, the app sends anonymous usage statistics to Google Analytics for Firebase, a service run by Google. These are events such as the app being opened, a screen being shown, a fish being added, a tank style being chosen or a pack being unlocked, together with general details: the device model, iOS version and language, the app's version, and the country and region estimated from your internet connection, whose address is not stored. Each installation of the app is given a random identifier so that repeat use counts as one person; it is not linked to you, your Apple Account or your fish and their names, and Companions does not use the advertising identifier or ask permission to track you.</p>
<p>You can turn this off with the Share Usage Data switch in Settings, and nothing further is sent. Google's handling of these statistics is described in its privacy policy at <a href="https://policies.google.com/privacy" rel="noopener">policies.google.com/privacy</a>.</p>`,
      },
      {
        title: 'Permissions',
        html: `<p>Companions asks for three system permissions, each the first time you choose something that needs it, and works without any of them.</p>
<ul>
<li><strong>Adding photos to your library:</strong> iOS asks the first time you save a tank's QR code to Photos. The permission only lets the app add pictures, not see the photos you already have.</li>
<li><strong>Reading your steps from Health:</strong> iOS asks the first time you choose the Step Goal complication. The app reads only today's step count, to draw it in your tank, and never writes to Health. The count and the goal you set are kept in the shared storage on your device so the widget can show them, and nowhere else.</li>
<li><strong>Your location while the app is open:</strong> iOS asks when you tap Location under Settings on the Complications sheet, after choosing the Moon Phase or the Weather complication. The app uses it to tell which way up the Moon appears where you are, keeping only which hemisphere that is, and to fetch the weather there from Apple's Weather service, which receives your approximate location for the forecast and nothing else. Companions does not store your location or send it anywhere else.</li>
</ul>
<p>Companions does not access your camera, microphone, contacts, calendar or notifications, and it does not request permission to track you across other apps or websites.</p>`,
      },
      {
        title: 'Third-party services',
        html: `<p>Apart from Google Analytics for Firebase, described above, Companions contains no third-party software development kits: no crash reporting and no advertising.</p>
<p>The App Store handles downloading and updating the app, any packs you buy, and any ratings or reviews you choose to leave. Companions never sees your payment details. Those interactions are governed by Apple's privacy policy.</p>`,
      },
      {
        title: 'Things you choose to share',
        html: `<p>A few buttons in Settings hand off to other apps, and only when you tap them:</p>
<ul>
<li><strong>Email</strong> opens your mail app with a new message addressed to me. Anything you write is sent by your mail provider, and I receive only what you send.</li>
<li><strong>Share Companions</strong> opens the iOS share sheet with a link to the app. Companions does not see who you share it with.</li>
<li><strong>Rate Companions</strong> asks Apple to show its rating prompt. Apple handles the rating; Companions does not receive it.</li>
<li><strong>Share this tank</strong>, on the main page's menu, makes a code that holds only the tank's water and props, nothing about you or your fish, and opens the share sheet for you to send it.</li>
</ul>`,
      },
      {
        title: 'Your control',
        html: `<p>You are in full control of your tank:</p>
<ul>
<li>Rename or remove any fish at any time from the tray at the bottom of the tank</li>
<li>Removing a fish deletes it from your device</li>
<li>Turn off usage statistics with the Share Usage Data switch in Settings</li>
<li>Deleting the Companions app deletes the tank and everything else the app stored on your device (a device backup made earlier may still hold a copy until it is replaced)</li>
</ul>`,
      },
      {
        title: 'Children',
        html: `<p>Companions does not collect personal information from anyone, of any age. The usage statistics described above are anonymous and never include names, anything typed into the app or anything that could identify a child, or anyone else.</p>`,
      },
    ],

    /** The one section the app's policy does not have: what this website itself does. */
    website: {
      title: 'This website',
      /** Shown while the website counts visits with Google Analytics. `githubUrl` and
          `googleUrl` are the two companies' privacy statements. */
      countedHtml: (githubUrl: string, googleUrl: string) =>
        `<p>This website is a set of static pages served by GitHub Pages; the fonts and pictures are served from the site itself. GitHub's own handling of web server logs is described in <a href="${githubUrl}" rel="noopener">GitHub's privacy statement</a>.</p>
<p>To learn how many people visit, where they come from and which pages and buttons are used, the website uses Google Analytics, a service run by Google. It records the pages you open and the links and buttons you press here, the site that sent you, and general details: your browser, device type and language, and the country and city estimated from your internet connection, whose address is not stored. So that repeat visits count as one visitor, it keeps a random identifier in two cookies in your browser, <code>_ga</code> and one whose name begins <code>_ga_</code>, for up to two years. The identifier is not linked to your name, to the app or to your fish, and none of this is used for advertising.</p>
<p>If your browser's clock is set to a time zone in Europe, the website asks first, and nothing is loaded from Google unless you allow it. It also stays off, without asking, if your browser sends a Global Privacy Control or Do Not Track signal. Wherever you are, you can change your mind here at any time, and turning the statistics off removes the cookies as well. Google's handling of these statistics is described in its privacy policy at <a href="${googleUrl}" rel="noopener">policies.google.com/privacy</a>.</p>`,
      /** Shown while the website counts nothing. */
      uncountedHtml: (githubUrl: string) =>
        `<p>This website is a set of static pages served by GitHub Pages. It sets no cookies, runs no analytics and embeds nothing from third parties; the fonts and pictures are served from the site itself. GitHub's own handling of web server logs is described in <a href="${githubUrl}" rel="noopener">GitHub's privacy statement</a>.</p>`,
      /** The switch under the section. `state` is `on` or `off` below, already in bold. */
      statisticsHtml: (state: string) => `Website statistics are ${state} in this browser.`,
      on: 'on',
      off: 'off',
      turnOn: 'Turn on',
      turnOff: 'Turn off',
      updated: (date: string) => `This section is about the website only, and was last updated on ${date}.`,
    },

    changes: {
      title: 'Changes to this policy',
      html: `<p>If Companions ever changes how it handles data, this policy will be updated in the app and the date at the top revised. The current version is always available from Settings.</p>`,
    },
    contact: {
      title: 'Contact',
      /** `email` is the support address, already a link. */
      html: (email: string) =>
        `<p>If you have any questions about this policy or about how Companions handles your data, email me at ${email} or use the Email button in Settings.</p>`,
    },
  },

  /** The bar that asks visitors in Europe before their visit is counted. */
  consent: {
    label: 'Website statistics',
    /** `privacyUrl` is the privacy page's "This website" section. */
    html: (privacyUrl: string) =>
      `<strong>May this website count your visit?</strong> It would use Google Analytics, which sets cookies, to see which pages and buttons are used. Never for advertising. <a href="${privacyUrl}">How it works</a>`,
    no: 'No thanks',
    allow: 'Allow',
  },

  notFound: {
    title: 'Page not found',
    description: 'That page swam off. Try the help pages or the home page.',
    h1: 'That page swam off.',
    lead: "There's nothing at this address. The fish, however, are fine.",
    home: 'Back to the start',
    help: 'Help and questions',
  },
};

export default en;
export type Dictionary = typeof en;
