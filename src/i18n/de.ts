import type { Dictionary } from './en.ts';

/** A count with the right form of its noun: "1 Fisch", "5 Fische". */
const count = (n: number, one: string, other: string) => `${n} ${n === 1 ? one : other}`;

const dictionary: Dictionary = {
  /** How this language writes a few small things. */
  format: {
    listSeparator: ', ',
  },

  app: {
    /** The app's name on the App Store. */
    name: 'Companions - Widget Pets',
    tagline: 'Dein kleines Aquarium auf dem Home-Bildschirm.',
    subtitle: 'Deine Fische ziehen den ganzen Tag ihre Runden, direkt in deinem Widget.',
    oneLiner:
      'Companions ist eine kostenlose iPhone-App, die ein kleines animiertes Aquarium oder einen Garten voller Schmetterlinge und Bienen als Widget auf deinen Home-Bildschirm bringt: Such dir Fische und Insekten aus, gib ihnen Namen und sieh ihnen zu, wann immer du aufs Handy schaust.',
    madeIn: 'Südkorea',
  },

  /** The link preview card (public/og/<language>.png, drawn by `npm run og`). */
  og: {
    titleHtml: 'Dein kleines Aquarium auf dem Home-Bildschirm.',
    text: 'Deine Fische ziehen den ganzen Tag ihre Runden, direkt in deinem Widget.',
    facts: 'Kostenlos im App Store · iPhone, iPad, Mac und Apple Watch',
    imageAlt: (appName: string, tagline: string) => `${appName}: ${tagline}`,
  },

  /** Words that search engines read but visitors do not see (structured data). */
  ld: {
    jobTitle: 'Unabhängiger App-Entwickler',
    alternateNames: ['Companions Aquarium-Widget', 'Companions Fisch-Widget', 'Companions virtuelles Aquarium', 'Companions Garten-Widget', 'Companions Schmetterlings-Widget'],
    offer:
      'Kostenloser Download mit den Standardfischen, dem Süßwasser-Paket und drei Insekten für den Garten; weitere Fische und Insekten gibt es in Paketen zum einmaligen Kauf oder mit der Freischaltung „Alle Fische + Insekten“.',
    features: (c: { species: number; packs: number; bugs: number; bugPacks: number; props: number }) => [
      'Animiertes Aquarium als Home-Bildschirm-Widget in Klein, Mittel und Groß, unter iOS 27 auch in Extragroß',
      `${count(c.species, 'Fischart', 'Fischarten')} in ${count(c.packs, 'Paket', 'Paketen')}, bis zu fünf Fische pro Aquarium`,
      `Animiertes Garten-Widget mit ${count(c.bugs, 'Insekt', 'Insekten')} in ${count(c.bugPacks, 'Paket', 'Paketen')}: Schmetterlinge, Nachtfalter und mehr`,
      `Neun Stile und ${count(c.props, 'Deko-Teil', 'Deko-Teile')} zum Anordnen, im Aquarium oder im Garten`,
      'Komplikationen für Uhrzeit, Datum, Wetter, Schrittziel, Mondphase, Tagezähler, Countdown und Uhr in einer Ecke',
      'Unterstützt StandBy, die Apple Watch und den Mac (über iPhone-Widgets)',
      'Aquarien und Gärten als Code oder Bild mit Freunden teilen',
      'Kein Konto, keine Werbung, kein Tracking',
    ],
  },

  common: {
    skipToContent: 'Zum Inhalt springen',
    breadcrumb: 'Navigationspfad',
    updated: (date: string) => `Aktualisiert am ${date}`,
  },

  nav: {
    /** Accessible names of the navigation landmarks. */
    site: 'Website',
    homeLabel: 'Startseite von Companions',
    menu: 'Menü',
    /** The top bar. Keep these to a word or two: they share one narrow pill. */
    help: 'Hilfe',
    blog: 'Blog',
    fish: 'Fische',
    gardens: 'Gärten',
    styles: 'Stile',
    whatsNew: 'Neues',
    support: 'Support',
    press: 'Pressekit',
    /** The App Store button in the top bar, and its one-word form on small phones. */
    download: 'App laden',
    get: 'Laden',
  },

  footer: {
    facts: (os: string) => `Kostenlos · ${os} oder neuer · iPhone, iPad, Mac und Apple Watch`,
    columnSite: 'Companions',
    columnAbout: 'Über uns',
    home: 'Startseite',
    help: 'Hilfe und FAQ',
    blog: 'Blog',
    packs: 'Fische und Pakete',
    gardens: 'Gärten',
    styles: 'Aquarium-Stile',
    whatsNew: 'Neues',
    press: 'Pressekit',
    support: 'Support',
    privacy: 'Datenschutzrichtlinie',
    email: 'Schreib uns',
    /** The line under the two faces, as at the foot of the app's Settings page. */
    madeWith: 'Mit ♡ in Südkorea entwickelt',
    /** Apple's own German trademark wording ("das Apple Logo", "Marken der Apple Inc."). */
    legal: (year: number, owner: string) =>
      `© ${year} ${owner}. Apple, das Apple Logo, iPhone, iPad, Mac, Apple Watch und App Store sind Marken der Apple Inc.`,
    /** The accessible name of the list of languages. */
    language: 'Sprache',
  },

  badge: {
    label: 'Companions im App Store laden',
    alt: 'Laden im App Store',
  },

  /** A live tank's description for screen readers. */
  tank: {
    label: (size: 'small' | 'medium' | 'large' | 'watch', style: string, fish: number) => {
      const tank = {
        small: 'Ein kleines Aquarium',
        medium: 'Ein mittleres Aquarium',
        large: 'Ein großes Aquarium',
        watch: 'Ein Aquarium auf der Apple Watch',
      }[size];
      return `${tank} im Stil „${style}“ mit ${count(fish, 'Fisch', 'Fischen')}`;
    },
    /** The same for a garden, which has bugs in it. */
    gardenLabel: (size: 'small' | 'medium' | 'large' | 'watch', style: string, bugs: number) => {
      const garden = {
        small: 'Ein kleiner Garten',
        medium: 'Ein mittlerer Garten',
        large: 'Ein großer Garten',
        watch: 'Ein Garten auf der Apple Watch',
      }[size];
      return `${garden} im Stil „${style}“ mit ${count(bugs, 'Insekt', 'Insekten')}`;
    },
    /** A fish that has been given a name: "Blubb (Clown)". The species name cannot take
        an article, so it stands in brackets. */
    namedFish: (name: string, species: string) => `${name} (${species})`,
  },

  hero: {
    label: 'Einführung',
    /** The headline, in two lines. */
    titleHtml: 'Dein kleines Aquarium<br />auf dem Home-Bildschirm.',
    tankLabel:
      'Das Companions-Widget: Ein Clownfisch, ein Halfterfisch, ein Doktorfisch und ein Seepferdchen schwimmen zwischen Farnen und einem Schwamm',
    phoneAlt: 'Der Home-Bildschirm eines iPhone, oben links das Aquarium-Widget von Companions',
    scroll: 'Scrollen',
  },

  home: {
    title: (appName: string) => `${appName}: Aquarium- und Garten-Widget fürs iPhone`,
    description: (species: number) =>
      `Companions ist ein kostenloses Aquarium-Widget fürs iPhone: Wähle aus ${count(species, 'Fisch', 'Fischen')} und sieh ihnen den ganzen Tag beim Schwimmen zu. Oder hol dir den Garten mit Schmetterlingen und Bienen.`,

    gardens: {
      kicker: 'Neu: Gärten',
      title: 'Einmal nach oben wischen, und du stehst im Garten.',
      lead: 'Unter deinem Aquarium liegt jetzt ein Garten, mit Schmetterlingen, Nachtfaltern, einer Biene und einer gemächlichen Raupe. Sie flattern umher, landen auf deinen Blumen und haben ein eigenes Widget für den Home-Bildschirm.',
      /** Under the live garden, which answers a tap with a burst of petals. */
      tap: 'Na los, tipp ihn an.',
      more: 'Zu den Gärten',
    },

    places: {
      kicker: 'Immer im Blick',
      title: 'Genau da, wo du hinschaust.',
      lead: 'Füge das Widget einmal hinzu, und deine Fische sind da, sooft du aufs Handy schaust. Dieselben Fische, dasselbe Wasser – ohne dass du die App öffnen musst.',
      homeScreen: {
        title: 'Home-Bildschirm',
        text: 'Klein, mittel oder groß, unter iOS 27 auch extragroß. Ein Aquarium, ein Garten oder beides – mit anderen Tieren in jeder Größe.',
      },
      standby: {
        title: 'StandBy',
        text: 'Stell dein iPhone beim Laden quer auf, und das Aquarium leistet dir die Nacht über Gesellschaft, gleich neben der Uhr.',
        /** The date under the clock in the little StandBy picture, as iOS writes it. */
        date: 'Di., 1.',
      },
      watch: {
        title: 'Apple Watch',
        text: 'Die Companions-App für die Apple Watch zeigt dein kleines Aquarium oder deinen kleinen Garten am Handgelenk, synchronisiert mit deinem iPhone. Die Uhrzeit zeigt die Uhr ja schon selbst an, deshalb bleiben Komplikationen dort weg.',
      },
      ipad: {
        title: 'iPad',
        text: 'Eine vollwertige, eigenständige Companions-App fürs iPad. Richte dein Aquarium auf dem großen Bildschirm ein und füge Widgets zum Home-Bildschirm hinzu – ganz ohne iPhone.',
      },
      mac: {
        title: 'Mac',
        text: 'Dank der Integration (Continuity) holst du deine iPhone-Widgets auf den Schreibtisch deines Mac – oder du fügst sie über die Mac-App hinzu. So leisten dir deine Fische zwischen den Fenstern Gesellschaft.',
      },
    },

    fish: {
      kicker: (species: number, packs: number) =>
        `${count(species, 'Art', 'Arten')} in ${count(packs, 'Paket', 'Paketen')}`,
      title: 'Lern die Fische kennen.',
      lead: 'Jedes Aquarium beginnt mit einem Zierfisch, einer Sardine und einem Kugelfisch, und das Süßwasser-Paket gibt es kostenlos dazu. Ganz neu: das Gezeitentümpel-Paket, unter anderem mit Krabbe und Sepia, und das Dinosaurier-Paket mit Megalodon und Plesiosaurier. Ein Paket kaufst du einmal und behältst es, oder du holst dir alles auf einen Schlag mit „Alle Fische + Insekten“.',
      more: 'Jeder Fisch, jedes Paket',
      /** The last card among the fish packs, which leads to the gardens. */
      bugs: {
        kicker: 'Für den Garten',
        title: 'Und dann noch die Insekten',
      },
    },

    customize: {
      kicker: 'Ganz deins',
      title: 'Dein Aquarium, deine Regeln.',
      lead: (props: number) =>
        `Neun Farben fürs Wasser, ${count(props, 'Deko-Teil', 'Deko-Teile')} zum freien Anordnen, etwas Nützliches in der Ecke und ein App-Symbol, das dazu passt.`,
      props: {
        kicker: (props: number) => count(props, 'Deko-Teil', 'Deko-Teile'),
        title: 'Gestalte den Boden',
        text: 'Farne, Korallen, ein Ananashaus, ein versteinerter Ammonit und für den Garten Sonnenblumen und Bäume. Zieh sie dorthin, wo du sie haben willst, ändere ihre Größe, spiegle sie – und mach rückgängig, was nicht passt. Sichere so viele Aquarien und Gärten, wie du magst, und wechsle zwischen ihnen hin und her.',
      },
      complications: {
        kicker: 'Komplikationen',
        title: 'Etwas Nützliches in der Ecke',
        text: 'Die Uhrzeit, das Datum, das Wetter, deine Schritte, der Mond von heute Nacht oder ein Countdown bis zu einem Tag deiner Wahl – in Weiß über dem Wasser. In „Alle Fische + Insekten“ enthalten.',
      },
      icons: {
        kicker: 'Sechs App-Symbole',
        title: 'Das passende Symbol dazu',
        /** The six app icons, by the names the app gives them in Settings. */
        names: { minimal: 'Minimal', twilight: 'Dämmerung', pond: 'Teich', reed: 'Schilf', blossom: 'Blüte', dark: 'Dunkel' },
        text: (names: string) =>
          `${names}: Such dir in den Einstellungen das Symbol aus, das zu deinem Home-Bildschirm passt.`,
      },
    },

    calm: {
      kicker: 'Das pflegeleichte Haustier',
      title: 'Kein Füttern. Kein Putzen. Kein schlechtes Gewissen.',
      lead: 'Nur ein paar bunte Gefährten, die immer da sind.',
      cards: [
        {
          title: 'Hier stirbt niemand',
          text: 'Bleib eine Woche weg, einen Monat, ein Jahr. Deine Fische schwimmen genau so weiter, wie du sie verlassen hast.',
        },
        {
          title: 'Kein Konto, keine Werbung',
          text: 'Keine Anmeldung, kein Tracking, kein Kaufzwang zum Weiterspielen. Dein Aquarium bleibt auf deinem Gerät.',
        },
        {
          title: 'Füttern darfst du trotzdem',
          text: 'Tippe auf Messer und Gabel, streu eine Prise Futter ins Wasser und sieh zu, wie sie hinterherjagen. Lässt du es bleiben, ist auch keiner beleidigt.',
        },
        {
          title: 'Sie sagen Hallo',
          text: 'An manchen Morgen begrüßt dich ein Fisch, wenn du die App öffnest. Tippe ans Glas, und eine kleine Wolke aus Bläschen steigt auf. Benennen kannst du sie nach jedem, den du magst.',
        },
      ],
    },

    questions: {
      kicker: 'Fragen und Antworten',
      title: 'Bevor du fragst.',
      readFull: 'Ganze Antwort lesen',
      all: 'Alle Fragen und Antworten',
      /** The link after each answer in the structured data search engines read. */
      readMore: 'Weiterlesen',
    },

    blog: {
      kicker: 'Aus dem Blog',
      title: 'Ideen für einen schöneren Home-Bildschirm.',
      all: 'Zum Blog',
    },
  },

  /** The three widget sizes with the style picker, on the home page. */
  sizes: {
    kicker: 'Neun Stile',
    title: 'Ein Aquarium. Jede Widget-Größe.',
    lead: 'Das Widget gibt es in Klein, Mittel und Groß, unter iOS 27 auch in Extragroß, und jede Größe hat ihre eigenen Fische. Wähle einen Stil, und alle Aquarien ziehen mit.',
    pickerLabel: 'Aquarium-Stil',
    large: 'Groß',
    medium: 'Mittel',
    small: 'Klein',
    /** `style` is the chosen style's name, already in bold; the page swaps it as the
        visitor picks another, so the name stands on its own after "Der Stil". */
    captionHtml: (style: string) =>
      `Der Stil ${style} in allen drei Größen. Ändere ihn einmal, und jedes Widget auf deinem Home-Bildschirm zieht mit.`,
  },

  packGrid: {
    comesWithApp: 'In der App enthalten',
    pack: 'Paket',
    /** A pack that has just been added (`newPacks` in src/data/app.json). */
    newPack: 'Neues Paket',
  },

  styleRow: {
    label: (style: string) => `Aquarium-Stil „${style}“`,
  },

  help: {
    title: 'Hilfe und häufige Fragen zum Aquarium-Widget',
    description:
      'Antworten auf häufige Fragen zum Aquarium-Widget Companions: Widget zum Home-Bildschirm hinzufügen, Fische und Pakete, Gärten und Insekten, Aquarium-Stile, Komplikationen, StandBy, Apple Watch, Mac, Käufe und Datenschutz.',
    kicker: 'Hilfe',
    h1: 'Fragen? Antworten.',
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Alles, was Leute über Companions wissen wollen, an einem Ort. Deine Frage ist nicht dabei? Schreib an ${email}, dann antwortet dir ein Mensch.`,
    categoriesLabel: 'Kategorien',
    categories: {
      'getting-started': 'Erste Schritte',
      widgets: 'Das Widget',
      'fish-and-packs': 'Fische und Pakete',
      gardens: 'Gärten und Insekten',
      'tanks-and-styles': 'Aquarien, Stile und Deko',
      complications: 'Komplikationen',
      'other-devices': 'StandBy, Apple Watch, Mac und iPad',
      'privacy-and-purchases': 'Käufe und Datenschutz',
      troubleshooting: 'Wenn etwas nicht stimmt',
    },
    fullAnswer: 'Ausführliche Antwort',
    related: 'Passend dazu',
    /** What kind of page a related link leads to. */
    kindQuestion: 'Frage',
    kindArticle: 'Artikel',
    kindPage: 'Seite',
    stuckTitle: 'Kommst du nicht weiter?',
    /** `email` is the support address, already a link; `helpUrl` is the help index. */
    stuckHtml: (email: string, helpUrl: string) =>
      `Schreib an ${email} und nenn uns dein iPhone-Modell und deine iOS-Version, dann kümmern wir uns darum. <a href="${helpUrl}">Zurück zu allen Fragen</a>.`,
  },

  blog: {
    title: 'Blog: Widget-Ideen, App-Tipps und Anleitungen fürs iPhone',
    description:
      'Die besten Aquarium- und Haustier-Apps fürs iPhone, süße Widgets, Ideen für einen schönen Home-Bildschirm, Fischwissen und Anleitungen zum Aquarium-Widget Companions.',
    kicker: 'Blog',
    h1: 'Ideen für einen schöneren Home-Bildschirm.',
    lead: 'Widget- und Haustier-Apps, die sich lohnen, Ideen für den Home-Bildschirm, Fischwissen und Schritt-für-Schritt-Anleitungen – von den beiden, die Companions machen.',
    topicsLabel: 'Themen',
    categories: {
      'app-picks': {
        name: 'App-Tipps',
        lead: 'Widget-, Haustier- und Wohlfühl-Apps, die einen Platz auf deinem iPhone verdienen.',
      },
      'home-screen': {
        name: 'Home-Bildschirm gestalten',
        lead: 'Farben, Layouts und Widgets für einen Home-Bildschirm, auf den du dich jedes Mal freust.',
      },
      fish: {
        name: 'Fische und Insekten',
        lead: 'Wissenswertes über Fische und Schmetterlinge, Namensideen und Themen-Aquarien zum Nachbauen.',
      },
      guides: {
        name: 'Anleitungen zu Companions',
        lead: 'Schritt für Schritt durch das Widget, StandBy, die Apple Watch, den Mac und alles in der App.',
      },
      troubleshooting: {
        name: 'Probleme lösen',
        lead: 'Wenn ein Widget streikt: was du der Reihe nach prüfen kannst.',
      },
    },
    by: (author: string) => `Von ${author}`,
    readingTime: (minutes: number) => `${minutes} Min. Lesezeit`,
    onThisPage: 'Auf dieser Seite',
    more: 'Weiterlesen',
    cta: (species: number) =>
      `Such dir deine Fische unter ${count(species, 'handgezeichneten Art', 'handgezeichneten Arten')} aus, gib ihnen Namen und sieh ihnen den ganzen Tag im Widget beim Schwimmen zu. Einen Garten für Schmetterlinge und Bienen gibt es auch. Kostenlos, mit acht Fischen, drei Insekten, allen Stilen und allen Widget-Größen.`,
    feedTitle: 'Der Companions-Blog',
    feed: 'RSS-Feed',
  },

  packs: {
    title: 'Alle Fische und Fischpakete im Überblick',
    description: (c: { species: number; free: number; bugs: number }) =>
      `Alle ${count(c.species, 'Fisch', 'Fische')} im Aquarium-Widget Companions und ${count(c.bugs, 'Insekt', 'Insekten')} im Garten: welche ${c.free} Fische gratis sind, was in jedem Paket steckt und was „Alle Fische + Insekten“ bietet.`,
    kicker: (c: { species: number; bugs: number; packs: number }) =>
      `${count(c.species, 'Fisch', 'Fische')} · ${count(c.bugs, 'Insekt', 'Insekten')} · ${count(c.packs, 'Paket', 'Pakete')}`,
    h1: 'Jeder Fisch, jedes Paket.',
    lead: (free: number) =>
      `Companions bringt ${count(free, 'Fisch', 'Fische')} mit: die drei, mit denen jedes Aquarium beginnt, und die fünf aus dem Süßwasser-Paket. Die übrigen Pakete kaufst du einmal in der App und behältst sie für immer. „Alle Fische + Insekten“ schaltet alle Pakete auf einmal frei, auch die, die noch kommen, und dazu die Komplikationen.`,
    bugsTitle: 'Und die Insekten.',
    bugsLead:
      'Schmetterlinge, Nachtfalter, eine Biene und eine Raupe leben im Garten, gleich neben deinen Aquarien. Die ersten drei sind in der App enthalten.',
    /** The name of the list of packs, for search engines. */
    listName: 'Fisch- und Insektenpakete in Companions',
    howTitle: 'So funktionieren die Pakete',
    howHtml: [
      'Ein Paket kaufst du einmalig über den App Store, in deiner Landeswährung. Kaufst du es auf dem iPhone, gehört es dir mit demselben Apple Account auch auf dem iPad; auf einem neuen Gerät holst du es mit „Käufe wiederherstellen“ in den Einstellungen zurück. Nichts läuft ab, und aus einem Aquarium wird dir nie etwas weggenommen.',
      '<strong>Alle Fische + Insekten</strong> gibt es in zwei Varianten: als einmaligen Kauf auf Lebenszeit oder als Monatsabo, solange du möchtest. So oder so bekommst du damit alle Pakete, Fische wie Insekten, auch alle, die später dazukommen, und dazu die Komplikationen (zum Beispiel Uhrzeit, Wetter oder ein Countdown in einer Ecke des Aquariums). Läuft ein Monatsabo aus, bleiben die Tiere, die du schon hinzugefügt hast; nur neue aus diesen Paketen kannst du erst wieder hinzufügen, wenn das Abo verlängert ist.',
      'Die Preise siehst du in der App unter „Einstellungen“, in deiner eigenen Währung.',
    ],
  },

  /** One pack's page. */
  pack: {
    /** `fish` is the pack's fish names, already joined as a list. */
    title: (pack: string, fish: string) => `${pack}: ${fish}`,
    description: (c: { tagline: string; pack: string; count: number; fish: string; free: boolean }) =>
      `${c.tagline} ${c.pack} im Aquarium-Widget Companions: ${count(c.count, 'Fisch', 'Fische')} (${c.fish}). ${c.free ? 'Kostenlos in der App enthalten.' : 'Erhältlich als einmaliger In-App-Kauf oder mit „Alle Fische + Insekten“.'}`,
    kickerFree: 'In der App enthalten',
    kickerPaid: 'Fischpaket',
    tankLabel: (style: string, pack: string, fish: string) => `Ein Aquarium im Stil „${style}“ – ${pack}: ${fish}`,
    tankCaption: (pack: string, style: string) => `${pack} in einem Aquarium im Stil „${style}“, mittlere Widget-Größe.`,
    fishAlt: (fish: string) => `${fish}, wie in Companions gezeichnet`,
    /**
     * A line about one fish: how it moves (`swim`) and, when `scale` is not 1, how big it
     * is drawn beside a fish of normal size. The name cannot be given an article or a case,
     * so it stands before a colon, as on a profile card, and what follows needs no pronoun.
     */
    fishText: (fish: string, swim: 'swimmer' | 'floater' | 'creeper' | 'uprightCreeper' | 'crawler', scale: number) => {
      const how = {
        swimmer: 'schwimmt im freien Wasser und gleitet zügig dahin, mit einem leichten Auf und Ab',
        floater:
          'schwebt, statt zu schwimmen, hängt irgendwo im Wasser, wo auch ein Fisch sein könnte, und treibt langsam dahin',
        creeper:
          'bleibt am Boden und schiebt sich, leicht in Bewegungsrichtung geneigt, so langsam voran, dass man die Bewegung kaum bemerkt',
        uprightCreeper: 'bleibt am Boden und kriecht so langsam voran, dass man die Bewegung kaum bemerkt',
        crawler: 'trippelt flink über den Boden und wippt dabei im Takt der Beine leicht auf und ab',
      }[swim];
      const size =
        scale > 1
          ? ` – und wird ${Math.round((scale - 1) * 100)} % größer dargestellt als ein Fisch in Normalgröße`
          : scale < 1
            ? ' – und wird eine Spur kleiner dargestellt als ein Fisch in Normalgröße'
            : '';
      return `${fish}: ${how}${size}.`;
    },
    /** A true thing about the real animal, for the packs that have them: by species id. */
    facts: {
      rock_goby: 'Ihre Bauchflossen sind zu einer Saugscheibe verwachsen. So kann sie sich am Fels festhalten, wenn eine Welle hereinrollt.',
      crab: 'Die meisten Krabben laufen seitwärts, weil sich ihre Beine genau in diese Richtung beugen.',
      cuttlefish: 'Eine Sepia hat drei Herzen und kann in weniger als einer Sekunde die Farbe wechseln.',
      hermit_crab: 'Er wohnt in einem leeren Schneckenhaus und zieht in ein größeres um, wenn er wächst.',
      sea_urchin: 'Ein Seeigel ist auf Hunderten winziger Saugfüßchen unterwegs.',
      plesiosaur: 'Kein Dinosaurier, sondern ein Meeresreptil, das mit vier Flossen durchs Wasser „flog“.',
      mosasaur: 'Eine riesige Meeresechse. Ihre nächsten lebenden Verwandten sind Schlangen und Warane.',
      ichthyosaurus: 'Ein Reptil in der Form eines Delfins. Der wissenschaftliche Name Ichthyosaurus bedeutet „Fischechse“.',
      megalodon: 'Der größte Hai, der je gelebt hat, mit bis zu 18 Zentimeter langen Zähnen.',
      ammonite: 'Ein Verwandter von Kalmar und Krake, der in einem spiralförmigen Gehäuse lebte. Die letzten starben zusammen mit den Dinosauriern aus.',
      blue_morpho: 'In seinen Flügeln steckt fast kein Blau. Winzige Rillen auf den Schuppen werfen nur den blauen Teil des Lichts zurück.',
      honey_bee: 'Honigbienen tanzen einander vor, wo es Blüten gibt.',
      caterpillar: 'Eine Raupe hat genau eine Aufgabe: fressen. Manche werden tausendmal so schwer, wie sie beim Schlüpfen waren.',
      monarch: 'Jeden Herbst fliegen Monarchfalter bis zu 4.800 Kilometer weit, von Kanada und den USA bis in die Berge Mexikos.',
      cabbage_white: 'Einer der am weitesten verbreiteten Schmetterlinge der Welt. Seine Raupen fressen Kohl, daher der Name.',
      tiger_swallowtail: 'Manche Weibchen sind fast schwarz statt gelb. Vögel halten sie deshalb für einen Falter, der scheußlich schmeckt.',
      pink_glasswing: 'Seine Flügel sind größtenteils durchsichtig. Er fliegt dicht über dem Boden des Regenwalds, wo man ihn kaum entdeckt.',
      red_admiral: 'Ein zutraulicher Falter: Manchmal landet er sogar auf Menschen. Seine Raupen leben auf Brennnesseln.',
      blue_swallowtail: 'Ein leuchtend blauer Ritterfalter, der in den Regenwäldern Australiens und Neuguineas lebt.',
      buckeye: 'Die großen Augen auf seinen Flügeln erschrecken vermutlich hungrige Vögel.',
      peacock: 'Fühlt es sich gestört, zeigt es blitzartig seine vier Augen und reibt die Flügel aneinander, dass es zischt.',
      sulphur: 'Gelblinge versammeln sich gern an Pfützen und saugen die Salze aus dem Schlamm.',
      zebra_longwing: 'Er frisst neben Nektar auch Pollen und lebt monatelang, während die meisten Schmetterlinge nur ein paar Wochen alt werden.',
      rosy_maple_moth: 'Rosa, gelb und herrlich flauschig. Ihre Raupen fressen Ahornblätter, der fertige Falter frisst überhaupt nichts mehr.',
      atlas_moth: 'Einer der größten Nachtfalter der Welt, rund 24 Zentimeter breit. Seine Flügelspitzen sehen aus wie Schlangenköpfe.',
      white_moth: 'Die gefiederten Fühler sind zum Riechen da. Ein Männchen findet ein Weibchen im Dunkeln allein am Duft.',
      luna_moth: 'Im Flug drehen sich die langen Schwänze. Fledermäuse schnappen danach und verfehlen den Falter.',
      tiger_moth: 'Er versteckt seine orangefarbenen Flügel, bis ihn etwas stört. Dann zeigt er sie als Warnung: Er ist giftig.',
    } as Record<string, string>,
    howTitle: 'So fügst du diese Fische hinzu',
    step1Html: 'Öffne Companions und tippe auf das <strong>+</strong> am Ende der Leiste unter dem Aquarium.',
    step2Html: (pack: string) =>
      `Such in der Liste den Abschnitt <strong>${pack}</strong> und tippe auf einen Fisch.`,
    step3FreeHtml: 'Mit einem Platsch landet er im Wasser. Gib ihm einen Namen oder behalte den, den er mitbringt.',
    step3PaidHtml:
      'Ist das Paket gesperrt, tippe auf <strong>Freischalten</strong> und kaufe das Paket einmalig – oder „Alle Fische + Insekten“ für sämtliche Pakete. Dann landet der Fisch mit einem Platsch im Wasser. Gib ihm einen Namen oder behalte den, den er mitbringt.',
    after:
      'In ein Aquarium passen fünf Fische, und jede Widget-Größe hat ihre eigenen. Das kleine, das mittlere und das große Aquarium kannst du also unterschiedlich besetzen.',
    /** The same for a pack of bugs, whose page shows a garden instead of a tank. */
    garden: {
      description: (c: { tagline: string; pack: string; count: number; bugs: string; free: boolean }) =>
        `${c.tagline} ${c.pack} im Garten-Widget Companions: ${count(c.count, 'Insekt', 'Insekten')} (${c.bugs}). ${c.free ? 'Kostenlos in der App enthalten.' : 'Erhältlich als einmaliger In-App-Kauf oder mit „Alle Fische + Insekten“.'}`,
      kickerPaid: 'Insektenpaket',
      tankLabel: (style: string, pack: string, bugs: string) => `Ein Garten im Stil „${style}“ – ${pack}: ${bugs}`,
      tankCaption: (pack: string, style: string) => `${pack} in einem Garten im Stil „${style}“, mittlere Widget-Größe.`,
      howTitle: 'So fügst du diese Insekten hinzu',
      step1Html:
        'Öffne Companions und wisch auf deinem Aquarium nach oben. Schon bist du im Garten: Tippe auf das <strong>+</strong> am Ende der Leiste darunter.',
      step2Html: (pack: string) =>
        `Such in der Liste den Abschnitt <strong>${pack}</strong> und tippe auf ein Insekt.`,
      step3FreeHtml: 'Schon kommt es in den Garten. Gib ihm einen Namen oder behalte den, den es mitbringt.',
      step3PaidHtml:
        'Ist das Paket gesperrt, tippe auf <strong>Freischalten</strong> und kaufe das Paket einmalig – oder „Alle Fische + Insekten“ für sämtliche Pakete. Dann kommt das Insekt in den Garten. Gib ihm einen Namen oder behalte den, den es mitbringt.',
      after:
        'In einen Garten passen fünf Insekten, und jede Widget-Größe hat ihre eigenen. Schmetterlinge und Nachtfalter landen auf allem, was du pflanzt, also gönn ihnen ein paar Blumen.',
    },
    namesTitle: 'Namen in anderen Sprachen',
    namesIntro: (languages: number) =>
      `Companions ist in ${count(languages, 'Sprache', 'Sprachen')} übersetzt. So heißen diese Fische in der App:`,
    languageHeader: 'Sprache',
    others: 'Weitere Pakete',
  },

  /** The gardens' own page, at /gardens/. */
  gardens: {
    title: 'Schmetterlings- und Garten-Widget fürs iPhone',
    description: (bugs: number) =>
      `Ein kleiner Garten für deinen iPhone-Home-Bildschirm, in dem Schmetterlinge und Bienen umherfliegen und auf Blumen landen. Kostenloses Widget, ${count(bugs, 'Insekt', 'Insekten')} zum Sammeln.`,
    kicker: 'Gärten',
    h1: 'Ein Garten auf deinem Home-Bildschirm.',
    lead: 'Schmetterlinge, Nachtfalter, eine Honigbiene und eine gemächliche Raupe sind den ganzen Tag in deinem Widget unterwegs. Pflanz ein paar Blumen, und sie kommen und setzen sich darauf.',
    tankLabel:
      'Ein Garten mit einem Baum, einem Zaun, Sonnenblumen, Rosen und Lavendel, in dem ein Blauer Morphofalter, ein Monarchfalter, ein Luna-Falter, eine Honigbiene und eine Raupe unterwegs sind',
    lifeTitle: 'Was dort so los ist',
    life: [
      {
        title: 'Sie landen auf deinen Blumen',
        text: 'Ein Schmetterling flattert umher, lässt sich auf einer Rose oder einem Zaunpfahl nieder und klappt in aller Ruhe die Flügel auf und zu. Die Biene schwirrt auf der Stelle. Die Raupe geht zu Fuß.',
      },
      {
        title: 'Nach dem Regen wächst eine Blume',
        text: 'Tippe oben in der App auf die Gießkanne und halte dann einen Finger auf den Garten. Es regnet, eine Blume wächst, und deine Insekten kommen auf einen Schluck vorbei.',
      },
      {
        title: 'Unkraut jäten? Nie.',
        text: 'Niemand hat Hunger, und nichts stirbt. Lass den Garten einen Monat allein, und deine Insekten sind noch genau so, wie du sie verlassen hast.',
      },
    ],
    bugsTitle: 'Lern die Insekten kennen.',
    bugsLead:
      'Jeder Garten beginnt mit Morpho, Biene und Raupe, und die gehören dir kostenlos. Die übrigen gibt es in Paketen, die du einmal kaufst, oder alle zusammen mit „Alle Fische + Insekten“.',
    plantTitle: 'Bepflanz ihn, wie du willst.',
    plantLead:
      'Tulpen, Rosen, Sonnenblumen, Lavendel, Bäume, ein Busch, ein Vogelnest, ein Zaun, ein Briefkasten, eine Gießkanne. Fang mit einem fertigen oder einem leeren Garten an und schieb alles herum, bis es sich nach deinem Garten anfühlt.',
    /** A small ready-made garden's description for screen readers. */
    plantLabel: (style: string) => `Ein kleiner fertiger Garten im Stil „${style}“`,
    howTitle: 'So fügst du das Garten-Widget hinzu',
    stepsHtml: [
      'Öffne Companions und wisch auf deinem Aquarium nach oben. Das ist dein Garten, und die ersten drei Insekten sind schon da.',
      'Geh zurück zum Home-Bildschirm, halte eine freie Stelle gedrückt und tippe auf <strong>Bearbeiten</strong> und dann auf <strong>Widget hinzufügen</strong>.',
      'Suche nach <strong>Companions</strong> und wisch an den Aquarien vorbei bis zu <strong>Garten</strong>.',
      'Wähle eine Größe und tippe auf <strong>Widget hinzufügen</strong>.',
    ],
    after:
      'Garten und Aquarium sind zwei getrennte Widgets. Du kannst also beide auf denselben Home-Bildschirm legen, jedes mit seinen eigenen Tieren. Den Garten gibt es auch im StandBy, auf dem iPad, auf dem Mac und auf der Apple Watch.',
    questionsTitle: 'Fragen zum Garten',
    questions: [
      {
        q: 'Gibt es ein Schmetterlings-Widget fürs iPhone?',
        a: 'Ja. Companions hat ein kostenloses Garten-Widget, in dem Schmetterlinge, Nachtfalter und Bienen den ganzen Tag über deinen Home-Bildschirm fliegen. Du bekommst es in Klein, Mittel und Groß, unter iOS 27 auch in Extragroß.',
      },
      {
        q: 'Ist das Garten-Widget kostenlos?',
        a: 'Ja. Der Garten, sein Widget in jeder Größe, alle Blumen und drei Insekten sind in der kostenlosen App enthalten: Morpho, Biene und Raupe. Die übrigen fünfzehn Insekten gibt es in drei Paketen zum einmaligen Kauf.',
      },
      {
        q: 'Bewegen sich die Schmetterlinge im Widget wirklich?',
        a: 'Ja, den ganzen Tag, bei geschlossener App. iOS bewegt sie so, wie es die Zeiger einer Uhr kreisen lässt, im Hintergrund läuft also nichts. Im Stromsparmodus kann die Bewegung etwas ruckeln.',
      },
      {
        q: 'Muss ich den Garten gießen?',
        a: 'Nein. Wenn du gießt, wächst eine Blume, und deine Insekten trinken daraus. Wenn du es nie tust, passiert auch nichts.',
      },
      {
        q: 'Kann ich Aquarium und Garten gleichzeitig haben?',
        a: 'Ja. Es sind zwei Widgets aus derselben App, du kannst also eins davon oder beide verwenden, in jeder Größe.',
      },
    ],
    allQuestions: 'Alle Fragen und Antworten',
  },

  styles: {
    title: 'Die neun Aquarium-Stile fürs Widget',
    /** `styles` is the styles' names, already joined as a list. */
    description: (styles: string) =>
      `Alle Stile, in denen es das Aquarium-Widget Companions gibt: ${styles}. Wie jeder aussieht, welche Fische dazu passen und wie du den Stil eines Aquariums änderst.`,
    kicker: (styles: number) => count(styles, 'Stil', 'Stile'),
    h1: 'Dasselbe Glas, anderes Wasser.',
    lead: 'Ein Stil färbt das Wasser und den Boden; das Glas, sein Rand und seine Glanzlichter bleiben gleich. So wirken das kleine, das mittlere und das große Aquarium wie ein und dasselbe, nur größer. Ändere den Stil eines Aquariums auf der Seite „Aquarium bearbeiten“, und jedes Widget, das dieses Aquarium zeigt, zieht mit.',
    tankLabel: (style: string) => `Aquarium-Stil „${style}“, mittlere Widget-Größe`,
    counter: (index: number, total: number) => `Stil ${index} von ${total}`,
    blurbs: {
      minimal:
        'Das blaue Aquarium, mit dem die App an den Start ging: oben ein helleres Azur, das zur Mitte hin in ein leuchtendes Himmelblau übergeht, darunter weißer Dunst. Hell, klar – und der Stil, in dem die meisten Fische am besten aussehen.',
      deepOcean:
        'Saphirblau, wo oben das Licht einfällt, dann über Marineblau hinab zu einem Indigo, das am Grund fast schwarz ist. Darin leuchten Quallen, und Rifffische springen ins Auge.',
      pond: 'Sonniges Grün an der Oberfläche, das sich zu Blattgrün vertieft und einen Hauch Oliv annimmt, wo es auf einen Boden aus warmem Sand trifft. Wie gemacht für Koi, Forellen und die Teichtiere.',
      reed: 'Ein kühleres, ins Petrol spielendes Grün, in der Farbtemperatur der nächste Verwandte von „Minimal“, über einem gedeckten, sandbraunen Boden. Wechselst du zwischen den beiden, wirkt es eher wie anderes Licht als wie ein anderes Aquarium.',
      blossom:
        'Zartes Kirschblütenrosa an der Oberfläche, das in ein sanftes Rosé übergeht, über demselben weißen Dunst wie bei „Minimal“. Bewusst ein kühles Rosa, damit sich orangefarbene und rote Fische weiter klar abheben.',
      dark: 'So schwarz, wie es der Home-Bildschirm zulässt, für alle, die ihn ganz in Schwarz halten: neutrales Anthrazit an der Oberfläche, das unter dem Boden in echtes Schwarz übergeht. Die Glanzlichter im Glas sind gedimmt, damit sich das Aquarium ruhig zwischen dunkle Symbole fügt.',
      pumpkin:
        'Sanftes Kürbisorange an der Oberfläche, das in ein tieferes Orange übergeht, über weißem Dunst. Bewusst nicht zu gelb, damit Goldfisch und Gold-Koi weiter auffallen.',
      holly:
        'Ein festliches Rot, das Rot einer Stechpalmenbeere: eine Spur tiefer als die anderen hellen Stile, über einem zartrosa statt weißen Dunst. Das Wasser der fertigen Weihnachtsaquarien. Blaue und weiße Fische leuchten darin; die Krake verschwindet fast.',
      lavender:
        '„Minimal“ und „Blüte“, im Farbton zur Lavendelblüte gedreht: so kräftig, wie ein derart helles Lavendel nur sein kann, über demselben weißen Dunst. Diskus und Grundel passen gut hinein.',
    },
    howTitle: 'So änderst du den Stil eines Aquariums',
    stepsHtml: [
      'Öffne Companions, tippe oben auf der Seite auf die Taste <strong>⋯</strong> und dann auf <strong>Dieses Aquarium bearbeiten</strong>.',
      'Öffne oben auf der Seite „Aquarium bearbeiten“ das Stil-Menü und such dir ein Wasser aus. Das Aquarium verwandelt sich direkt unter deinem Finger.',
      'Tippe oben auf der Seite auf das <strong>✓</strong>, um das Aquarium zu sichern. Das Widget auf deinem Home-Bildschirm passt sich an.',
    ],
    after:
      'Stile gehören zu den Aquarien, nicht zur App: Auf der Seite „Meine Aquarien“ kannst du ein kleines Aquarium im Stil „Blüte“ und ein großes im Stil „Dunkel“ nebeneinander haben und festlegen, welches dein Widget zeigt. Gärten gibt es in denselben Stilen.',
  },

  whatsNew: {
    title: 'Neuerungen und Versionshinweise',
    /** `date` is the release date, already written out in the reader's language. */
    description: (version: string, date: string) =>
      `Versionshinweise zur Aquarium-Widget-App Companions, Version für Version. Aktuell ist Version ${version}, erschienen am ${date}.`,
    kicker: 'Neues',
    h1: 'Alle Versionen, der Reihe nach.',
    lead: (version: string, date: string) =>
      `Die aktuelle Version ist Companions ${version}, erschienen am ${date}. Updates bekommst du über den App Store.`,
    /** A release's heading in the list: "4.5: Eigene Fische für jedes Aquarium". */
    heading: (version: string, title: string) => `${version}: ${title}`,
    /** A release's own page title. */
    entryTitle: (version: string, title: string) => `Companions ${version}: ${title}`,
    versionKicker: (version: string) => `Version ${version}`,
    all: 'Alle Versionen',
  },

  support: {
    title: 'Support und Kontakt',
    description: (email: string) =>
      `Hilfe zum Aquarium-Widget Companions: Lösungen für häufige Probleme und der direkte Draht zum Entwickler unter ${email}.`,
    kicker: 'Support',
    h1: 'Das kriegen wir hin.',
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Hinter Companions stehen zwei Menschen, und jede E-Mail beantwortet einer von uns persönlich. Schreib an ${email} oder nutze die Taste „E-Mail“ in den Einstellungen der App: Sie trägt die wichtigsten Angaben gleich für dich ein.`,
    /** The page's name for search engines. */
    contactName: 'Companions-Support',
    beforeTitle: 'Bevor du schreibst',
    beforeHtml: (helpUrl: string) =>
      `Die meisten Fragen beantworten schon die <a href="${helpUrl}">Hilfeseiten</a>. Diese hören wir am häufigsten:`,
    includeTitle: 'Das gehört in deine E-Mail',
    include: [
      'Dein iPhone-Modell und deine iOS-Version (Einstellungen › Allgemein › Info).',
      'Die Companions-Version. Sie steht ganz unten in den Einstellungen der App.',
      'Was du erwartet hast und was stattdessen passiert ist. Ein Bildschirmfoto oder eine Bildschirmaufnahme hilft enorm.',
    ],
    purchasesTitle: 'Käufe und Rückerstattungen',
    /** `reportUrl` is Apple's refund page, reportaproblem.apple.com. */
    purchasesHtml: (reportUrl: string) =>
      `Pakete und „Alle Fische + Insekten“ verkauft Apple über den App Store, deshalb laufen auch Rückerstattungen über Apple: Geh auf <a href="${reportUrl}" rel="noopener">reportaproblem.apple.com</a>, melde dich an und wähle den Kauf aus. Wird ein gekauftes Paket als gesperrt angezeigt, öffne die Einstellungen in der App und tippe auf <strong>Käufe wiederherstellen</strong>; achte darauf, dass du mit dem Apple Account angemeldet bist, mit dem du es gekauft hast.`,
    privacyTitle: 'Datenschutz',
    privacyHtml: (privacyUrl: string) =>
      `Bei Companions bleibt dein Aquarium auf deinem Gerät, und es werden keine personenbezogenen Daten erhoben. Die Einzelheiten stehen in der <a href="${privacyUrl}">Datenschutzrichtlinie</a>.`,
    wishTitle: 'Hast du einen Wunsch?',
    wish: 'Ein Fisch, ein Deko-Teil, ein Stil, ein Ort, an dem das Widget leben sollte: Erzähl uns davon. Viele Pakete haben als E-Mail angefangen.',
  },

  press: {
    title: 'Pressekit: Fakten, App-Symbol und Screenshots',
    description:
      'Fakten, Beschreibung, App-Symbol und Screenshots zu Companions, dem Aquarium- und Garten-Widget für den iPhone-Home-Bildschirm – für alle, die darüber schreiben.',
    kicker: 'Pressekit',
    h1: 'Du schreibst über Companions?',
    /** `email` is the support address, already a link. */
    leadHtml: (email: string) =>
      `Alles hier darf zitiert werden, und die Bilder kannst du für Berichte über die App frei verwenden. Für alles Weitere schreib an ${email}.`,
    sentenceTitle: 'In einem Satz',
    paragraphTitle: 'In einem Absatz',
    paragraph: (c: { species: number; bugs: number; props: number; languages: number; developer: string }) =>
      `Companions ist eine kostenlose iPhone-App, die ein kleines Aquarium als Widget auf den Home-Bildschirm bringt. Du wählst deine Fische aus ${count(c.species, 'handgezeichneten Art', 'handgezeichneten Arten')}, gibst jedem einen Namen, und sie schwimmen auf ihre ganz eigene Weise und in ihrem eigenen Tempo, jedes Mal, wenn du dein Handy entsperrst: im Widget, im StandBy, während das iPhone lädt, auf dem Schreibtisch deines Mac und auf der Apple Watch. Gleich neben dem Aquarium liegt ein Garten mit eigenem Widget, in dem ${count(c.bugs, 'Insekt', 'Insekten')} zu Hause sind, vor allem Schmetterlinge und Nachtfalter, die umherfliegen und auf den Blumen landen. Du musst nichts füttern, und nichts kann sterben; Füttern ist ein Spiel, das du spielen kannst, wenn du Lust hast. Aquarien und Gärten gibt es in neun Stilen mit ${count(c.props, 'Deko-Teil', 'Deko-Teilen')} zum Anordnen, und in einer Ecke können sie die Uhrzeit, das Datum, das Wetter, dein Schrittziel, den Mond oder einen Countdown zeigen. Acht Fische und drei Insekten sind in der App enthalten; die übrigen gibt es in Paketen, die du einmal kaufst, oder alle auf einmal mit „Alle Fische + Insekten“. Companions kommt ohne Konto, ohne Werbung und ohne Tracking aus und ist in ${count(c.languages, 'Sprache', 'Sprachen')} übersetzt. Hinter der App stehen ${c.developer} und Shea in Südkorea.`,
    factsTitle: 'Fakten',
    facts: {
      name: 'Name',
      what: 'Kurzbeschreibung',
      whatValue:
        'Eine iPhone-App mit zwei Widgets für den Home-Bildschirm: ein animiertes Aquarium, das du mit Fischen besetzt und den ganzen Tag im Blick hast, und ein Garten für Schmetterlinge, Nachtfalter und Bienen',
      price: 'Preis',
      priceValue:
        'Kostenlos. Fisch- und Insektenpakete sind einmalige In-App-Käufe; „Alle Fische + Insekten“ schaltet alles frei, als einmaliger Kauf auf Lebenszeit oder als Monatsabo',
      platforms: 'Plattformen',
      platformsValue: (os: string) =>
        `iPhone und iPad (${os} oder neuer), App für die Apple Watch, Mac (über iPhone-Widgets)`,
      fish: 'Fische',
      fishValue: (species: number, packs: number) =>
        `${count(species, 'Art', 'Arten')} in ${count(packs, 'Paket', 'Paketen')}; acht sind in der App enthalten`,
      bugs: 'Insekten',
      bugsValue: (bugs: number, packs: number) =>
        `${count(bugs, 'Art', 'Arten')} in ${count(packs, 'Paket', 'Paketen')}; drei sind in der App enthalten`,
      styles: 'Aquarium-Stile',
      props: 'Deko',
      propsValue: (props: number) => `${count(props, 'Deko-Teil', 'Deko-Teile')} zum Anordnen im Aquarium oder im Garten`,
      complications: 'Komplikationen',
      complicationsValue: 'Uhrzeit, Datum, Wetter, Schrittziel, Mondphase, Tagezähler, Countdown und Uhr in einer Ecke des Aquariums oder Gartens',
      languages: 'Sprachen',
      firstReleased: 'Erstveröffentlichung',
      currentVersion: 'Aktuelle Version',
      currentVersionValue: (version: string, date: string) => `${version} (${date})`,
      developer: 'Entwickler',
      developerValue: (developer: string) => `${developer} (Design und Code) und Shea (Illustration), Südkorea`,
      appStore: 'App Store',
      contact: 'Kontakt',
    },
    iconTitle: 'App-Symbol',
    iconText:
      'Das App-Symbol aus dem App Store, 1024 Pixel groß. Bitte färbe es nicht um und bring es nicht in eine andere Form.',
    iconAlt: 'Das App-Symbol von Companions: die Schwanzflosse eines Goldfischs in hellblauem Wasser',
    screenshotsTitle: 'Screenshots',
    screenshotsText:
      'Die Screenshots aus dem App Store, der Reihe nach. Klick auf einen, um die Datei in voller Größe zu öffnen.',
    screenshotAlt: (index: number) => `Companions im App Store: Screenshot ${index}`,
    downloadTitle: 'Download',
  },

  privacy: {
    title: 'Datenschutzrichtlinie',
    description:
      'Companions erhebt, verkauft oder teilt keinerlei personenbezogene Daten. Dein Aquarium bleibt auf deinem Gerät; gesendet werden nur anonyme Nutzungsstatistiken, und die kannst du abschalten.',
    kicker: 'Datenschutzrichtlinie',
    h1: 'Deine Fische gehen nur dich etwas an.',
    /** `date` is already written out in the reader's language. */
    meta: (date: string) =>
      `Zuletzt aktualisiert: ${date}. Dies ist dieselbe Richtlinie, die du in der App unter „Einstellungen“ findest.`,

    /**
     * The app's own policy, section by section, in the app's German wording word for word
     * (it is the policy of record); only the tags are added.
     */
    sections: [
      {
        title: "Kurz gesagt",
        html: "<p>Companions erhebt, verkauft oder teilt keinerlei personenbezogene Daten. Es gibt kein Konto, das du anlegen müsstest, keine Werbung und keinerlei Tracking, und alles, was die App über dein Aquarium weiß, bleibt auf deinem Gerät. Das Einzige, was Companions überhaupt sendet, sind anonyme Nutzungsstatistiken, damit ich sehen kann, welche Teile der App genutzt werden; das kannst du in den Einstellungen jederzeit abschalten.</p>",
      },
      {
        title: "Was Companions speichert",
        html: "<p>Das Einzige, was Companions speichert, ist das Aquarium selbst:</p>\n<ul>\n<li>Die Fische in deinem Aquarium und die Art jedes einzelnen</li>\n<li>Der Name, den du jedem Fisch gibst</li>\n<li>Eine zufällige Kennung für jeden Fisch, damit die App zwei Fische derselben Art auseinanderhalten kann</li>\n</ul>\n<p>Namen werden genau so gespeichert, wie du sie eingibst. Wenn du einen Fisch nach jemandem aus deinem Freundes- oder Familienkreis benennst, bleibt dieser Name wie alles andere auf deinem Gerät – und nirgendwo sonst.</p>",
      },
      {
        title: "Wo deine Daten gespeichert werden",
        html: "<p>Dein Aquarium wird auf deinem Gerät gespeichert, in einem Speicherbereich, den sich die Companions-App und ihr Home-Bildschirm-Widget teilen, damit das Widget deine Fische anzeigen kann. Companions lädt diese Daten nirgendwohin hoch.</p>\n<p>Wenn du dein Gerät mit iCloud-Backup oder auf einem Computer sicherst, kann das Backup von Apple die Daten von Companions zusammen mit denen deiner anderen Apps enthalten. Diese Backups verwaltest du selbst in den iOS-Einstellungen, und für sie gilt die Datenschutzrichtlinie von Apple, nicht diese hier.</p>",
      },
      {
        title: "Widgets",
        html: "<p>Das Companions-Widget zeigt die Fische in deinem Aquarium auf dem Home-Bildschirm oder Sperrbildschirm an. Wie jedes Widget ist es für alle sichtbar, die deinen Bildschirm sehen können. Wenn du VoiceOver verwendest, liest das Widget auch die Namen deiner Fische vor. Das Widget liest dein Aquarium aus dem gemeinsam genutzten Speicher auf deinem Gerät; es sendet keine Daten nach außen.</p>",
      },
      {
        title: "Nutzungsstatistiken",
        html: "<p>Um zu erfahren, welche Teile von Companions genutzt werden, sendet die App anonyme Nutzungsstatistiken an Google Analytics für Firebase, einen Dienst von Google. Dabei handelt es sich um Ereignisse wie das Öffnen der App, das Anzeigen eines Bildschirms, das Hinzufügen eines Fisches, die Wahl eines Aquarium-Stils oder das Freischalten eines Pakets, zusammen mit allgemeinen Angaben: Gerätemodell, iOS-Version und Sprache, Version der App sowie Land und Region, die anhand deiner Internetverbindung geschätzt werden, deren Adresse nicht gespeichert wird. Jede Installation der App erhält eine zufällige Kennung, damit wiederholte Nutzung als eine Person zählt; sie ist weder mit dir, deinem Apple Account noch mit deinen Fischen und ihren Namen verknüpft, und Companions verwendet weder die Werbe-ID noch bittet es um die Erlaubnis, dich zu tracken.</p>\n<p>Du kannst das mit dem Schalter „Nutzungsdaten teilen“ in den Einstellungen abschalten; danach wird nichts mehr gesendet. Wie Google mit diesen Statistiken umgeht, steht in der Datenschutzerklärung von Google unter <a href=\"https://policies.google.com/privacy\" rel=\"noopener\">policies.google.com/privacy</a>.</p>",
      },
      {
        title: "Berechtigungen",
        html: "<p>Companions fordert drei Systemberechtigungen an, jede erst, wenn du zum ersten Mal etwas wählst, das sie braucht, und funktioniert auch ohne jede davon.</p>\n<ul>\n<li><strong>Fotos zu deiner Fotomediathek hinzufügen:</strong> iOS fragt danach, wenn du zum ersten Mal den QR-Code eines Aquariums in der Fotos-App sicherst. Die Berechtigung erlaubt der App nur, Bilder hinzuzufügen, nicht deine vorhandenen Fotos zu sehen.</li>\n<li><strong>Deine Schritte aus Health lesen:</strong> iOS fragt danach, wenn du zum ersten Mal die Komplikation „Schrittziel“ wählst. Die App liest nur die heutige Schrittzahl, um sie in deinem Aquarium zu zeigen, und schreibt nie in Health. Die Schrittzahl und dein Ziel werden im gemeinsamen Speicher auf deinem Gerät abgelegt, damit das Widget sie zeigen kann, und sonst nirgends.</li>\n<li><strong>Dein Standort, während die App geöffnet ist:</strong> iOS fragt danach, wenn du nach der Wahl der Komplikation „Mondphase“ oder „Wetter“ unter „Einstellungen“ auf „Standort“ tippst. Die App nutzt ihn, um zu bestimmen, wie der Mond an deinem Ort am Himmel steht – gemerkt wird nur die Hemisphäre –, und um das Wetter dort vom Wetterdienst von Apple abzurufen, der dafür deinen ungefähren Standort erhält und sonst nichts. Companions speichert deinen Standort nicht und sendet ihn nirgendwo sonst hin.</li>\n</ul>\n<p>Die App greift nicht auf Kamera, Mikrofon, Kontakte, Kalender oder Mitteilungen zu und bittet nicht um die Erlaubnis, dich über andere Apps oder Websites hinweg zu tracken.</p>",
      },
      {
        title: "Dienste von Drittanbietern",
        html: "<p>Abgesehen von Google Analytics für Firebase, wie oben beschrieben, enthält Companions keine Software Development Kits (SDKs) von Drittanbietern: keine Absturzberichte und keine Werbung.</p>\n<p>Der App Store übernimmt das Laden und Aktualisieren der App, die Pakete, die du kaufst, sowie alle Bewertungen und Rezensionen, die du hinterlässt. Companions sieht deine Zahlungsdaten nie. Für diese Vorgänge gilt die Datenschutzrichtlinie von Apple.</p>",
      },
      {
        title: "Was du selbst teilst",
        html: "<p>Einige Tasten in den Einstellungen öffnen andere Apps – und nur, wenn du sie antippst:</p>\n<ul>\n<li><strong>„E-Mail“</strong> öffnet deine Mail-App mit einer neuen Nachricht an mich. Alles, was du schreibst, wird von deinem E-Mail-Anbieter gesendet, und ich erhalte nur, was du abschickst.</li>\n<li><strong>„Companions teilen“</strong> öffnet das Teilen-Menü von iOS mit einem Link zur App. Companions erfährt nicht, mit wem du die App teilst.</li>\n<li><strong>„Companions bewerten“</strong> bittet Apple, seine Bewertungsanfrage anzuzeigen. Die Bewertung läuft über Apple; Companions erhält sie nicht.</li>\n<li><strong>„Dieses Aquarium teilen“</strong> im Menü der Hauptseite erzeugt einen Code, der nur das Wasser und die Deko des Aquariums enthält – nichts über dich oder deine Fische – und öffnet das Teilen-Menü, damit du ihn verschicken kannst.</li>\n</ul>",
      },
      {
        title: "Deine Kontrolle",
        html: "<p>Du hast die volle Kontrolle über dein Aquarium:</p>\n<ul>\n<li>Benenne jeden Fisch jederzeit um oder entferne ihn über die Leiste unten am Aquarium</li>\n<li>Wenn du einen Fisch entfernst, wird er von deinem Gerät gelöscht</li>\n<li>Schalte die Nutzungsstatistiken mit dem Schalter „Nutzungsdaten teilen“ in den Einstellungen ab</li>\n<li>Wenn du die Companions-App löschst, werden das Aquarium und alles andere gelöscht, was die App auf deinem Gerät gespeichert hat (ein zuvor erstelltes Backup deines Geräts kann noch eine Kopie enthalten, bis es ersetzt wird)</li>\n</ul>",
      },
      {
        title: "Kinder",
        html: "<p>Companions erhebt von niemandem personenbezogene Daten – unabhängig vom Alter. Die oben beschriebenen Nutzungsstatistiken sind anonym und enthalten niemals Namen, in die App eingegebene Texte oder irgendetwas, das ein Kind oder irgendjemand sonst identifizieren könnte.</p>",
      },
    ],

    /** The one section the app's policy does not have: what this website itself does. */
    website: {
      title: 'Diese Website',
      /** Shown while the website counts visits with Google Analytics. `githubUrl` and
          `googleUrl` are the two companies' privacy statements. */
      countedHtml: (githubUrl: string, googleUrl: string) =>
        `<p>Diese Website besteht aus statischen Seiten, die von GitHub Pages ausgeliefert werden; die Schriften und Bilder kommen von der Website selbst. Wie GitHub mit Webserver-Protokollen umgeht, steht in der <a href="${githubUrl}" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>
<p>Um zu erfahren, wie viele Menschen die Website besuchen, woher sie kommen und welche Seiten und Schaltflächen genutzt werden, verwendet die Website Google Analytics, einen Dienst von Google. Erfasst werden die Seiten, die du öffnest, die Links und Schaltflächen, die du hier anklickst, die Website, von der du gekommen bist, sowie allgemeine Angaben: dein Browser, dein Gerätetyp und deine Sprache sowie Land und Stadt, die anhand deiner Internetverbindung geschätzt werden, deren Adresse nicht gespeichert wird. Damit wiederholte Besuche als ein Besucher zählen, speichert Google Analytics bis zu zwei Jahre lang eine zufällige Kennung in zwei Cookies in deinem Browser: in <code>_ga</code> und in einem weiteren, dessen Name mit <code>_ga_</code> beginnt. Die Kennung ist weder mit deinem Namen noch mit der App oder deinen Fischen verknüpft, und nichts davon wird für Werbung verwendet.</p>
<p>Ist die Uhr deines Browsers auf eine Zeitzone in Europa eingestellt, fragt die Website vorher, und von Google wird nichts geladen, solange du es nicht erlaubst. Die Statistiken bleiben außerdem ohne Nachfrage ausgeschaltet, wenn dein Browser das Signal „Global Privacy Control“ oder „Do Not Track“ sendet. Egal, wo du bist: Du kannst deine Entscheidung hier jederzeit ändern, und wenn du die Statistiken ausschaltest, werden auch die Cookies entfernt. Wie Google mit diesen Statistiken umgeht, steht in der Datenschutzerklärung von Google unter <a href="${googleUrl}" rel="noopener">policies.google.com/privacy</a>.</p>`,
      /** Shown while the website counts nothing. */
      uncountedHtml: (githubUrl: string) =>
        `<p>Diese Website besteht aus statischen Seiten, die von GitHub Pages ausgeliefert werden. Sie setzt keine Cookies, verwendet keine Analysedienste und bindet nichts von Dritten ein; die Schriften und Bilder kommen von der Website selbst. Wie GitHub mit Webserver-Protokollen umgeht, steht in der <a href="${githubUrl}" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>`,
      /** The switch under the section. `state` is `on` or `off` below, already in bold. */
      statisticsHtml: (state: string) => `Die Website-Statistiken sind in diesem Browser ${state}.`,
      on: 'eingeschaltet',
      off: 'ausgeschaltet',
      turnOn: 'Einschalten',
      turnOff: 'Ausschalten',
      updated: (date: string) =>
        `Dieser Abschnitt betrifft nur die Website und wurde zuletzt am ${date} aktualisiert.`,
    },

    changes: {
      title: "Änderungen an dieser Richtlinie",
      html: "<p>Sollte sich jemals ändern, wie Companions mit Daten umgeht, wird diese Richtlinie in der App aktualisiert und das Datum oben angepasst. Die aktuelle Version findest du jederzeit in den Einstellungen.</p>",
    },
    contact: {
      title: "Kontakt",
      html: (email: string) =>
        "<p>Wenn du Fragen zu dieser Richtlinie oder dazu hast, wie Companions mit deinen Daten umgeht, schreib mir an " + email + " oder verwende die Taste „E-Mail“ in den Einstellungen.</p>",
    },
  },

  /** The bar that asks visitors in Europe before their visit is counted. */
  consent: {
    label: 'Website-Statistiken',
    /** `privacyUrl` is the privacy page's "This website" section. */
    html: (privacyUrl: string) =>
      `<strong>Darf diese Website deinen Besuch zählen?</strong> Mit Google Analytics, das Cookies setzt, würde sie sehen, welche Seiten und Schaltflächen genutzt werden. Niemals für Werbung. <a href="${privacyUrl}">So funktioniert es</a>`,
    no: 'Nein, danke',
    allow: 'Erlauben',
  },

  notFound: {
    title: 'Seite nicht gefunden',
    description: 'Diese Seite ist davongeschwommen. Versuch es mit den Hilfeseiten oder der Startseite.',
    h1: 'Diese Seite ist davongeschwommen.',
    lead: 'Unter dieser Adresse gibt es nichts. Den Fischen geht es aber gut.',
    home: 'Zurück zur Startseite',
    help: 'Hilfe und FAQ',
  },
};

export default dictionary;
