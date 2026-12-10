// The MSc write-ups that sit behind the three flagship case studies.
//
// Each entry is a SHORT summary of a piece of coursework from the MSc in
// Human-Centred Interactive Technologies, written for a hiring manager
// rather than a marker. The full submissions are deliberately not published
// (the modules reuse their questions), and none of the PDFs are hosted.
//
// Facts here were checked against the submitted documents. Things to keep
// true if you edit:
// - The wayfinding study is a PROPOSAL. No data was collected, so it must
//   never claim results.
// - The Super Mario World study was a group project (team of six). Describe
//   what the group did with "we", and do not name the other members without
//   asking them.
// - The renewable electricity report quotes a 1.46 tonne fall in emissions
//   that does not match its own 7.15 to 5.86 window means, so the page uses
//   the window means only.
// - No em dashes or en dashes anywhere. British English throughout.

export type ResearchPoint = {
  title: string;
  text: string;
  /** Small label shown beside the title, such as a severity rating. */
  badge?: string;
};

export type ResearchSection = {
  id: string;
  /** Short label for the section navigation. */
  label: string;
  /** Small kicker inside the section box. */
  tag: string;
  heading: string;
  paragraphs: string[];
  points?: ResearchPoint[];
  /** Paragraphs shown after the points. */
  after?: string[];
  /** Italic closing line. */
  closing?: string;
};

export type ResearchStat = {
  value: string;
  label: string;
  text: string;
};

export type ResearchStudy = {
  slug: string;
  /** Page title. The root layout appends "- Dev Vyas". Keep it short. */
  title: string;
  /** Heading shown on the page and the homepage card. */
  heading: string;
  /** Under about 155 characters. Also the share description. */
  description: string;
  /** Small label above the card title, such as "Study proposal". */
  kind: string;
  module: string;
  year: string;
  role: string;
  team: string;
  /** True for group work, so structured data lists Dev as a contributor. */
  shared?: boolean;
  skills: string;
  /** Bold line under the heading: the outcome first. */
  outcome: string;
  intro: string;
  /** One or two sentences on the homepage card. */
  summary: string;
  /** Three figures, used on the card and in the results panel. */
  stats: ResearchStat[];
  tags: string[];
  keywords: string[];
  sections: ResearchSection[];
  /** "What this shows about how I work". */
  takeaways: { title: string; text: string }[];
};

export const research: ResearchStudy[] = [
  {
    slug: "wayfinding-micro-animations-dashboards",
    title: "Micro-Animations in Enterprise Dashboards",
    heading: "Three Seconds to Find the Right Action",
    description:
      "A planned MSc study into whether subtle motion cues help people find the right action in cluttered dashboards, with its method, budget and risks.",
    kind: "Study proposal",
    module: "Professional and Academic Development",
    year: "2026",
    role: "Researcher, working alone",
    team: "Individual coursework",
    skills: "Study design, UX research, Motion cues, Risk planning",
    outcome:
      "A fully planned study into whether a gentle pulse on the right button helps busy people find it faster and make fewer mistakes, from research question to budget and risk register.",
    intro:
      "Imagine you have three seconds to find the right button on a screen full of numbers. That moment is what this proposal is about. It is a plan, not a finished study, so it reports no results.",
    summary:
      "A planned study into whether subtle motion cues help people find the right action in cluttered dashboards, with the method, budget and risks worked through.",
    stats: [
      { value: "30", label: "Participants planned", text: "Fifteen newcomers and fifteen experienced users, each trying both versions." },
      { value: "10", label: "Months, five phases", text: "With ethical approval on the critical path, so no data is collected before it." },
      { value: "£714", label: "Costed budget", text: "Fixed and variable costs listed line by line, mostly participant payments." },
    ],
    tags: ["UX Research", "Study design", "Motion design"],
    keywords: [
      "micro-animations",
      "wayfinding",
      "enterprise dashboards",
      "cognitive load",
      "research proposal",
      "UX research",
    ],
    sections: [
      {
        id: "question",
        label: "The question",
        tag: "Three seconds",
        heading: "What I wanted to find out",
        paragraphs: [
          "Enterprise software in healthcare and logistics has grown more capable and more crowded. When a screen is packed with readings, alerts and menus, finding the one action that matters can take longer than it should, and in high-stakes work a slow or missed action has real costs.",
          "My idea was to test a small, quiet fix: a wayfinding micro-animation, such as a gentle pulse on the key button, that nudges the eye to the right place without shouting. The research on motion is mixed. Moving things grab attention well, but they can also distract, so how a cue is designed matters as much as whether it exists.",
        ],
        points: [
          {
            title: "Question 1",
            text: "Does a wayfinding micro-animation change how fast people finish a task, and how many errors they make, on dashboards with high and low information density?",
          },
          {
            title: "Question 2",
            text: "Do newcomers benefit more than experienced users? My prediction was yes, because people with less experience have less to lean on.",
          },
        ],
        closing:
          "As far as I could find, nobody had tested motion cues and information density together across different levels of experience. That gap is what the study is built around.",
      },
      {
        id: "design",
        label: "Study design",
        tag: "Built to be fair",
        heading: "How I would test it",
        paragraphs: [
          "I chose a within-subjects design, so every participant tries both the static and the animated version of the dashboard. That cuts the noise from individual differences and needs fewer people. The order is counterbalanced with a Latin square, so nobody's results are skewed by always seeing the same version first.",
        ],
        points: [
          {
            title: "Who takes part",
            text: "Thirty participants, fifteen newcomers and fifteen experienced users. That is enough to detect a medium-sized effect in a repeated-measures ANOVA and is in line with sample sizes common at CHI.",
          },
          {
            title: "What gets measured",
            text: "Time to complete each task in milliseconds, error rate, and mental workload using NASA-TLX. I chose it over SUS because SUS measures usability, not workload.",
          },
          {
            title: "Requirements first",
            text: "Before any prototyping, requirements are written in the EARS format. For example, the dashboard shows a cue within 200 milliseconds when someone reaches a high-priority area, and logs completion time for every interaction.",
          },
          {
            title: "How it is analysed",
            text: "A repeated-measures ANOVA with animation and density as within-subject factors and expertise as the between-subject factor, with non-parametric fall-backs chosen in advance in case the assumptions fail.",
          },
        ],
      },
      {
        id: "plan",
        label: "Plan and ethics",
        tag: "Making it realistic",
        heading: "A plan that could actually run",
        paragraphs: [
          "A research idea is only as good as the plan behind it, so I treated the proposal like a small project and planned for the ways it could go wrong.",
        ],
        points: [
          {
            title: "Ten months, five phases",
            text: "Foundation, ethical approval, data collection, analysis, and sharing the findings. Ethical approval sits on the critical path, so no data is collected until it is confirmed.",
          },
          {
            title: "A costed budget of £714",
            text: "£450 pays thirty participants for a one-hour session each. The rest covers a prototyping licence, encrypted storage and an open-access publication fee. The analysis software is free.",
          },
          {
            title: "A scored risk register",
            text: "Five risks, each scored for likelihood and impact, with a mitigation and a fall-back plan. The two I rated highest were recruiting enough experienced users and a delay in ethical approval.",
          },
          {
            title: "Privacy by design",
            text: "Only the data the study needs is collected. It is anonymised with participant codes, stored encrypted and deleted within twelve months, in line with UK GDPR.",
          },
        ],
      },
      {
        id: "next",
        label: "What comes next",
        tag: "A proposal, honestly",
        heading: "What this is, and what comes next",
        paragraphs: [
          "This is a proposal, so there are no results to report and I do not claim any. What it shows is the thinking: a sharp question, a fair design, honest limits and a plan with its failure points already mapped.",
          "I also wrote a three-minute video script that explains the idea to a non-specialist audience, built around an intensive care nurse who has three seconds to find an alert among dozens of readings. Writing for people outside the field meant choosing the one story that carries the idea.",
        ],
        closing:
          "The next steps would be to build the dashboard prototype, apply for ethical approval and run a small pilot before recruiting anyone.",
      },
    ],
    takeaways: [
      { title: "I plan for what could go wrong", text: "Risks, costs and approvals are worked out before the first participant is recruited." },
      { title: "I match the method to the question", text: "Each choice, from the design to the workload measure, comes with the reason for it." },
      { title: "I can explain research to anyone", text: "The same idea is written up for specialists and retold as a short story for everyone else." },
    ],
  },

  {
    slug: "super-mario-world-playtesting",
    title: "Super Mario World Playtesting Study",
    heading: "Playtesting Super Mario World with First-Time Players",
    description:
      "A games UX study: 12 first-time players, think-aloud sessions and five usability problems in Super Mario World, each with a practical fix.",
    kind: "Group playtesting study",
    module: "Player Experiences in Digital Games",
    year: "2026",
    role: "UX Researcher",
    team: "Group project, team of six",
    shared: true,
    skills: "Playtesting, Think-aloud, Thematic analysis, Games UX",
    outcome:
      "Twelve first-time players, seven themes and five fixable problems that explain why a 1991 classic can still leave a modern player guessing.",
    intro:
      "Super Mario World launched in 1991, long before onboarding screens and tutorial pop-ups. Our group wanted to know what happens when someone who has never played it picks it up today. This was a team project, so I describe what we did together.",
    summary:
      "What happens when twelve people who have never played Super Mario World pick it up? A group study of the first-time experience, with five problems and a fix for each.",
    stats: [
      { value: "12", label: "First-time players", text: "Aged 19 to 27, from barely any gaming experience to hardcore players." },
      { value: "5", label: "Usability problems", text: "Four rated important and one minor, each paired with a suggested fix." },
      { value: "2", label: "Things players loved", text: "The satisfying core movement, and the retro look with its gentle difficulty curve." },
    ],
    tags: ["Games UX", "Playtesting", "Usability"],
    keywords: [
      "playtesting",
      "games user research",
      "first-time user experience",
      "think-aloud",
      "usability",
      "Super Mario World",
    ],
    sections: [
      {
        id: "question",
        label: "The question",
        tag: "No tutorial, no hints",
        heading: "What we wanted to find out",
        paragraphs: [
          "We looked at the first-time user experience. Does a game from before modern tutorials still teach itself to a modern player? Super Mario World is famously easy to learn and hard to master, so it made a good test of whether that holds up for people with very different gaming backgrounds.",
        ],
      },
      {
        id: "method",
        label: "How we ran it",
        tag: "Twelve players, one by one",
        heading: "How we ran the sessions",
        paragraphs: [
          "Twelve people played the game on a PC emulator, one at a time, in a quiet room with one researcher present. Each session took around 20 to 25 minutes. None of them had played Super Mario World before, which kept their first impressions genuine. We recruited through posters, and everyone received an information sheet and gave informed consent, with anonymity and the right to withdraw.",
        ],
        points: [
          {
            title: "Play and think aloud",
            text: "About fifteen minutes of play while talking through what they were doing and why, with minimal prompting unless someone was clearly stuck.",
          },
          {
            title: "A short interview",
            text: "Five open questions afterwards on clarity, what felt intuitive, where they got confused, what they would change and how it compared with modern games.",
          },
          {
            title: "Thematic analysis",
            text: "We grouped what we saw and heard into themes, then read them through ideas such as cognitive load, affordances and signifiers, and Nielsen's usability principles.",
          },
        ],
      },
      {
        id: "findings",
        label: "What we found",
        tag: "Two to keep, five to fix",
        heading: "What we found",
        paragraphs: [
          "Players loved the core. Seven praised the way jumping and movement felt, and seven praised the pixel art, the music and the forgiving difficulty curve. The trouble was everything the game never explains. Here is what got in the way, how many of the twelve ran into it, and what we suggested.",
        ],
        points: [
          {
            title: "No clear start: 6 of 12 players",
            badge: "Important",
            text: "Several players guessed their way through the opening with no explanation of the goal or the controls. We suggested a short, safe tutorial level that shows the objective and the core loop before the action begins.",
          },
          {
            title: "Awkward keyboard controls: 7 of 12 players",
            badge: "Important",
            text: "Players struggled with unfamiliar key bindings and the two kinds of jump. This came mostly from the emulator's key mapping rather than the original console design. We suggested one context-sensitive jump and persistent, semi-transparent on-screen key prompts.",
          },
          {
            title: "The dinosaur companion is never explained: 6 of 12 players",
            badge: "Important",
            text: "Players loved finding Yoshi but did not know how to make him eat or attack until a researcher told them. We suggested contextual prompts the first time someone rides him near something interactive.",
          },
          {
            title: "Ambiguous level layouts: 5 of 12 players",
            badge: "Important",
            text: "It was hard to tell platforms from background scenery, and the routes on the overworld map were unclear. We suggested sharper contrast between foreground and background and clear route signposts.",
          },
          {
            title: "Easy-to-miss checkpoints: 7 of 12 players",
            badge: "Minor",
            text: "Dying meant repeating long stretches, and many players did not notice the mid-level checkpoints. We suggested more frequent checkpoints that are impossible to miss.",
          },
        ],
      },
      {
        id: "reflection",
        label: "Looking back",
        tag: "Honest about the limits",
        heading: "What I would change",
        paragraphs: [
          "A quiet, controlled setting made our observations more reliable, think-aloud showed us why players did what they did, and recruiting people with a mix of experience let us test whether the game works for everyone. We also saw the limits of our own design.",
        ],
        points: [
          {
            title: "Think-aloud is hard in a fast game",
            text: "Talking while dodging enemies probably added mental load and disrupted natural play. A retrospective think-aloud, talking through a recording afterwards, would suit a platformer better.",
          },
          {
            title: "Stepping in changes what you see",
            text: "When we helped stuck players, we could no longer see whether the game's own cues would have guided them. That is the Hawthorne effect at work.",
          },
          {
            title: "Twelve similar people is a small window",
            text: "A narrow age range and similar educational backgrounds mean the findings cannot speak for a game aimed at a much wider audience, children included.",
          },
        ],
      },
    ],
    takeaways: [
      { title: "I turn observations into fixes", text: "Every problem we found came with a specific, usable suggestion rather than a general complaint." },
      { title: "I count, not just quote", text: "Quotes bring the findings to life, and the tally of how many players hit each problem shows how big it is." },
      { title: "I critique my own method", text: "The write-up names where our study design could mislead, and what would fix it." },
    ],
  },

  {
    slug: "self-checkout-human-error-ai-risk",
    title: "Self-Checkout Human Error and AI Risk Analysis",
    heading: "Human Error at the Self-Checkout, and Where AI Risk Reports Fall Short",
    description:
      "A human factors study of supermarket self-checkout errors with a HEART estimate, plus a critique of where AI-written risk reports need human judgement.",
    kind: "Human factors analysis",
    module: "Human Factors: Technology in Context",
    year: "2026",
    role: "Analyst, working alone",
    team: "Individual coursework",
    skills: "Human factors, Task analysis, Risk assessment, Critical review of AI",
    outcome:
      "Estimated about a 7.6% chance of error on each item scanned at a supermarket self-checkout, then tested where an AI-written risk report helps and where it needs an expert's judgement.",
    intro:
      "I picked a machine I use every week, the supermarket self-checkout, to look at how human error really happens. Then I put a generative AI tool through a risk assessment and judged its work the way a professional would.",
    summary:
      "How often do people slip at a self-checkout, and can an AI write a trustworthy risk report? A human factors analysis with a 7.6% error estimate and a critique of Gemini.",
    stats: [
      { value: "7.6%", label: "Modelled chance of error per item", text: "A modelled estimate, not an observed error rate: roughly one slip in every thirteen items scanned, calculated with the HEART technique." },
      { value: "3", label: "Error types mapped", text: "Mis-ordered, repeated and skipped scans, each traced to what the shopper and the machine do next." },
      { value: "10", label: "AI-drafted risks reviewed", text: "Across safety, security and ethics, each judged for what the AI got right and what it missed." },
    ],
    tags: ["Human factors", "HEART", "AI critique"],
    keywords: [
      "human factors",
      "human error",
      "HEART",
      "hierarchical task analysis",
      "risk assessment",
      "generative AI",
    ],
    sections: [
      {
        id: "system",
        label: "The system",
        tag: "Everyday technology",
        heading: "Why a self-checkout?",
        paragraphs: [
          "It looks simple, but a self-checkout asks an untrained public to scan, weigh, pay and sometimes verify their age, under bright lights, loud announcements and a queue behind them. That makes it a good place to study how people really go wrong.",
          "The assessment had two halves. The first was predicting human error at the checkout. The second was testing a generative AI tool on a risk assessment for a fictional taxi and e-bike start-up in York, and judging what it produced.",
        ],
      },
      {
        id: "error",
        label: "Predicting error",
        tag: "HEHAZOP and HEART",
        heading: "Predicting where people go wrong",
        paragraphs: [
          "I broke the task of scanning and bagging one packaged item into steps with a hierarchical task analysis, then applied guidewords to each step to see how it could fail. Three errors came out.",
        ],
        points: [
          {
            title: "Mis-ordered",
            text: "Bagging an item before the scanner has confirmed it. The machine locks with an alert about an unexpected item in the bagging area, and the shopper waits for staff.",
          },
          {
            title: "Repeated",
            text: "Swiping a barcode twice while hunting for it, so the item is charged twice and a member of staff has to void one.",
          },
          {
            title: "Not done",
            text: "Skipping the scan altogether while distracted, which triggers a security mismatch and, with very light items, could lead to accidental theft.",
          },
        ],
        after: [
          "To put a number on it, I used HEART, a technique for estimating the probability of human error. A routine, practised task starts from a 2% baseline. Two conditions push it up: time pressure from the queue, and feedback that is easy to miss, because the confirmation beep is lost among everyone else's beeps. Weighted for how much each really applied, that comes to about 7.6% per item, or roughly one slip in every thirteen items.",
        ],
        closing:
          "I treat that figure as a floor rather than a forecast. I used only two conditions, the weightings are a judgement call, and HEART was built around trained operators rather than the general public.",
      },
      {
        id: "ai",
        label: "Testing the AI",
        tag: "Generative AI, judged",
        heading: "Putting an AI risk report to the test",
        paragraphs: [
          "The scenario was YURide, an imaginary start-up offering taxis and e-bikes in York through one app. I used Google Gemini to draft the risks, ten in all across ethics, safety and security, and then reviewed its work.",
        ],
        points: [
          {
            title: "What it did well",
            text: "It used proper human factors ideas such as cognitive overload rather than blaming drivers, tied its risks to York's cobbled streets and medieval alleyways, kept safety and security risks apart, and pointed to the right UK law.",
          },
          {
            title: "Where it fell short",
            text: "It never defined what a high or medium likelihood meant, so nobody could repeat or challenge its rankings. It treated each risk on its own and missed the knock-on effects, such as a tired driver crashing in a GPS dead zone. It framed harm to drivers as a business problem rather than an ethical one, skipped the standard confidentiality, integrity and availability check, and invented a feature the brief never mentioned.",
          },
          {
            title: "How I improved it",
            text: "For three priority risks I took the AI's suggested fix, explained why it was only half an answer and added what was missing: deleting journey location data once a trip ends, a guaranteed minimum hourly rate so drivers are not pushed into dangerously long shifts, and a driver advisory board so drivers have a say in the algorithm that manages them. I also wrote the plain-English notice that tells passengers about the location privacy change.",
          },
        ],
      },
      {
        id: "verdict",
        label: "My verdict",
        tag: "Where AI fits",
        heading: "My verdict on AI in risk work",
        paragraphs: [
          "AI is a quick way to get the structure of a first draft. On its own it is not a risk assessment tool. The judgement about what is missing, what is unproven and what could not be defended in front of a regulator still needs a person.",
        ],
        closing:
          "It is the same line I take with AI in design work: let it take the repetition, and keep the judgement calls.",
      },
    ],
    takeaways: [
      { title: "I can quantify human error", text: "A task analysis, a named technique and a number, with the weak points of the number stated." },
      { title: "I review AI output critically", text: "I check it against professional frameworks instead of accepting a confident-sounding draft." },
      { title: "I fix root causes, not symptoms", text: "My changes tackled the pay structure and governance behind the problems, not only the interface." },
    ],
  },

  {
    slug: "family-location-sharing-qualitative-study",
    title: "Family Location Sharing: Qualitative Study Design",
    heading: "Care or Control? Designing a Study of Family Location Sharing",
    description:
      "How would you study privacy between young adults and parents who share locations? An interview plan using reflexive thematic analysis, plus a paper review.",
    kind: "Qualitative study design",
    module: "Qualitative Approaches to Investigating UX",
    year: "2026",
    role: "Researcher, working alone",
    team: "Individual coursework",
    skills: "Qualitative research, Interview design, Reflexive thematic analysis, Research ethics",
    outcome:
      "A planned interview study on how young adults negotiate privacy with parents who can always see where they are, plus a critical review of a published CHI 2025 study.",
    intro:
      "Many families now share live locations through apps such as Life360 or Find My. For a parent that can feel like reassurance. For a young adult living away from home it can feel like being watched. This is the study I designed to understand that, and it is a design, not a completed study.",
    summary:
      "How do young adults handle parents who can always see where they are? An interview study designed from scratch, with its ethics and my own position examined.",
    stats: [
      { value: "10-12", label: "Young adults to interview", text: "Aged 18 to 25 and living away from home, recruited outside computer science." },
      { value: "5", label: "Analysis steps", text: "Reflexive thematic analysis, from first reading to a finished account of the themes." },
      { value: "4", label: "Quality principles", text: "Used to review a published CHI 2025 study on cybersecurity conversations." },
    ],
    tags: ["Qualitative UX", "Interviews", "Research ethics"],
    keywords: [
      "qualitative research",
      "reflexive thematic analysis",
      "semi-structured interviews",
      "location sharing",
      "privacy",
      "research ethics",
    ],
    sections: [
      {
        id: "question",
        label: "The question",
        tag: "Care or control?",
        heading: "What I wanted to understand",
        paragraphs: [
          "My main question was how emerging adults aged 18 to 25 negotiate autonomy and privacy when they share their location with family all the time. This is an exploratory, qualitative question, so I did not look for numbers. I took a social constructionist view: a pin on a map has no fixed meaning, and what it means is built between the people involved.",
        ],
        points: [
          {
            title: "Sub-question 1",
            text: "Do they see being constantly visible as care, as obligation or as control?",
          },
          {
            title: "Sub-question 2",
            text: "What do they do about it? Technical tricks, conversations with family, or quiet workarounds?",
          },
        ],
      },
      {
        id: "method",
        label: "How I would run it",
        tag: "Interviews and vignettes",
        heading: "How I would run the study",
        paragraphs: [
          "I planned ten to twelve semi-structured interviews, enough depth for a detailed analysis without losing the individual voices.",
        ],
        points: [
          {
            title: "Who",
            text: "People aged 18 to 25 living away from the family home who have shared their location with a parent for at least six months. Recruited through research pools and student societies outside computer science rather than through friends, and excluding anyone in an unsafe family situation.",
          },
          {
            title: "How",
            text: "Forty-five to sixty minutes on Zoom, moving from how the app started, to everyday habits, to the moments when someone wanted to go dark.",
          },
          {
            title: "Vignettes",
            text: "Instead of looking at people's real apps, participants react to generic screenshots, such as a low battery alert or a geofence notification, and say how a parent might read them.",
          },
          {
            title: "Analysis",
            text: "Reflexive thematic analysis, coding for underlying meaning as well as what people say. A theme such as strategic ambiguity would speak straight to how people manage boundaries.",
          },
          {
            title: "What it could lead to",
            text: "Design ideas such as graduated visibility, where a parent sees an approximate area instead of a precise point, and mutual consent prompts.",
          },
        ],
      },
      {
        id: "ethics",
        label: "Ethics",
        tag: "Looking after people",
        heading: "Keeping people, and the researcher, safe",
        paragraphs: [
          "Location apps show more than the participant. They can show family members who never agreed to take part. To avoid collecting their data by accident, I designed a static elicitation protocol: participants do not open the live app during the call, we work from vignettes, and any screenshot from the past must be redacted offline before it is shared. Researcher wellbeing is a separate risk, handled through supervision and a reflexive journal rather than data controls.",
          "I also wrote about my own position. As a computer science student of a similar age I would find it easy to build rapport, and just as easy to slip into a fixing mindset, hearing a story about control and thinking someone should simply change a setting. A reflexive journal is how I would catch that and hold on to the social story underneath.",
        ],
      },
      {
        id: "review",
        label: "Paper review",
        tag: "Critical reading",
        heading: "A critical review of a CHI 2025 paper",
        paragraphs: [
          "The second half of the assessment was a critical review of Jenkins and colleagues (CHI 2025), who trialled anonymous discussion platforms to get people talking about cybersecurity at work. I judged it against Yardley's four principles for quality in qualitative research.",
        ],
        points: [
          {
            title: "What worked",
            text: "A real-world deployment rather than a lab study gave the findings strong ecological validity.",
          },
          {
            title: "Paid seed posts",
            text: "I argued that paying people to start conversations means the researchers helped create the data they were studying, and the paper could not separate organic posts from seeded ones.",
          },
          {
            title: "Two weeks is not culture",
            text: "Security culture builds over years, so I argued a fortnight mostly captures short-term engagement and novelty.",
          },
          {
            title: "Anonymity versus duty of care",
            text: "People could admit to security problems anonymously with no way to follow up, so I suggested a break-glass route for serious threats.",
          },
        ],
      },
    ],
    takeaways: [
      { title: "I design for people, not only data", text: "The plan protects participants, the people in their apps and the researcher." },
      { title: "I know where my own lens bends", text: "I wrote down how my background could steer the analysis, and how I would check it." },
      { title: "I read research with a critical eye", text: "I can say what a published study proves, what it only suggests and what it cannot." },
    ],
  },

  {
    slug: "renewable-electricity-co2-analysis",
    title: "Renewable Electricity and CO2 Data Analysis",
    heading: "Renewable Electricity and CO2 Emissions: A Data Analysis",
    description:
      "An MSc data analysis in Python comparing renewable electricity in 101 countries and tracking falling CO2 emissions across Europe and Central Asia.",
    kind: "Data analysis report",
    module: "Research Methods in Computer Science",
    year: "2026",
    role: "Analyst, working alone",
    team: "Individual coursework",
    skills: "Python, Jupyter Notebook, Statistical testing, Data cleaning",
    outcome:
      "Two questions answered with the right statistical test each, after avoiding a trap that makes many country-level analyses look more certain than they really are.",
    intro:
      "Using the World Bank's World Development Indicators for 2010 to 2022, I asked two questions. Do low-income countries get more of their electricity from renewables than high-income ones? And have carbon dioxide emissions per person fallen across Europe and Central Asia?",
    summary:
      "Do low-income countries lean more on renewable electricity, and are emissions falling across Europe and Central Asia? Two questions, one data trap and the right test for each.",
    stats: [
      { value: "101", label: "Countries compared", text: "Seventy-six high-income and twenty-five low-income countries, one data point each." },
      { value: "48", label: "Countries tracked", text: "A balanced set with complete data for all thirteen years from 2010 to 2022." },
      { value: "2", label: "Statistical tests", text: "A Mann-Whitney U test for the comparison and Spearman's correlation for the trend, each chosen for the shape of the data." },
    ],
    tags: ["Python", "Jupyter Notebook", "Statistics"],
    keywords: [
      "data analysis",
      "Python",
      "Jupyter Notebook",
      "Mann-Whitney U test",
      "pseudo-replication",
      "renewable electricity",
    ],
    sections: [
      {
        id: "trap",
        label: "The data trap",
        tag: "Where analyses go wrong",
        heading: "The trap in country data",
        paragraphs: [
          "Each country appears once for every year. If every country-year is treated as a separate observation, the sample looks far bigger than it really is. That is called pseudo-replication, and it makes results look more certain than they are. Most of the work in this analysis went into avoiding it.",
        ],
        points: [
          {
            title: "One country, one data point",
            text: "For the renewable electricity comparison I averaged each country across the years, so every country counted once. I kept only countries with data for at least 8 of the 13 years.",
          },
          {
            title: "Checking the gaps",
            text: "Missing data was not random. It was more common in earlier years and in smaller low-income economies, which is why the 8-year threshold mattered: without it that group would have been over-represented.",
          },
          {
            title: "Sanity checks",
            text: "I checked for impossible percentages and for outliers using the interquartile range. None turned up in the country averages.",
          },
          {
            title: "A fair sample for emissions",
            text: "For the emissions trend I kept a balanced set of 48 of the 56 countries, the ones with data in all thirteen years. I kept the 22 unusual country-year values rather than deleting real variation.",
          },
        ],
      },
      {
        id: "findings",
        label: "What it found",
        tag: "Findings in plain English",
        heading: "What the numbers said",
        paragraphs: [
          "Low-income countries drew a larger average share of their electricity from renewables: about 45%, against about 26% for high-income countries. The spread was wide in both groups and the data were not normally distributed, so I used a Mann-Whitney U test rather than a t-test. The difference was statistically significant, with a small to moderate effect, so income is only one part of the story.",
          "Across Europe and Central Asia, average emissions fell from about 7.2 to 5.9 tonnes of CO2 per person between the early 2010s and the early 2020s. To avoid the same repeated-measures trap, I analysed the regional average for each year and used Spearman's rank correlation, which showed a strong, steady downward trend.",
        ],
        closing:
          "Observational data shows patterns, not causes. I report associations and trends, and nothing stronger.",
      },
      {
        id: "repeat",
        label: "Reproducible",
        tag: "Show your working",
        heading: "Every figure can be rerun",
        paragraphs: [
          "Every table, chart and test in the report was generated directly from an accompanying Jupyter notebook, so the whole analysis can be rerun from the raw data. Autocorrelation in the yearly averages remains a limitation, and I say so rather than hiding it.",
        ],
      },
    ],
    takeaways: [
      { title: "I protect the sample from itself", text: "I spot where data points are not truly independent, and fix it before running a test." },
      { title: "I choose tests for a reason", text: "The method follows from the shape of the data, not from habit." },
      { title: "I keep claims honest", text: "I say what the data shows and stop before it says something it cannot." },
    ],
  },
];

export function getResearch(slug: string): ResearchStudy | undefined {
  return research.find((r) => r.slug === slug);
}
