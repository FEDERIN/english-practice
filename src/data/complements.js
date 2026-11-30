export var complements = [
  // No direct complement
  {
    id: 'none',
    text: '',
    verbs: [
    ]
  },

  // Languages (no article variation)
  { id: 'english', text: 'English', verbs: ['study', 'teach', 'learn', 'speak', 'understand', 'practice'] },
  { id: 'french', text: 'French', verbs: ['study', 'teach', 'learn', 'speak', 'understand', 'practice'] },
  { id: 'spanish', text: 'Spanish', verbs: ['study', 'teach', 'learn', 'speak', 'understand', 'practice'] },
  { id: 'german', text: 'German', verbs: ['study', 'teach', 'learn', 'speak', 'understand', 'practice'] },
  { id: 'italian', text: 'Italian', verbs: ['study', 'teach', 'learn', 'speak', 'understand', 'practice'] },

  // Subjects (no article variation)
  { id: 'math', text: 'math', verbs: ['study', 'teach', 'learn'] },
  { id: 'science', text: 'science', verbs: ['study', 'teach', 'learn'] },
  { id: 'history', text: 'history', verbs: ['study', 'teach', 'learn'] },

  // Books and reading
  { id: 'book', text: 'book', verbs: ['read', 'write', 'buy', 'open', 'finish'], articles: ['a', 'the', ''] },
  { id: 'newspaper', text: 'newspaper', verbs: ['read', 'buy'], articles: ['a', 'the', ''] },
  { id: 'article', text: 'article', verbs: ['read', 'write', 'publish'], articles: ['an', 'the', ''] },
  { id: 'story', text: 'story', verbs: ['read', 'write', 'tell'], articles: ['a', 'the', ''] },

  // Travel
  { id: 'mexico', text: 'Mexico', verbs: ['travel', 'fly', 'move', 'return'] },
  { id: 'usa', text: 'the USA', verbs: ['travel', 'fly', 'move', 'return'] },
  { id: 'canada', text: 'Canada', verbs: ['travel', 'fly', 'move', 'return'] },
  { id: 'europe', text: 'Europe', verbs: ['travel', 'fly', 'move', 'return'] },
  { id: 'asia', text: 'Asia', verbs: ['travel', 'fly', 'move', 'return'] },
  { id: 'another_country', text: 'another country', verbs: ['travel', 'fly', 'move', 'return'] },

  // Work and communication
  { id: 'report', text: 'report', verbs: ['write', 'read', 'finish', 'prepare', 'review', 'send'], articles: ['a', 'the', ''] },
  { id: 'email', text: 'email', verbs: ['write', 'read', 'send', 'receive', 'check', 'delete'], articles: ['an', 'the', ''] },
  { id: 'message', text: 'message', verbs: ['write', 'read', 'send', 'receive', 'check', 'delete'], articles: ['a', 'the', ''] },
  { id: 'document', text: 'document', verbs: ['write', 'read', 'create', 'edit', 'review', 'save'], articles: ['a', 'the', ''] },
  { id: 'project', text: 'project', verbs: ['finish', 'complete', 'start', 'manage', 'develop'], articles: ['a', 'the', ''] },
  { id: 'assignment', text: 'assignment', verbs: ['do', 'finish', 'complete', 'submit', 'check'], articles: ['an', 'the', ''] },
  { id: 'task', text: 'task', verbs: ['do', 'finish', 'complete', 'start'], articles: ['a', 'the', ''] },
  { id: 'meeting', text: 'meeting', verbs: ['attend', 'organize', 'schedule', 'cancel'], articles: ['a', 'the', ''] },

  // Education
  { id: 'lesson', text: 'lesson', verbs: ['study', 'teach', 'learn', 'prepare', 'review'], articles: ['a', 'the', ''] },
  { id: 'homework', text: 'homework', verbs: ['do', 'finish', 'complete', 'check'] },
  { id: 'exercise', text: 'exercise', verbs: ['do', 'finish', 'complete', 'repeat'], articles: ['an', 'the', ''] },
  { id: 'question', text: 'question', verbs: ['ask', 'answer', 'understand'], articles: ['a', 'the', ''] },
  { id: 'answer', text: 'answer', verbs: ['write', 'read', 'check', 'give'], articles: ['an', 'the', ''] },

  // Household and objects
  { id: 'car', text: 'car', verbs: ['fix', 'wash', 'clean', 'drive', 'buy'], articles: ['a', 'the', ''] },
  { id: 'on_the_car', text: 'on the car', verbs: ['work'] },
  { id: 'house', text: 'house', verbs: ['clean', 'paint', 'buy', 'sell'], articles: ['a', 'the', ''] },
  { id: 'room', text: 'room', verbs: ['clean', 'paint', 'decorate'], articles: ['a', 'the', 'my'] },
  { id: 'window', text: 'window', verbs: ['open', 'close', 'clean', 'break'], articles: ['a', 'the', 'my'] },
  { id: 'door', text: 'door', verbs: ['open', 'close', 'lock', 'unlock'], articles: ['a', 'the', ''] },
  { id: 'dishes', text: 'dishes', verbs: ['wash', 'clean', 'do'] },

  // Food
  { id: 'breakfast', text: 'breakfast', verbs: ['eat', 'make', 'prepare', 'cook', 'have'] },
  { id: 'lunch', text: 'lunch', verbs: ['eat', 'make', 'prepare', 'cook', 'have'] },
  { id: 'dinner', text: 'dinner', verbs: ['eat', 'make', 'prepare', 'cook', 'have'] },
  { id: 'food', text: 'food', verbs: ['eat', 'cook', 'prepare', 'buy', 'order'] },


  //drink
  { id: 'water', text: 'water', verbs: ['drink', 'pour', 'boil', 'buy', 'want'], articles: ['a', 'the']  },
  { id: 'coffee', text: 'coffee', verbs: ['drink', 'make', 'brew', 'buy', 'want'], articles: ['a', 'the'] },
  { id: 'tea', text: 'tea', verbs: ['drink', 'make', 'brew', 'buy', 'want'], articles: ['a', 'the'] },
  { id: 'juice', text: 'juice', verbs: ['drink', 'make', 'pour', 'buy', 'want'], articles: ['a', 'the'] },
  { id: 'soda', text: 'soda', verbs: ['drink', 'pour', 'buy', 'want'], articles: ['a', 'the'] },


  // Entertainment
  { id: 'movie', text: 'movie', verbs: ['watch', 'enjoy', 'rent'], articles: ['a', 'the', ''] },
  { id: 'tv_show', text: 'TV show', verbs: ['watch', 'enjoy'], articles: ['a', 'the', ''] },
  { id: 'music', text: 'music', verbs: ['listen to', 'play', 'enjoy', 'compose'] },
  { id: 'guitar', text: 'guitar', verbs: ['play', 'learn', 'practice'], articles: ['a', 'the', ''] },
  { id: 'song', text: 'song', verbs: ['sing', 'write', 'compose', 'record'], articles: ['a', 'the', ''] },

  // People
  { id: 'child', text: 'child', plural: 'children', verbs: ['teach', 'help', 'meet', 'watch', 'look_at'], articles: ['a', 'the', ''] },
  { id: 'my_friend', text: 'my friend', verbs: ['call', 'visit', 'help', 'invite'] },
  { id: 'my_family', text: 'my family', verbs: ['call', 'visit', 'help'] },
  { id: 'a_friend', text: 'a friend', verbs: ['call', 'visit', 'help', 'invite'] },

  // States and roles (used with "be")
  { id: 'happy', text: 'happy', verbs: ['be'] },
  { id: 'ready', text: 'ready', verbs: ['be'] },
  { id: 'free', text: 'free', verbs: ['be'] },
  { id: 'sure', text: 'sure', verbs: ['be'] },
  { id: 'doctor', text: 'doctor', verbs: ['be'], articles: ['a', 'the'] },
  { id: 'doctor_visit', text: 'doctor', verbs: ['see', 'visit'], articles: ['a', 'the'] },
  { id: 'teacher', text: 'teacher', verbs: ['be'], articles: ['a', 'the'] },
  { id: 'teacher_visit', text: 'teacher', verbs: ['see', 'visit'], articles: ['a', 'the'] },

  // Meeting new people
  { id: 'new_customers', text: 'new customers', verbs: ['meet'] },
  { id: 'new_providers', text: 'new providers', verbs: ['meet'] },
];
