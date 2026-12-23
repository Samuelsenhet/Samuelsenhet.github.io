export type ProjectStatus = 'shipped' | 'running' | 'building';

export type Project = {
  slug: string;
  name: string;
  /** One line, plain language, no selling. */
  summary: string;
  status: ProjectStatus;
  /** Shown in the ledger's value column. A version for shipped work, a dash otherwise. */
  marker: string;
  statusLabel: string;
  /**
   * The public repository URL, or null while the source is closed. The project
   * page derives its Source row from this, so opening a project really is an
   * edit to this one field.
   */
  repo: string | null;
  /** False for work that is not software, so the page drops the code framing. */
  isSoftware?: boolean;
  /** Real screenshots, in the order they tell the story. */
  shots?: { src: string; alt: string }[];
  /** Enhet Studio's page for it, on a phone: a picture of the idea, not of the app itself. */
  phone?: { src: string; alt: string };
  /** Set only when there is something a stranger can actually open. */
  link: { label: string; href: string } | null;
  stack: string[];
  /** Paragraphs for the project page. */
  body: string[];
  /** Short, concrete, verifiable. Rendered as a definition list. `href` makes the value a link. */
  facts: { term: string; value: string; href?: string }[];
};

export const projects: Project[] = [
  {
    slug: 'maak',
    name: 'MÄÄK',
    summary:
      'A Swedish app for knowing yourself, and for understanding how you work with other people.',
    status: 'shipped',
    marker: '1.0.8',
    statusLabel: 'Live on the App Store',
    repo: null,
    link: {
      label: 'View on the App Store',
      href: 'https://apps.apple.com/se/app/id6789912827',
    },
    phone: { src: '/phones/maak.webp', alt: 'MÄÄK on Enhet Studio: Get to know yourself. The question of the day is, What do you say yes to when you mean no?' },
    stack: ['TypeScript', 'Expo', 'React', 'Supabase', 'PostgreSQL'],
    shots: [
      {
        src: '/maak/start-with-yourself.webp',
        alt: 'The first screen: a private room with the teacher, which says it asks calm questions and that there are no profiles and no swiping.',
      },
      {
        src: '/maak/rehearse-a-dynamic.webp',
        alt: 'Rehearsing a dynamic, labelled in the app as an imagined counterpart and not a real person, showing what would spark and what would chafe.',
      },
      {
        src: '/maak/your-data-in-plain-text.webp',
        alt: 'Everything the app knows about you written in plain language, with buttons to correct it or make it forget.',
      },
    ],
    body: [
      'Most apps want you to scroll faster. MÄÄK wants you to understand yourself better, and it does not start with other people. It starts with you.',
      'You open it and meet your teacher: a private room that reflects you back. You answer calm questions about who you are, and it shows you a reading of what it sees, how you make closeness, and where things chafe. There are no right answers. Probes follow, short questions drawn out one at a time, and what they turn up becomes a library of your own that grows at whatever pace you set.',
      'It also lets you rehearse a dynamic before you live it. You meet an imagined counterpart and see what would happen between you: the spark, the friction, and the question underneath. That is an exercise in self-understanding rather than a catalogue of people. There are no profiles to browse and no strangers.',
      'Other people do reach you, but never directly and never as a profile. Answer the question of the day and the teacher may show you how someone else answered the same one, anonymously: no name, no time, no place, just two ways of seeing the same thing. If that echo moves them, they can write you a letter. A first name is shared and nothing else, no photograph and no contact details, and the teacher carries the letters between you. Declining looks exactly like silence, so nobody ever learns they were passed over.',
      'You can always read, in plain language, what the app knows about you. Delete your account and everything goes ninety days later, through an automatic process at the database level rather than a promise in a policy. No advertising, no ad SDKs, and no tracking across apps.',
      'I built it end to end: the iOS app, the database and its access rules, the edge functions, the Swedish copy, the App Store listing, and the review submissions. It is on version 1.0.8.',
    ],
    facts: [
      { term: 'What it is', value: 'Self-knowledge, one question at a time' },
      { term: 'Released', value: 'July 2026, on version 1.0.8 since October' },
      { term: 'Categories', value: 'Health and Fitness, Education' },
      { term: 'Platform', value: 'iOS, built with Expo and EAS' },
      { term: 'Backend', value: 'Supabase: Postgres, Realtime, Edge Functions' },
      { term: 'Other people', value: 'Reach you through an anonymous echo, never a profile' },
      { term: 'Sign-in', value: 'Phone number, SMS one-time code' },
      { term: 'Language', value: 'Swedish, written in Swedish from the start' },
      { term: 'Website', value: 'maakapp.se', href: 'https://maakapp.se' },
    ],
  },
  {
    slug: 'prata-oppet',
    name: 'Prata Öppet',
    summary:
      'A circle where men sit down together and say what is actually going on.',
    status: 'running',
    marker: '',
    statusLabel: 'Running, three years in',
    repo: null,
    isSoftware: false,
    link: {
      label: 'Follow on Instagram',
      href: 'https://www.instagram.com/prataoppet/',
    },
    stack: [],
    body: [
      'Men are expected to be quiet, strong and self-sufficient. The expectation is not harmless. It keeps men from saying anything until the situation is already an emergency, and it is a large part of why so few of them ask for help in time.',
      'Prata Öppet is the plainest possible answer to that: a group of men in a room, talking about what is actually going on. Nobody is there to fix anybody. There is no advice and no judgement, only saying it out loud to people who will not flinch.',
      'I have been running the circle for three years. A session is fifteen to twenty men with someone facilitating, and the conversation has a deliberate shape, so that nobody has to work out how to begin and everyone who wants to speak gets to. It runs both in a room and online. A room does something a screen cannot, and online reaches the men that distance, logistics, or plain nerves would otherwise keep away.',
      'What comes next is making it bigger than one circle: more cities, training and certifying facilitators so that quality survives the growth, and a podcast of conversations with men and with the people who work in mental health. Three years have shown me that men will talk. They just need somewhere it is safe to.',
    ],
    facts: [
      { term: 'What it is', value: 'Conversation circles for men, in a room and online' },
      { term: 'Running', value: 'Three years' },
      { term: 'A session', value: 'Fifteen to twenty men, with a facilitator' },
      { term: 'Who it is for', value: 'Men 20 to 35 first, then 35 to 55' },
      { term: 'Inspired by', value: 'Beam, and The Chi' },
      { term: 'Next', value: 'More cities, facilitator training, a podcast' },
    ],
  },
  {
    slug: 'hittegods',
    name: 'Hittegods',
    summary:
      'A private iPhone app where you keep what you have lost as notes in a box: things, people, places, moments.',
    status: 'building',
    marker: '',
    statusLabel: 'In development',
    repo: null,
    link: { label: 'See the page', href: 'https://hittegods-2.expo.app' },
    phone: { src: '/phones/hittegods.webp', alt: 'Hittegods on Enhet Studio: A box for what you lost. A paper tag, The courage I had when I was ten, on its way into the box.' },
    stack: ['TypeScript', 'Expo', 'React Native', 'SQLite'],
    body: [
      'Hittegods is a box for what you have lost: a thing, a person, a place, a moment, or the person you used to be. Each one goes in as a note, and the notes sit on shelves for what you want to find again, what you want to remember, and what has turned up.',
      'It asks one question a day and reminds you gently, at most once a week. The box locks with Face ID.',
      'There is no server. Everything stays on the phone. Still in development.',
    ],
    facts: [
      { term: 'Platform', value: 'iPhone, built with Expo' },
      { term: 'Your notes', value: 'Stored on the phone only, no server' },
      { term: 'Lock', value: 'Face ID' },
      { term: 'Market', value: 'Sweden' },
    ],
  },
  {
    slug: 'bibelrosten',
    name: 'Bibelrösten',
    summary:
      'A Swedish voice you can call and talk with, which cannot misquote scripture.',
    status: 'building',
    marker: '0.1',
    statusLabel: 'In development',
    repo: null,
    link: null,
    phone: { src: '/phones/bibelrosten.webp', alt: 'Bibelrösten on Enhet Studio: Call and talk about the Bible. A ring, a dot, and one button that says Call.' },
    stack: ['TypeScript', 'Anthropic API', 'WebSockets', 'Speech to text', 'Text to speech'],
    body: [
      'You call it the way you call a person. It listens, it talks back in Swedish, and after five minutes it says goodbye. There is no account, no chat log to read, and no library of content to browse. One screen: a name, a circle, and a button that says Ring.',
      'The hard part is not the conversation. It is the promise that when the voice says "the Bible says", the words that follow are really in the Bible. Language models paraphrase scripture confidently and incorrectly, so the model is not allowed to write it. The model writes a reference; a control layer between speech recognition and speech synthesis looks that reference up and inserts the verified text. The model never holds the quote.',
      'Memory lives on the phone, not on a server, and deleting it deletes it. The 0.1 build closed in September 2026.',
    ],
    facts: [
      { term: 'Shape', value: 'A five minute spoken call, no account' },
      { term: 'The rule', value: 'The model writes a reference, the server inserts the text' },
      { term: 'Memory', value: 'Stored on the device, genuinely deletable' },
      { term: 'Language', value: 'Swedish' },
    ],
  },
  {
    slug: 'crava',
    name: 'Crava',
    summary:
      'A second-hand marketplace turned around: buyers post what they want, sellers come to them.',
    status: 'building',
    marker: '',
    statusLabel: 'In development',
    repo: null,
    link: null,
    phone: { src: '/phones/crava.webp', alt: 'Crava on Enhet Studio: Say what you are looking for. The sellers come. Wish, get offers, choose.' },
    stack: ['TypeScript', 'React Native', 'Expo Router', 'Supabase'],
    body: [
      'On every second-hand site the buyer does the searching. You scan a thousand listings, none of them is the thing you wanted, and you give up. Crava reverses it. The buyer writes down the exact thing they are looking for, and sellers who own that thing send offers.',
      'That inversion only works if both sides trust a stranger enough to complete the trade, so identity is verified with BankID and the money is held in escrow until the item arrives.',
      'It is a Swedish marketplace, built mobile first. Still in development.',
    ],
    facts: [
      { term: 'Model', value: 'Buyers post wishes, sellers send offers' },
      { term: 'Trust', value: 'BankID identity check, escrowed payment' },
      { term: 'Platform', value: 'iOS and Android, built with Expo' },
      { term: 'Market', value: 'Sweden' },
    ],
  },
  {
    slug: 'heytid',
    name: 'Heytid',
    summary:
      'A booking app: you publish times in an iOS app, and the people you invite book them on the web.',
    status: 'building',
    marker: '',
    statusLabel: 'In development',
    repo: null,
    link: null,
    stack: ['TypeScript', 'Expo', 'React', 'Supabase', 'PostgreSQL'],
    body: [
      'Heytid is for people who meet others, one to one or in a group, and want them to book a time. You set up your times in the app on your phone, and you send people a personal link.',
      'The people you invite never need an account or an app. They open the link, confirm with a code sent to their phone, and book. You see who is coming.',
      'One active meetup at a time is free. More than that is a subscription, bought in the app through the App Store. It is Swedish, and it is sold in Sweden only.',
    ],
    facts: [
      { term: 'What it is', value: 'Booking with a personal link' },
      { term: 'Platform', value: 'iOS for the host, the web for guests' },
      { term: 'Guests sign in with', value: 'Phone number, SMS one-time code' },
      { term: 'Backend', value: 'Supabase, hosted in Ireland' },
      { term: 'Language', value: 'Swedish' },
    ],
  },
  {
    slug: 'hand',
    name: 'HAND',
    summary:
      "A personal agent for real paperwork: hand it a letter, an invoice or a contract and say 'take care of this'.",
    status: 'building',
    marker: '',
    statusLabel: 'In development',
    repo: null,
    link: null,
    phone: { src: '/phones/hand.webp', alt: 'HAND on Enhet Studio: Give it the letter. It takes care of it. Understand, handle, done.' },
    stack: ['TypeScript', 'Expo', 'React', 'Supabase', 'PostgreSQL'],
    body: [
      'HAND is for the administration that piles up: the letter you have not opened, the invoice you need to question, the contract you are not sure about. You give it the document and say: take care of this.',
      'It reads the document, works out what needs to happen, and prepares it. Nothing leaves the app without your approval: you see exactly what it will send, and it acts only on what you approved.',
      'Insurance is the first area it handles. It is an iPhone app, written in Swedish.',
    ],
    facts: [
      { term: 'What it is', value: 'An agent for paperwork, with your approval at every step' },
      { term: 'Platform', value: 'iOS, built with Expo' },
      { term: 'Backend', value: 'Supabase: Postgres, Edge Functions' },
      { term: 'First area', value: 'Insurance' },
      { term: 'Language', value: 'Swedish' },
    ],
  },
];

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
