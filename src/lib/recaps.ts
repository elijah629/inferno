export interface ReadingRecapData {start:number;end:number;next:number;title:string;intro:string;cantos:{n:number;summary:string;key:string;line:number}[];themes:string[];questions:{q:string;a:string}[]}
export const readingRecaps: ReadingRecapData[] = [
  {
    "start": 1,
    "end": 6,
    "next": 7,
    "title": "From the dark wood to gluttony",
    "intro": "Dante is lost spiritually and begins a journey guided by Virgil. By the end of Canto VI, he has passed the entrance to Hell and its first three circles. He now stands at the descent toward the next circle, where Plutus waits.",
    "cantos": [
      {
        "n": 1,
        "summary": "Dante wakes in a dark wood, sees a sunlit hill, and is blocked by a leopard, lion, and she-wolf. Virgil offers to guide him along a different route through the afterlife.",
        "key": "Dark wood: moral confusion; hill: higher happiness; Virgil: human reason; beasts: commonly associated with fraud, violence, and incontinence.",
        "line": 31
      },
      {
        "n": 2,
        "summary": "Dante doubts that he deserves a journey like those of Aeneas and Saint Paul. Virgil explains that heavenly help reached him through Mary, Lucia, and Beatrice; Dante regains courage.",
        "key": "Beatrice’s love and divine assistance supplement human reason.",
        "line": 70
      },
      {
        "n": 3,
        "summary": "The gate announces the permanence of damnation. The uncommitted chase an empty banner while insects sting them and worms feed beneath them. Charon ferries the dead across Acheron; Dante collapses before the crossing is described.",
        "key": "The vestibule is outside the numbered circles. Authority, Wisdom, and Love at the gate suggest the Trinity.",
        "line": 34
      },
      {
        "n": 4,
        "summary": "Dante awakens in Limbo. Virtuous non-Christians and unbaptized souls live in longing without hope rather than physical torture. Virgil belongs here; Homer, Horace, Ovid, and Lucan welcome Dante among the poets.",
        "key": "Limbo is Circle I. Intellectual greatness alone cannot provide salvation in Dante’s theological framework; the Harrowing of Hell explains the departure of biblical righteous souls.",
        "line": 31
      },
      {
        "n": 5,
        "summary": "Minos judges incoming souls. In Circle II the lustful are swept by an unending storm. Francesca explains her relationship with Paolo and their reading about Lancelot; Dante faints from pity.",
        "key": "Contrapasso links the storm to uncontrolled desire. Francesca’s eloquence can obscure personal responsibility.",
        "line": 28
      },
      {
        "n": 6,
        "summary": "In Circle III, gluttons lie in foul mud and cold rain under Cerberus. Ciacco discusses Florence’s political divisions and names pride, envy, and greed as their causes. Virgil explains that punishment will be felt more fully after the Last Judgment.",
        "key": "Ciacco links individual sin to civic disorder. Dante and Virgil end the canto at the descent, facing Plutus.",
        "line": 46
      }
    ],
    "themes": [
      "Allegory: literal journey and spiritual meaning operate together.",
      "Contrapasso: punishment reflects the sin that shaped a soul's life.",
      "Reason and divine aid: Virgil guides, but Beatrice and heavenly grace make the journey possible.",
      "Pity and judgment: the suffering of the condemned can evoke sympathy without excusing their actions."
    ],
    "questions": [
      {
        "q": "Why can Dante not climb the hill directly?",
        "a": "The three beasts block the way; allegorically, sin obstructs his ascent toward moral happiness."
      },
      {
        "q": "How do the uncommitted differ from the souls in Limbo?",
        "a": "The uncommitted refused moral commitment and are in the vestibule; Limbo contains virtuous souls deprived of the vision of God."
      },
      {
        "q": "What makes Francesca's punishment an example of contrapasso?",
        "a": "In life desire carried her away from reason; in Hell the wind carries her without rest."
      },
      {
        "q": "What does Ciacco's prophecy add to the poem?",
        "a": "It links the moral failures of individuals with the factional conflict and corruption of Florence."
      }
    ]
  },
  {
    "start": 7,
    "end": 12,
    "next": 13,
    "title": "From misused wealth to the river of blood",
    "intro": "Dante crosses the circles of greed and wrath, enters the walled city of Dis with heavenly aid, and learns how lower Hell is organized. At the end of Canto XII, Nessus has escorted the travelers across the river of boiling blood, and they stand beyond its ford.",
    "cantos": [
      {
        "n": 7,
        "summary": "Virgil silences Plutus. Hoarders and spendthrifts roll heavy weights into each other, while Virgil explains Fortune as a divinely ordered distributor of worldly goods. In the Styx, wrathful souls fight above the mud and the sullen lie beneath it.",
        "key": "Circles IV and V; opposite abuses of wealth share a punishment. Fortune is not simply chance.",
        "line": 25
      },
      {
        "n": 8,
        "summary": "Phlegyas ferries the poets across the Styx. Dante encounters Filippo Argenti, a Florentine enemy. At the gates of Dis, rebellious spirits refuse entry even to Virgil.",
        "key": "Dis marks a transition to more deliberate forms of sin. Notice the change in Dante’s attitude toward a condemned soul.",
        "line": 64
      },
      {
        "n": 9,
        "summary": "The Furies threaten Dante and call for Medusa. Virgil protects his eyes, but a heavenly messenger opens the gate. Within Dis, Dante sees burning tombs containing heretics.",
        "key": "Divine assistance succeeds where human reason cannot. Circle VI punishes heresy.",
        "line": 61
      },
      {
        "n": 10,
        "summary": "Farinata rises proudly from his tomb and discusses Florentine politics; Cavalcante anxiously asks after his son Guido. Farinata predicts Dante’s exile and explains that the dead can see distant events but not the present clearly.",
        "key": "Political identity, pride, and the limitations of the damned souls’ knowledge.",
        "line": 31
      },
      {
        "n": 11,
        "summary": "The stench of lower Hell forces the poets to pause. Virgil distinguishes incontinence, violence, and fraud, explaining why the latter sins are more grave and why fraud abuses the special human capacity for reason.",
        "key": "The moral geography rests on intention and the nature of the harm; betrayal of special trust is worse than ordinary fraud.",
        "line": 22
      },
      {
        "n": 12,
        "summary": "The Minotaur guards the descent into Circle VII. Centaurs patrol a river of boiling blood where violent tyrants and killers are submerged according to their guilt. Nessus carries Dante across the shallows.",
        "key": "First ring of violence: violence against others; the depth of blood reflects the severity of the sin.",
        "line": 52
      }
    ],
    "themes": [
      "Incontinence versus deliberate malice: lower Hell reflects increasingly intentional wrongdoing.",
      "Virgil's limitations at Dis: human reason needs divine help.",
      "Florentine politics: Argenti, Farinata, and the prophecy of exile personalize moral conflict.",
      "Contrapasso: weights, mud, fire, and blood make inward disorders physically visible."
    ],
    "questions": [
      {
        "q": "Why are the hoarders and spendthrifts together?",
        "a": "Both misuse wealth, despite doing so in opposite ways."
      },
      {
        "q": "Who opens the gate of Dis, and why does this matter?",
        "a": "A heavenly messenger; the episode dramatizes the limitations of human reason alone."
      },
      {
        "q": "What distinguishes violence and fraud in Virgil’s explanation?",
        "a": "Violence uses force, while fraud abuses reason and deceives others; fraud is especially serious."
      },
      {
        "q": "How does the river of blood reflect the guilt of its inhabitants?",
        "a": "Those who shed more blood in life are submerged more deeply in boiling blood."
      }
    ]
  },
  {
    "start": 13,
    "end": 18,
    "next": 19,
    "title": "From the wood of violence to Malebolge",
    "intro": "Dante completes the circles of violence and descends into the region of fraud. At the end of Canto XVIII, he and Virgil have examined the first two ditches of Malebolge, those of the panderers and seducers and the flatterers.",
    "cantos": [
      {
        "n": 13,
        "summary": "In the second ring of Circle VII, suicides are transformed into thorny trees tormented by Harpies. Pier della Vigna tells his story when Dante breaks a branch. Violent squanderers are hunted through the wood.",
        "key": "Violence against self; the loss of bodily form and possessions expresses the nature of the sin.",
        "line": 28
      },
      {
        "n": 14,
        "summary": "The third ring is a desert of burning sand beneath falling fire. Capaneus continues to defy divine power. Virgil explains the Old Man of Crete and the rivers formed by his tears.",
        "key": "Violence against God, nature, and art (human productive work); Capaneus's continuing defiance and the allegory of human decline.",
        "line": 43
      },
      {
        "n": 15,
        "summary": "Dante recognizes his former mentor Brunetto Latini among the souls moving over the burning plain. Brunetto predicts hostility from Florence and Dante’s future fame.",
        "key": "Personal affection and respect coexist with the poem’s moral judgment; the prophecy anticipates exile.",
        "line": 19
      },
      {
        "n": 16,
        "summary": "Three notable Florentines ask about the condition of their city. Dante laments the rise of pride and excess. At a waterfall Virgil casts Dante’s rope into the abyss, and a strange figure rises.",
        "key": "The repeated political theme connects civic decline to moral disorder.",
        "line": 40
      },
      {
        "n": 17,
        "summary": "Geryon appears with an apparently trustworthy face and a dangerous body and tail. Dante observes the usurers, identified by their purses and family emblems. Geryon carries the travelers down to Circle VIII.",
        "key": "Geryon personifies fraud: outward honesty hides inward danger. Usury belongs to the third ring of violence.",
        "line": 1
      },
      {
        "n": 18,
        "summary": "Malebolge consists of ten concentric ditches. In the first, panderers and seducers are whipped by demons; in the second, flatterers are immersed in excrement.",
        "key": "Circle VIII punishes fraud against those who have no special bond of trust with the sinner. The punishments expose the degradation of manipulative conduct and speech.",
        "line": 19
      }
    ],
    "themes": [
      "Circle VII's three rings: violence against others, against oneself, and against God, nature, or art.",
      "The outward appearance of virtue can hide guilt, especially in Geryon and the persuasive speeches of condemned souls.",
      "Dante’s political and personal encounters complicate, but do not erase, the poem's moral judgments.",
      "The descent from violence to fraud moves from force to calculated deception."
    ],
    "questions": [
      {
        "q": "What is the contrapasso of the suicides?",
        "a": "Having rejected their bodies, they exist as trees, unable to speak normally except through wounds."
      },
      {
        "q": "What do the three rings of Circle VII punish?",
        "a": "Violence against others, oneself, and God, nature, or art."
      },
      {
        "q": "Why is Geryon an appropriate image of fraud?",
        "a": "His seemingly honest face conceals a dangerous body and tail."
      },
      {
        "q": "What are the first two ditches of Malebolge?",
        "a": "Panderers and seducers in the first; flatterers in the second."
      }
    ]
  }
];
export function getReadingRecap(canto:number){return readingRecaps.find(r=>r.next===canto);}
