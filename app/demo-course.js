// Demo course: prewritten so the full course flow works with no API key.
// Maya is the main teacher voice. Kavi is the student who asks questions.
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
        { line: 0, title: "The definition" },
        { line: 4, title: "What the plant needs" },
        { line: 7, title: "Chlorophyll, the cook" },
      ],
      transcript: [
        { who: "Maya", text: "Lesson one. One idea only: what photosynthesis is. A plant cannot go to the market, so it makes food inside its leaves using sunlight. That making process is photosynthesis." },
        { who: "Kavi", text: "So the plant does not eat soil?" },
        { who: "Maya", text: "Correct. Say the definition like this: photosynthesis is how green plants make food from sunlight, water, and carbon dioxide." },
        { who: "Kavi", text: "Where do those three things come from?" },
        { who: "Maya", text: "Sunlight comes from the sun. Water comes from the soil through the roots. Carbon dioxide comes from the air through tiny holes in the leaf." },
        { who: "Maya", text: "Think of the leaf as a small kitchen. Sunlight is the fire. Water and carbon dioxide are the ingredients. Soil gives water and minerals, but food is made in the leaf." },
        { who: "Kavi", text: "What catches the sunlight inside the leaf?" },
        { who: "Maya", text: "Chlorophyll, the green colour in the leaf, catches the sunlight. No chlorophyll, no catching light. That is lesson one. Answer gently, then lesson two opens." },
      ],
      keyPoints: [
        "Photosynthesis: green plants make food from sunlight, water, and carbon dioxide.",
        "Needs: sunlight, water, carbon dioxide.",
        "Chlorophyll catches the sunlight in the leaf.",
        "Trap: plants do not eat soil. Food is made in the leaf.",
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
        { line: 2, title: "Glucose, the plant food" },
        { line: 4, title: "Oxygen for the air" },
        { line: 7, title: "Needs in, products out" },
      ],
      transcript: [
        { who: "Maya", text: "Lesson two. You know what goes into the leaf kitchen. Now I will teach you what the kitchen makes." },
        { who: "Kavi", text: "What is the first thing it makes?" },
        { who: "Maya", text: "First, glucose. Glucose is the plant food, a kind of sugar. The plant uses it to grow, and some is stored as starch in seeds and roots for later." },
        { who: "Kavi", text: "Is oxygen also food for the plant?" },
        { who: "Maya", text: "No, careful trap. Oxygen is the second product, but it is released into the air. That is the oxygen we breathe. Glucose is the food." },
        { who: "Maya", text: "Another trap: carbon dioxide is a need, not a product. It goes in. Oxygen comes out. Do not swap them." },
        { who: "Kavi", text: "Can I say the full line back to you?" },
        { who: "Maya", text: "Yes: sunlight, water, and carbon dioxide go in. Glucose and oxygen come out. Needs in, products out. Answer gently, then lesson three opens." },
      ],
      keyPoints: [
        "Makes glucose: plant food, a sugar used for growth.",
        "Extra glucose can be stored as starch.",
        "Makes oxygen: released into the air.",
        "Trap: carbon dioxide goes in, oxygen comes out. Do not swap them.",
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
        { line: 0, title: "Why it matters" },
        { line: 4, title: "Common traps" },
        { line: 5, title: "Exam answer shape" },
      ],
      transcript: [
        { who: "Maya", text: "Lesson three, the last one. I will teach you why photosynthesis matters to us, and how to answer it in an exam." },
        { who: "Kavi", text: "Why does a leaf matter to my own life?" },
        { who: "Maya", text: "Almost all life eats plants, or eats animals that ate plants. The food chain starts with the leaf, and the oxygen we breathe comes from photosynthesis." },
        { who: "Kavi", text: "What traps should I avoid in the exam?" },
        { who: "Maya", text: "Trap one: plants do not eat soil. Trap two: oxygen is released, glucose is the food. Trap three: chlorophyll catches sunlight; roots take water." },
        { who: "Maya", text: "Now exam shape. Definition first. Then needs, numbered. Then products, numbered. Then one sentence on why it matters, and one example if you have time." },
        { who: "Kavi", text: "Definition, needs, products, why it matters. Did I get the order right?" },
        { who: "Maya", text: "Exactly right. Pass this quiz, and the final exam quiz opens. You can do it." },
      ],
      keyPoints: [
        "Food chain starts with plants. Our oxygen comes from photosynthesis.",
        "Traps: soil is not food, oxygen is not food, chlorophyll does not drink.",
        "Exam shape: definition, needs, products, why it matters.",
      ],
      quiz: [
        q("Why does photosynthesis matter to us?", ["It makes leaves pretty", "It feeds almost all life and gives oxygen", "It makes rain fall"], 1, "Why photosynthesis matters", "Almost all life eats plants or plant-eaters, and our oxygen comes from photosynthesis.", "Food chain starts with the leaf, and our oxygen comes from the leaf."),
        q("Which statement is a trap, not true?", ["Plants eat soil as food", "Chlorophyll catches sunlight", "Glucose is plant food"], 0, "Soil trap", "Plants do not eat soil. Food is made in the leaf.", "Soil gives water and minerals only. The kitchen is the leaf."),
        q("What is the first line of a strong exam answer?", ["One example", "The definition", "Why it matters"], 1, "Exam shape starts with definition", "Definition first, then needs, then products, then why it matters.", "Definition, needs, products, why. That order earns marks."),
        q("After needs, what comes next in the exam answer?", ["Products, numbered", "A story", "The definition again"], 0, "Exam shape order", "Needs numbered, then products numbered: glucose and oxygen.", "In, then out. Needs, then products."),
        q("Which job belongs to roots?", ["Catching sunlight", "Taking water from soil", "Releasing oxygen"], 1, "Roots take water", "Roots take water. Chlorophyll catches light. The leaf releases oxygen.", "Roots drink, chlorophyll catches, leaf releases."),
      ],
    },
  ],
  finalQuiz: [
    q("What is photosynthesis?", ["Plants eating soil", "Green plants making food from sunlight, water, and carbon dioxide", "Plants sleeping"], 1, "Definition of photosynthesis", "Food-making in the leaf from sunlight, water, and carbon dioxide.", "Leaf kitchen: needs in, food out."),
    q("Which three things go in?", ["Sunlight, water, carbon dioxide", "Glucose, oxygen, soil", "Rain, wind, sand"], 0, "What the plant needs", "Sunlight, water, and carbon dioxide go in.", "Fire and two ingredients go in."),
    q("What does chlorophyll do?", ["Drinks water", "Catches sunlight", "Makes roots"], 1, "Chlorophyll catches light", "Chlorophyll catches sunlight in the leaf.", "The cook catches the fire."),
    q("What two things come out?", ["Water and soil", "Glucose and oxygen", "Sunlight and carbon dioxide"], 1, "What the plant makes", "Glucose feeds the plant, oxygen goes to the air.", "Glucose for plant, oxygen for air."),
    q("Why does it matter?", ["Leaves look green", "It feeds life and gives oxygen", "It makes soil"], 1, "Why photosynthesis matters", "Food chain and oxygen both start with photosynthesis.", "Food and oxygen from the leaf."),
    q("Strong exam order is?", ["Example, story, definition", "Definition, needs, products, why it matters", "Products, soil, rain"], 1, "Exam answer shape", "Definition, needs, products, why it matters.", "Definition, needs, products, why."),
  ],
};

export const DEMO = DEMO_COURSE.lessons[0];
