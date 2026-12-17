// Textual references are locators plus paraphrased notes. No verse text is reproduced or invented.
module.exports = [
  {
    slug: 'vedas', name: 'Vedas', sanskritName: 'Veda', devanagari: 'वेद', category: 'scripture', order: 1,
    simpleExplanation: 'The oldest body of Hindu sacred literature, traditionally regarded as revealed knowledge (śruti).',
    detailedExplanation: 'The Vedas comprise four collections: Ṛgveda, Sāmaveda, Yajurveda and Atharvaveda. Each has layers: Saṃhitās (hymns and mantras), Brāhmaṇas (ritual commentary), Āraṇyakas, and Upaniṣads. Scholars generally date the Ṛgveda hymns to roughly the second millennium BCE, with later layers composed over following centuries; the texts were preserved orally for a long time before being written down. Hindu tradition treats them as śruti ("that which is heard"), distinct from smṛti ("remembered") texts such as the epics and Purāṇas.',
    interpretations: [
      { school: 'Traditional (Mīmāṃsā)', summary: 'Emphasises the ritual portions (karma-kāṇḍa) as the Veda\'s central purpose.' },
      { school: 'Vedānta', summary: 'Emphasises the Upaniṣadic portions (jñāna-kāṇḍa) concerned with knowledge of the self and ultimate reality.' },
      { school: 'Academic historical-philological', summary: 'Treats the Vedas as composed texts of successive periods, studied through linguistics and archaeology.' },
    ],
    textualReferences: [{ work: 'Ṛgveda', locator: '10.129 (Nāsadīya Sūkta)', note: 'A hymn that asks how the world began and ends by acknowledging uncertainty about the origin of creation.' }],
    related: ['upanishads', 'brahman'], sources: ['jamison-brereton-rigveda', 'flood-hinduism'],
  },
  {
    slug: 'upanishads', name: 'Upanishads', sanskritName: 'Upaniṣad', devanagari: 'उपनिषद्', category: 'scripture', order: 2,
    simpleExplanation: 'Philosophical texts at the end of the Vedas that inquire into the self (ātman) and ultimate reality (brahman).',
    detailedExplanation: 'The Upaniṣads are a diverse set of texts composed over many centuries. The oldest prose Upaniṣads (e.g. Bṛhadāraṇyaka and Chāndogya) are usually dated before or around the middle of the first millennium BCE. They discuss the nature of the self, death, rebirth, and the relation of the individual to the whole. Later Vedānta schools treat the Upaniṣads, together with the Brahma Sūtras and the Bhagavad Gītā, as the three foundational sources (prasthānatraya).',
    interpretations: [
      { school: 'Advaita (Śaṅkara)', summary: 'Reads the Upaniṣads as teaching non-dual identity of ātman and brahman.' },
      { school: 'Viśiṣṭādvaita (Rāmānuja)', summary: 'Reads them as teaching a qualified non-dualism: individual selves are real and dependent on brahman.' },
      { school: 'Dvaita (Madhva)', summary: 'Reads them as teaching a fundamental distinction between the individual self and God.' },
    ],
    textualReferences: [
      { work: 'Chāndogya Upaniṣad', locator: '6.8.7', note: 'The "tat tvam asi" teaching from Uddālaka to Śvetaketu about the identity of the self with the subtle essence of all things; its meaning is read differently by the schools.' },
      { work: 'Bṛhadāraṇyaka Upaniṣad', locator: '1.4.10', note: 'Contains the "aham brahmāsmi" statement.' },
    ],
    related: ['atman', 'brahman', 'maya'], sources: ['olivelle-early-upanisads', 'olivelle-upanisads', 'radhakrishnan-upanishads'],
  },
  {
    slug: 'bhagavad-gita', name: 'Bhagavad Gita', sanskritName: 'Bhagavad Gītā', devanagari: 'भगवद्गीता', category: 'scripture', order: 3,
    simpleExplanation: 'A 700-verse dialogue in the Mahābhārata in which Krishna advises the warrior Arjuna about duty, action, knowledge and devotion.',
    detailedExplanation: 'The Gītā is set at the start of the Kurukṣetra war (Mahābhārata, Bhīṣma Parvan, chapters 23–40 in the critical numbering commonly cited as 6.23–6.40). Arjuna hesitates to fight; Krishna responds with teachings on the imperishable self, selfless action (karma yoga), knowledge (jñāna yoga) and devotion (bhakti yoga), and on the three guṇas. It is usually dated between roughly the 5th and 2nd centuries BCE, though dating is debated.',
    interpretations: [
      { school: 'Advaita (Śaṅkara)', summary: 'Emphasises knowledge of the non-dual self as the highest aim; action purifies the mind.' },
      { school: 'Viśiṣṭādvaita (Rāmānuja)', summary: 'Emphasises devotion and surrender to a personal God.' },
      { school: 'Modern readings (e.g. Gandhi, Tilak)', summary: 'Emphasise selfless action in the world; also debated for its treatment of violence and duty.' },
    ],
    textualReferences: [
      { work: 'Bhagavad Gītā', locator: '2.20', note: 'Teaches that the self is not born and does not die.' },
      { work: 'Bhagavad Gītā', locator: '2.47', note: 'States one has a claim to action but not to its fruits.' },
      { work: 'Bhagavad Gītā', locator: '14.5', note: 'Introduces sattva, rajas and tamas as qualities of nature that bind the embodied self.' },
    ],
    related: ['karma', 'dharma', 'gunas', 'atman'], sources: ['miller-gita', 'sargeant-gita', 'flood-hinduism'],
  },
  {
    slug: 'puranas', name: 'Puranas', sanskritName: 'Purāṇa', devanagari: 'पुराण', category: 'scripture', order: 4,
    simpleExplanation: 'A large genre of texts containing myths, genealogies, cosmology and devotional teaching, traditionally counted as eighteen major works.',
    detailedExplanation: 'The Purāṇas (e.g. Viṣṇu, Bhāgavata, Śiva, Devī-Māhātmya within the Mārkaṇḍeya) are smṛti texts compiled over a long period, mostly in the first millennium CE and after. Traditionally they treat five topics: primary creation, secondary creation, genealogies, Manu-periods and dynastic histories. Their cosmology uses vast cyclical time scales (yugas, kalpas) and is mythological-theological, not a physical model.',
    interpretations: [
      { school: 'Devotional traditions', summary: 'Read Purāṇas as vehicles of bhakti centred on Viṣṇu, Śiva or the Goddess.' },
      { school: 'Academic', summary: 'Treat them as evolving, composite texts that record religious, social and regional history.' },
    ],
    textualReferences: [{ work: 'Viṣṇu Purāṇa', locator: 'Book 1', note: 'Contains an account of creation and cosmic cycles.' }],
    related: ['vedas', 'dharma'], sources: ['doniger-puranas', 'flood-hinduism'],
  },
  {
    slug: 'atman', name: 'Atman', sanskritName: 'Ātman', devanagari: 'आत्मन्', category: 'core-concept', order: 5,
    simpleExplanation: 'The self; in many Vedānta readings, the unchanging witness-consciousness underlying individual experience.',
    detailedExplanation: 'In the Upaniṣads ātman is investigated as what a person most fundamentally is, beyond body, breath and mind. Schools disagree about its relation to brahman: Advaita holds that ātman and brahman are one; Viśiṣṭādvaita holds that the self is a dependent part of brahman; Dvaita holds that they are distinct. Buddhism, in contrast, argues for anātman (no permanent self), so ātman is a position within Hindu thought, not a universal claim.',
    interpretations: [
      { school: 'Advaita', summary: 'Ātman is identical with brahman; apparent individuality arises from ignorance (avidyā).' },
      { school: 'Viśiṣṭādvaita', summary: 'The self is real, eternal and distinct, yet inseparable from and dependent on brahman.' },
      { school: 'Dvaita', summary: 'The self and God are eternally different.' },
    ],
    textualReferences: [
      { work: 'Bhagavad Gītā', locator: '2.20', note: 'The self is described as unborn and not destroyed when the body is destroyed.' },
      { work: 'Kaṭha Upaniṣad', locator: '1.3.3–4', note: 'The chariot image: self as passenger, body as chariot, intellect as driver, mind as reins.' },
    ],
    related: ['brahman', 'upanishads', 'moksha'], sources: ['olivelle-early-upanisads', 'deutsch-advaita'],
  },
  {
    slug: 'brahman', name: 'Brahman', sanskritName: 'Brahman', devanagari: 'ब्रह्मन्', category: 'core-concept', order: 6,
    simpleExplanation: 'The ultimate reality or ground of all existence in Vedānta; not to be confused with Brahmā (a deity) or brāhmaṇa (a priestly class).',
    detailedExplanation: 'The word brahman originally referred to the power of sacred utterance in Vedic ritual and came in the Upaniṣads to denote the ultimate principle underlying the universe. Taittirīya Upaniṣad 2.1.1 is often cited for a description of brahman as true, knowing and infinite. Advaita describes brahman as nirguṇa (without attributes); theistic Vedānta identifies brahman with a personal God who has auspicious qualities (saguṇa).',
    interpretations: [
      { school: 'Advaita', summary: 'Brahman is the sole reality, non-dual and attributeless; the world\'s multiplicity is a matter of appearance.' },
      { school: 'Viśiṣṭādvaita', summary: 'Brahman is Viṣṇu/Nārāyaṇa with the world and selves as his body.' },
    ],
    textualReferences: [{ work: 'Taittirīya Upaniṣad', locator: '2.1.1', note: 'Gives the well-known description of brahman as satyam, jñānam, anantam.' }],
    related: ['atman', 'maya', 'upanishads'], sources: ['olivelle-early-upanisads', 'deutsch-advaita', 'flood-hinduism'],
  },
  {
    slug: 'karma', name: 'Karma', sanskritName: 'Karman', devanagari: 'कर्म', category: 'core-concept', order: 7,
    simpleExplanation: 'Action and its consequences; in Hindu thought, intentional action shapes future experience, including future births.',
    detailedExplanation: 'Karma begins in the Vedic sense of ritual action, and in the Upaniṣads becomes linked to rebirth and ethical causation. The Gītā distinguishes action performed with attachment to results from action performed as duty without such attachment. Karma is a moral-metaphysical doctrine, not a physical law; traditions differ on how strictly it determines outcomes and whether grace or knowledge can override it.',
    interpretations: [
      { school: 'Advaita', summary: 'Karma operates within the realm of ignorance; liberating knowledge ends its binding power.' },
      { school: 'Bhakti traditions', summary: 'Divine grace may relieve the weight of accumulated karma.' },
    ],
    textualReferences: [
      { work: 'Bṛhadāraṇyaka Upaniṣad', locator: '3.2.13; 4.4.5', note: 'Associates one\'s future state with one\'s actions and desires.' },
      { work: 'Bhagavad Gītā', locator: '2.47; 3.19', note: 'Advocates action done without attachment to results.' },
    ],
    related: ['dharma', 'moksha', 'bhagavad-gita'], sources: ['olivelle-early-upanisads', 'miller-gita', 'flood-hinduism'],
  },
  {
    slug: 'dharma', name: 'Dharma', sanskritName: 'Dharma', devanagari: 'धर्म', category: 'core-concept', order: 8,
    simpleExplanation: 'Right order and duty: the principles that uphold society, the cosmos and individual conduct.',
    detailedExplanation: 'Dharma has many senses: cosmic order, law, ethical duty, and religious practice. Dharmaśāstra literature (e.g. Manusmṛti, Yājñavalkya Smṛti) develops it into social and ritual duties (varṇāśrama-dharma), which has been historically contested and criticised for hierarchy. The Mahābhārata and the Gītā treat dharma as subtle and context-dependent, often involving conflicts of duty.',
    interpretations: [
      { school: 'Dharmaśāstra tradition', summary: 'Prescribes duties by stage of life and social position.' },
      { school: 'Gītā / Mahābhārata', summary: 'Shows dharma as subtle; one\'s own duty (svadharma) must be carried out without attachment.' },
      { school: 'Modern reform thinkers', summary: 'Stress universal ethical principles such as non-violence (ahiṃsā) and reject birth-based hierarchy.' },
    ],
    textualReferences: [{ work: 'Bhagavad Gītā', locator: '4.7–8; 3.35', note: 'Speaks of dharma\'s restoration and of the primacy of one\'s own duty.' }],
    related: ['karma', 'bhagavad-gita', 'puranas'], sources: ['flood-hinduism', 'miller-gita'],
  },
  {
    slug: 'maya', name: 'Maya', sanskritName: 'Māyā', devanagari: 'माया', category: 'core-concept', order: 9,
    simpleExplanation: 'The power by which the one reality appears as a world of many separate things; in Advaita, often translated "illusion" though this is contested.',
    detailedExplanation: 'In the Ṛgveda māyā refers to wondrous or deceptive power. In Advaita Vedānta, especially in Śaṅkara\'s tradition, māyā explains how a single non-dual brahman appears as a manifold world: the world is neither absolutely real nor absolutely unreal (anirvacanīya). Critics from other Vedānta schools reject the "illusion" reading, and many scholars caution that "illusion" overstates what māyā means.',
    interpretations: [
      { school: 'Advaita', summary: 'Māyā is the indescribable power of appearance; recognising brahman dissolves the sense of separateness.' },
      { school: 'Viśiṣṭādvaita', summary: 'The world is real; māyā refers to God\'s wondrous creative power.' },
      { school: 'Śākta traditions', summary: 'Māyā is identified with the Goddess as the creative power of brahman.' },
    ],
    textualReferences: [{ work: 'Bhagavad Gītā', locator: '7.14', note: 'Describes the divine māyā of the guṇas as hard to cross, and crossed through surrender.' }],
    related: ['brahman', 'gunas', 'atman'], sources: ['deutsch-advaita', 'flood-hinduism'],
  },
  {
    slug: 'gunas', name: 'Three Gunas', sanskritName: 'Guṇa', devanagari: 'गुण', category: 'core-concept', order: 10,
    simpleExplanation: 'Sattva (clarity), rajas (activity) and tamas (inertia): three qualities that, in Sāṃkhya and the Gītā, make up all of nature.',
    detailedExplanation: 'In Sāṃkhya, prakṛti (nature) consists of three guṇas in dynamic balance; when the balance is disturbed, the manifest world evolves. The Gītā (ch. 14, 17, 18) applies the model to knowledge, action, food, faith and character. The guṇas are a classificatory system of psychological and material qualities, not a chemical or physical theory.',
    interpretations: [
      { school: 'Sāṃkhya', summary: 'Guṇas constitute prakṛti, which is distinct from the witnessing consciousness (puruṣa).' },
      { school: 'Gītā', summary: 'Liberation is described as going beyond all three guṇas (guṇātīta).' },
    ],
    textualReferences: [{ work: 'Bhagavad Gītā', locator: '14.5–9', note: 'Describes how each guṇa binds the self: sattva to happiness and knowledge, rajas to action, tamas to heedlessness.' }],
    related: ['maya', 'bhagavad-gita', 'moksha'], sources: ['miller-gita', 'flood-hinduism'],
  },
  {
    slug: 'moksha', name: 'Moksha', sanskritName: 'Mokṣa', devanagari: 'मोक्ष', category: 'core-concept', order: 11,
    simpleExplanation: 'Liberation from the cycle of birth and death (saṃsāra) and from ignorance, the highest human aim in many Hindu traditions.',
    detailedExplanation: 'Moksha is one of four human aims (puruṣārthas) with dharma, artha and kāma. Schools describe it differently: as realisation of non-dual identity with brahman (Advaita), as eternal loving service in the presence of God (Viśiṣṭādvaita, Vaiṣṇava traditions), or as isolation of consciousness from nature (Sāṃkhya-Yoga kaivalya). Practices include knowledge, devotion, disciplined action and meditation.',
    interpretations: [
      { school: 'Advaita', summary: 'Jīvanmukti: liberation possible while living, through knowledge of one\'s identity with brahman.' },
      { school: 'Vaiṣṇava Vedānta', summary: 'Liberation is entering God\'s presence; individuality is retained.' },
    ],
    textualReferences: [{ work: 'Kaṭha Upaniṣad', locator: '2.3.14 (also numbered 6.14)', note: 'Says that when desires lodged in the heart are released, a mortal becomes immortal; verse numbering varies by edition.' }],
    related: ['atman', 'karma', 'brahman'], sources: ['olivelle-early-upanisads', 'flood-hinduism'],
  },
  {
    slug: 'yoga', name: 'Yoga', sanskritName: 'Yoga', devanagari: 'योग', category: 'philosophy', order: 12,
    simpleExplanation: 'A family of disciplines for self-mastery and liberation; in Patañjali\'s system, the stilling of the mind\'s fluctuations.',
    detailedExplanation: 'The Yoga Sūtras (compiled in roughly the early centuries CE; dating debated) define yoga as the cessation of the fluctuations of the mind (1.2) and set out an eight-limbed path (aṣṭāṅga): yama, niyama, āsana, prāṇāyāma, pratyāhāra, dhāraṇā, dhyāna and samādhi. The Gītā presents karma, jñāna and bhakti yoga. Modern postural yoga is a 20th-century development that draws on, but differs from, these classical sources.',
    interpretations: [
      { school: 'Classical Yoga (Patañjali)', summary: 'Dualist framework in which consciousness is separated from nature.' },
      { school: 'Gītā', summary: 'Yoga as skill in action, equanimity and devotion.' },
      { school: 'Hatha and Tantric traditions', summary: 'Use body, breath and subtle-body practices, including the chakra system.' },
    ],
    textualReferences: [{ work: 'Yoga Sūtras of Patañjali', locator: '1.2; 2.29', note: 'Defines yoga and lists its eight limbs.' }],
    related: ['moksha', 'atman'], sources: ['bryant-yoga-sutras', 'flood-hinduism'],
  },
];
