export var culinaryVegetableFruitMembers = [
  {
    id: "tomato",
    en: "tomato",
    es: "tomate",
    image: "Tomato",
    emoji: "🍅",
    example: "I put tomato in my salad.",
  },
  {
    id: "cucumber",
    en: "cucumber",
    es: "pepino",
    image: "Cucumber",
    emoji: "🥒",
    example: "The cucumber is fresh and crunchy.",
  },
  {
    id: "eggplant",
    en: "eggplant",
    es: "berenjena",
    image: "Aubergine",
    emoji: "🍆",
    example: "We grill eggplant for dinner.",
  },
  {
    id: "bell_pepper",
    en: "bell pepper",
    es: "pimiento morrón",
    image: "red_Pepper",
    emoji: "🫑",
    example: "I cut a bell pepper for the salad.",
    note: "Also: pimiento dulce.",
  },
  {
    id: "zucchini",
    en: "zucchini",
    es: "calabacín",
    image: "Zucchini",
    emoji: "🥒",
    example: "We cook zucchini with garlic.",
    note: "In Argentina: zapallito.",
  },
  {
    id: "pumpkin",
    en: "pumpkin",
    es: "calabaza",
    image: "Pumpkin",
    emoji: "🎃",
    example: "She makes pumpkin soup.",
    note: "In Argentina: zapallo.",
  },
  {
    id: "olive",
    en: "olive",
    es: "aceituna",
    image: "olive",
    emoji: "🫒",
    example: "I put an olive on the pizza.",
  },
  {
    id: "avocado",
    en: "avocado",
    es: "aguacate",
    image: "avocado",
    emoji: "🥑",
    example: "I put avocado on my toast.",
    note: "In Argentina: palta.",
  },
];

export function culinaryVegetableFruitMembersForGroup(groupId) {
  return culinaryVegetableFruitMembers.map(function (member) {
    var copy = {};
    var key;
    for (key in member) {
      copy[key] = member[key];
    }
    copy.group = groupId;
    return copy;
  });
}
