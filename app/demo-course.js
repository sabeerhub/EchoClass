// Demo course: prewritten so the full course flow works with no API key.
// Teacher is the warm teacher: story hook, mind picture, Nigerian example,
// pause-and-think, exam trick, recap challenge. Student asks student questions.
// No textbook reading. Short spoken lines, real energy.
// A handout becomes Lesson 1, Lesson 2, Lesson 3. Pass one, unlock the next.
const q = (question, options, answer, weak, explain, reteach) => ({ q: question, options, answer, weak, explain, reteach });

export const DEMO_COURSE = {
  id: "demo-photosynthesis-course",
  title: "Photosynthesis: How Plants Make Food",
  course: "Biology",
  level: "Exam",
  demo: true,
  lessons: [
    {
      id: "demo-lesson-1",
      topic: "What Photosynthesis Is",
      course: "Biology",
      level: "Exam",
      demo: true,
      chapters: [
        { line: 0, title: "The leaf kitchen" },
        { line: 3, title: "Three things go in" },
        { line: 6, title: "Exam trick" },
      ],
      transcript: [
        { who: "Teacher", text: "For example, a mango tree never goes to the market. Yet it feeds itself every day. How does it eat?" },
        { who: "Student", text: "Does it eat the soil under it?" },
        { who: "Teacher", text: "Picture the leaf as a small kitchen. That is the secret. Photosynthesis is the cooking: green plants make food inside the leaf." },
        { who: "Teacher", text: "Three things enter the kitchen. Sunlight is the fire. Water comes up from the roots. Carbon dioxide slips in from the air." },
        { who: "Student", text: "Pause. Think first: who catches the sunlight, the roots or the green colour?" },
        { who: "Teacher", text: "The green colour! Chlorophyll catches the sunlight, like the cook standing over the fire. No chlorophyll, no cooking." },
        { who: "Teacher", text: "Common mistake: plants eat soil. Wrong. Soil gives water and minerals only. Exam line: photosynthesis is how green plants make food in the leaf from sunlight, water, and carbon dioxide." },
        { who: "Teacher", text: "Recap challenge: say the kitchen line in your own words, then take the quiz. You have got this!" },
      ],
      keyPoints: [
        "Photosynthesis: green plants make food from sunlight, water, and carbon dioxide.",
        "Needs: sunlight, water, carbon dioxide.",
        "Chlorophyll catches the sunlight in the leaf.",
        "Exam line: photosynthesis is how green plants make food in the leaf from sunlight, water, and carbon dioxide.",
      ],
      quiz: [
        q("What is photosynthesis?", ["Plants eating soil", "Green plants making food from sunlight, water, and carbon dioxide", "Plants sleeping at night"], 1, "Definition of photosynthesis", "It is food-making in the leaf: sunlight, water, and carbon dioxide become plant food and oxygen.", "Say it like this: the leaf is a kitchen. Sunlight, water, and carbon dioxide go in. Plant food comes out."),
        q("Which three things does the plant need?", ["Sunlight, water, carbon dioxide", "Soil, sand, stones", "Rain, wind, thunder"], 0, "What the plant needs", "Sunlight for energy, water from roots, carbon dioxide from air through the leaf.", "Three needs only: sunlight, water, carbon dioxide. Fire, ingredient, ingredient."),
        q("What does chlorophyll do?", ["It makes the roots long", "It catches sunlight in the leaf", "It drinks water"], 1, "Chlorophyll catches light", "Chlorophyll is the green colour in the leaf. Its job is catching sunlight.", "Green leaf, green chlorophyll. Chlorophyll is the cook that catches the fire, the sunlight."),
        q("Where is plant food made?", ["In the soil", "In the roots", "In the leaf"], 2, "Food is made in the leaf", "The leaf is the kitchen. Soil only gives water and minerals.", "Kitchen picture: food is cooked in the leaf, not in the soil."),
        q("Where does carbon dioxide enter the plant?", ["Through tiny holes in the leaf", "Through the roots", "Through the flower only"], 0, "Carbon dioxide enters the leaf", "Carbon dioxide comes from the air, through tiny holes in the leaf.", "Air goes to the leaf. Water comes through roots. Do not mix them."),
      ],
    },
    {
      id: "demo-lesson-2",
      topic: "What the Plant Makes",
      course: "Biology",
      level: "Exam",
      demo: true,
      chapters: [
        { line: 0, title: "What the kitchen makes" },
        { line: 3, title: "Oxygen for us" },
        { line: 6, title: "Exam trick" },
      ],
      transcript: [
        { who: "Teacher", text: "For example, your hostel kitchen cooks rice. The smell escapes to the corridor. The leaf kitchen also makes two things. Guess them?" },
        { who: "Student", text: "One is food for the plant. Is the other one oxygen?" },
        { who: "Teacher", text: "Imagine the pot. Inside it: glucose, the plant food, a kind of sugar. Extra glucose is saved as starch, like leftover rice kept for later." },
        { who: "Teacher", text: "And the escaping smell? That is oxygen, released into the air. Every breath you take, a leaf somewhere helped you." },
        { who: "Student", text: "Pause. Think first: is oxygen the plant food, or is glucose?" },
        { who: "Teacher", text: "Glucose is the food. Oxygen just leaves. The plant is generous like that, it cooks for itself and shares the air with us!" },
        { who: "Teacher", text: "Common mistake: swapping the gases. Wrong. Exam line: photosynthesis makes glucose for the plant and releases oxygen into the air." },
        { who: "Teacher", text: "Recap challenge: needs in, products out. Say both products out loud, then quiz time!" },
      ],
      keyPoints: [
        "Makes glucose: plant food, a sugar used for growth.",
        "Extra glucose can be stored as starch.",
        "Makes oxygen: released into the air.",
        "Exam line: photosynthesis makes glucose for the plant and releases oxygen into the air.",
      ],
      quiz: [
        q("What is glucose?", ["Plant food, a kind of sugar", "A gas in the air", "Water from the soil"], 0, "Glucose is plant food", "Glucose is the food the leaf makes. The plant uses it to grow.", "Kitchen out: glucose is the cooked food for the plant."),
        q("What happens to the oxygen?", ["The plant eats it", "It is released into the air", "It goes into the soil"], 1, "Oxygen is released", "Oxygen leaves the leaf and goes into the air we breathe.", "Oxygen out, into the air. Thank you, leaf."),
        q("Which one is a product, not a need?", ["Sunlight", "Water", "Oxygen"], 2, "Products versus needs", "Sunlight and water go in. Oxygen comes out.", "In: sunlight, water, carbon dioxide. Out: glucose, oxygen."),
        q("Extra glucose can be stored as what?", ["Starch", "Sand", "Chlorophyll"], 0, "Glucose stored as starch", "Plants store extra food as starch, for example in seeds and roots.", "Extra food is saved as starch for later."),
        q("Which line is correct?", ["Oxygen and water go in, glucose comes out", "Sunlight, water, carbon dioxide go in, glucose and oxygen come out", "Glucose goes in, sunlight comes out"], 1, "Full photosynthesis line", "Needs go in: sunlight, water, carbon dioxide. Products come out: glucose and oxygen.", "Say it slowly: needs in, glucose and oxygen out."),
      ],
    },
    {
      id: "demo-lesson-3",
      topic: "Why It Matters and Exam Shape",
      course: "Biology",
      level: "Exam",
      demo: true,
      chapters: [
        { line: 0, title: "Why your life needs leaves" },
        { line: 3, title: "Traps that steal marks" },
        { line: 6, title: "Exam answer shape" },
      ],
      transcript: [
        { who: "Teacher", text: "For example, your lunch today: rice, beans, even chicken. Where did all that energy start?" },
        { who: "Student", text: "From a leaf? Even the chicken?" },
        { who: "Teacher", text: "Picture one long chain: the leaf catches sunlight, plants grow, animals eat plants, we eat both, and our oxygen comes from leaves too." },
        { who: "Teacher", text: "So photosynthesis feeds almost all life. No leaf kitchen, no food chain. Simple, and examiners know students forget to say it." },
        { who: "Student", text: "Pause. Think first: which trap steals the most marks?" },
        { who: "Teacher", text: "The soil trap, every time. Then oxygen as food. Then chlorophyll drinking water. Roots drink, chlorophyll catches, leaf releases." },
        { who: "Teacher", text: "Exam line: photosynthesis matters because it feeds almost all life and gives us oxygen. Write definition, needs, products, then why it matters." },
        { who: "Teacher", text: "Recap challenge: say the four steps in order, then face the quiz. Final exam opens when you pass!" },
      ],
      keyPoints: [
        "Food chain starts with plants. Our oxygen comes from photosynthesis.",
        "Traps: soil is not food, oxygen is not food, chlorophyll does not drink.",
        "Exam line: photosynthesis matters because it feeds almost all life and gives us oxygen.",
      ],
      quiz: [
        q("Why does photosynthesis matter to us?", ["It makes leaves pretty", "It feeds almost all life and gives oxygen", "It makes rain fall"], 1, "Why photosynthesis matters", "Almost all life eats plants or plant-eaters, and our oxygen comes from photosynthesis.", "Food chain starts with the leaf, and our oxygen comes from the leaf."),
        q("Which statement is a trap, not true?", ["Plants eat soil as food", "Chlorophyll catches sunlight", "Glucose is plant food"], 0, "Soil trap", "Plants do not eat soil. Food is made in the leaf.", "Soil gives water and minerals only. The kitchen is the leaf."),
        q("What is the first line of a strong exam answer?", ["One example", "The definition", "Why it matters"], 1, "Exam shape starts with definition", "Definition first, then needs, then products, then why it matters.", "Definition, needs, products, why. That order earns marks."),
        q("After needs, what comes next in the exam answer?", ["Products, numbered", "A story", "The definition again"], 0, "Exam shape order", "Needs numbered, then products numbered: glucose and oxygen.", "Think of the kitchen again. Needs go in first. Then products come out. Write them in that order."),
        q("Which job belongs to roots?", ["Catching sunlight", "Taking water from soil", "Releasing oxygen"], 1, "Roots take water", "Roots take water. Chlorophyll catches light. The leaf releases oxygen.", "Roots drink, chlorophyll catches, leaf releases."),
      ],
    },
  ],
  finalQuiz: [
    q("What is photosynthesis?", ["Plants eating soil", "Green plants making food from sunlight, water, and carbon dioxide", "Plants sleeping"], 1, "Definition of photosynthesis", "Food-making in the leaf from sunlight, water, and carbon dioxide.", "Use the kitchen picture. Sunlight, water, and carbon dioxide go in. Plant food comes out of the leaf."),
    q("Which three things go in?", ["Sunlight, water, carbon dioxide", "Glucose, oxygen, soil", "Rain, wind, sand"], 0, "What the plant needs", "Sunlight, water, and carbon dioxide go in.", "Fire and two ingredients go in: sunlight, water, and carbon dioxide. Nothing else goes in."),
    q("What does chlorophyll do?", ["Drinks water", "Catches sunlight", "Makes roots"], 1, "Chlorophyll catches light", "Chlorophyll catches sunlight in the leaf.", "The cook catches the fire. Chlorophyll is the green part that catches sunlight in the leaf."),
    q("What two things come out?", ["Water and soil", "Glucose and oxygen", "Sunlight and carbon dioxide"], 1, "What the plant makes", "Glucose feeds the plant, oxygen goes to the air.", "Glucose stays as food for the plant. Oxygen leaves the leaf and goes into the air."),
    q("Why does it matter?", ["Leaves look green", "It feeds life and gives oxygen", "It makes soil"], 1, "Why photosynthesis matters", "Food chain and oxygen both start with photosynthesis.", "Your food chain starts with plants. Your oxygen also comes from leaves making food."),
    q("Strong exam order is?", ["Example, story, definition", "Definition, needs, products, why it matters", "Products, soil, rain"], 1, "Exam answer shape", "Definition, needs, products, why it matters.", "Write in this order: definition first, then needs, then products, then why it matters."),
  ],
};

export const DEMO = DEMO_COURSE.lessons[0];
