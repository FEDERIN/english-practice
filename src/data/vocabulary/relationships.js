export var relationshipsCategory = {
  id: "relationships",
  label: "Relationships",
  description: "People and the relationships we have with them.",
  defaultMemberId: "friend",
  groups: [
    { id: "friendship", label: "Friendship & social" },
    { id: "love", label: "Love & partnership" },
    { id: "work_school", label: "Work & school" },
    { id: "community", label: "Community & roles" },
  ],
  members: [
    // Friendship & social
    { id: "friend", en: "friend", es: "amigo", group: "friendship", emoji: "👫", example: "My friend and I go to the park together." , complementTypes: ["with_relationship"]},
    { id: "best_friend", en: "best friend", es: "mejor amigo", group: "friendship", emoji: "🤝", example: "My best friend always helps me." , complementTypes: ["with_relationship"]},
    { id: "close_friend", en: "close friend", es: "amigo cercano", group: "friendship", emoji: "😊", example: "She is a close friend from school." , complementTypes: ["with_relationship"]},
    { id: "classmate", en: "classmate", es: "compañero de clase", group: "friendship", emoji: "🎒", example: "I study for the test with my classmate." , complementTypes: ["with_relationship"]},
    { id: "roommate", en: "roommate", es: "compañero de cuarto", group: "friendship", emoji: "🏠", example: "My roommate cooks dinner on Fridays." , complementTypes: ["with_relationship"]},
    { id: "acquaintance", en: "acquaintance", es: "conocido", group: "friendship", emoji: "👋", example: "He is an acquaintance from work." },
    { id: "pen_pal", en: "pen pal", es: "amigo por correspondencia", group: "friendship", emoji: "✉️", example: "I write letters to my pen pal in Canada." , complementTypes: ["with_relationship"]},
    { id: "neighbor", en: "neighbor", es: "vecino", group: "friendship", emoji: "🏡", example: "Our neighbor gave us some fresh bread." , complementTypes: ["with_relationship"]},

    // Love & partnership
    { id: "boyfriend", en: "boyfriend", es: "novio", group: "love", emoji: "👦", example: "Her boyfriend called her after class." , complementTypes: ["with_relationship_possessive"]},
    { id: "girlfriend", en: "girlfriend", es: "novia", group: "love", emoji: "👧", example: "His girlfriend likes to read books." , complementTypes: ["with_relationship_possessive"]},
    { id: "partner", en: "partner", es: "pareja", group: "love", emoji: "💑", example: "My partner and I travel together." , complementTypes: ["with_relationship_possessive"]},
    { id: "fiance", en: "fiancé", es: "prometido", group: "love", emoji: "💍", example: "Her fiancé planned a surprise dinner." , complementTypes: ["with_relationship_possessive"]},
    { id: "fiancee", en: "fiancée", es: "prometida", group: "love", emoji: "💐", example: "His fiancée chose a beautiful dress." , complementTypes: ["with_relationship_possessive"]},
    { id: "couple", en: "couple", es: "pareja", group: "love", emoji: "❤️", example: "The couple celebrated their anniversary."},

    // Work & school
    { id: "colleague", en: "colleague", es: "colega", group: "work_school", emoji: "💼", example: "I had lunch with a colleague today." , complementTypes: ["with_relationship"]},
    { id: "boss", en: "boss", es: "jefe", group: "work_school", emoji: "👔", example: "My boss approved my vacation request." , complementTypes: ["with_relationship"]},
    { id: "coworker", en: "coworker", es: "compañero de trabajo", group: "work_school", emoji: "🖥️", example: "My coworker helped me finish the report." , complementTypes: ["with_relationship"]},
    { id: "employee", en: "employee", es: "empleado", group: "work_school", emoji: "🏢", example: "The employee arrived early to open the store." , complementTypes: ["with_relationship"]},
    { id: "teammate", en: "teammate", es: "compañero de equipo", group: "work_school", emoji: "⚽", example: "My teammate passed me the ball." , complementTypes: ["with_relationship"]},
    { id: "mentor", en: "mentor", es: "mentor", group: "work_school", emoji: "📘", example: "My mentor gives me good advice." , complementTypes: ["with_relationship"]},
    { id: "coach", en: "coach", es: "entrenador", group: "work_school", emoji: "📣", example: "The coach trained the team every morning." , complementTypes: ["with_relationship"]},
    { id: "client", en: "client", es: "cliente", group: "work_school", emoji: "🤝", example: "The client asked for a new design." , complementTypes: ["with_relationship"]},

    // Community & roles
    { id: "guest", en: "guest", es: "invitado", group: "community", emoji: "🎉", example: "We invited one guest to dinner." , complementTypes: ["with_relationship"]},
    { id: "host", en: "host", es: "anfitrión", group: "community", emoji: "🏠", example: "The host welcomed everyone to the party." , complementTypes: ["with_relationship"]},
    { id: "stranger", en: "stranger", es: "desconocido", group: "community", emoji: "❓", example: "A stranger asked me for directions." },
    { id: "leader", en: "leader", es: "líder", group: "community", emoji: "⭐", example: "The leader guided the group through the project." },
    { id: "member", en: "member", es: "miembro", group: "community", emoji: "👤", example: "She is a member of the book club." },
    { id: "volunteer", en: "volunteer", es: "voluntario", group: "community", emoji: "🙋", example: "The volunteer helped clean the beach." },
    { id: "enemy", en: "enemy", es: "enemigo", group: "community", emoji: "⚔️", example: "The hero faced his enemy bravely." },
    { id: "role_model", en: "role model", es: "modelo a seguir", group: "community", emoji: "🌟", example: "My teacher is a great role model." },
  ],
}
