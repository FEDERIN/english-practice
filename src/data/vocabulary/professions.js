export var professionsCategory = {
  id: "professions",
  label: "Professions",
  description: "Common professions, grouped by field.",
  defaultMemberId: "doctor",
  groups: [
    { id: "health", label: "Health & care" },
    { id: "education", label: "Education & science" },
    { id: "service", label: "Public service & law" },
    { id: "trades", label: "Trades & transport" },
    { id: "arts", label: "Arts & business" },
  ],
  members: [
    // Health & care
    { id: "doctor", en: "doctor", es: "médico", group: "health", emoji: "👨‍⚕️", example: "The doctor examined the patient carefully." },
    { id: "nurse", en: "nurse", es: "enfermero", group: "health", emoji: "👩‍⚕️", example: "The nurse took care of the children." },
    { id: "dentist", en: "dentist", es: "dentista", group: "health", emoji: "🦷", example: "I have an appointment with the dentist tomorrow." },
    { id: "veterinarian", en: "veterinarian", es: "veterinario", group: "health", emoji: "🐾", example: "The veterinarian examined our dog." },
    { id: "pharmacist", en: "pharmacist", es: "farmacéutico", group: "health", emoji: "💊", example: "The pharmacist gave me the medicine." },
    { id: "paramedic", en: "paramedic", es: "paramédico", group: "health", emoji: "🚑", example: "The paramedic treated the injured player." },
    { id: "psychologist", en: "psychologist", es: "psicólogo", group: "health", emoji: "🧠", example: "She works as a psychologist at the school." },
    { id: "physiotherapist", en: "physiotherapist", es: "fisioterapeuta", group: "health", emoji: "🦴", example: "The physiotherapist helped him recover after the injury." },

    // Education & science
    { id: "teacher", en: "teacher", es: "maestro", group: "education", emoji: "👩‍🏫", example: "The teacher explained the lesson clearly." },
    { id: "professor", en: "professor", es: "profesor", group: "education", emoji: "👨‍🏫", example: "The professor teaches history at the university." },
    { id: "scientist", en: "scientist", es: "científico", group: "education", emoji: "👩‍🔬", example: "The scientist is studying a new virus." },
    { id: "chemist", en: "chemist", es: "químico", group: "education", emoji: "🧪", example: "The chemist mixed two liquids in the laboratory." },
    { id: "biologist", en: "biologist", es: "biólogo", group: "education", emoji: "🧬", example: "The biologist studies plants and animals." },
    { id: "astronomer", en: "astronomer", es: "astrónomo", group: "education", emoji: "🔭", example: "The astronomer looked at the stars through a telescope." },
    { id: "librarian", en: "librarian", es: "bibliotecario", group: "education", emoji: "📚", example: "The librarian helped me find a book." },
    { id: "school_principal", en: "school principal", es: "director de escuela", group: "education", emoji: "🏫", example: "The school principal spoke to the students." },

    // Public service & law
    { id: "police_officer", en: "police officer", es: "policía", group: "service", emoji: "👮", example: "The police officer helped the lost child." },
    { id: "firefighter", en: "firefighter", es: "bombero", group: "service", emoji: "👨‍🚒", example: "The firefighter put out the fire quickly." },
    { id: "detective", en: "detective", es: "detective", group: "service", emoji: "🕵️", example: "The detective solved the mystery." },
    { id: "judge", en: "judge", es: "juez", group: "service", emoji: "👨‍⚖️", example: "The judge listened to both sides of the case." },
    { id: "lawyer", en: "lawyer", es: "abogado", group: "service", emoji: "⚖️", example: "The lawyer explained the contract to us." },
    { id: "soldier", en: "soldier", es: "soldado", group: "service", emoji: "🎖️", example: "The soldier served his country for ten years." },
    { id: "postal_worker", en: "postal worker", es: "cartero", group: "service", emoji: "📮", example: "The postal worker delivers letters every morning." },
    { id: "security_guard", en: "security guard", es: "guardia de seguridad", group: "service", emoji: "💂", example: "The security guard checked our bags at the entrance." },

    // Trades & transport
    { id: "farmer", en: "farmer", es: "granjero", group: "trades", emoji: "👨‍🌾", example: "The farmer grows vegetables and keeps cows." },
    { id: "chef", en: "chef", es: "cocinero", group: "trades", emoji: "👨‍🍳", example: "The chef prepared a delicious dinner." },
    { id: "mechanic", en: "mechanic", es: "mecánico", group: "trades", emoji: "👨‍🔧", example: "The mechanic fixed the car engine." },
    { id: "construction_worker", en: "construction worker", es: "albañil", group: "trades", emoji: "👷", example: "The construction worker wears a hard hat." },
    { id: "pilot", en: "pilot", es: "piloto", group: "trades", emoji: "👨‍✈️", example: "The pilot landed the plane safely." },
    { id: "astronaut", en: "astronaut", es: "astronauta", group: "trades", emoji: "👨‍🚀", example: "The astronaut walked on the moon." },
    { id: "train_driver", en: "train driver", es: "maquinista", group: "trades", emoji: "🚆", example: "The train driver stopped the train at the station." },
    { id: "taxi_driver", en: "taxi driver", es: "taxista", group: "trades", emoji: "🚕", example: "The taxi driver knows every street in the city." },

    // Arts & business
    { id: "artist", en: "artist", es: "artista", group: "arts", emoji: "👨‍🎨", example: "The artist painted a beautiful landscape." },
    { id: "singer", en: "singer", es: "cantante", group: "arts", emoji: "👨‍🎤", example: "The singer performed in front of thousands of fans." },
    { id: "actor", en: "actor", es: "actor", group: "arts", emoji: "🎭", example: "The actor practiced his lines before the show." },
    { id: "writer", en: "writer", es: "escritor", group: "arts", emoji: "✍️", example: "The writer published her first novel." },
    { id: "photographer", en: "photographer", es: "fotógrafo", group: "arts", emoji: "📷", example: "The photographer took pictures at the wedding." },
    { id: "programmer", en: "programmer", es: "programador", group: "arts", emoji: "👨‍💻", example: "The programmer wrote the new website." },
    { id: "office_worker", en: "office worker", es: "oficinista", group: "arts", emoji: "👨‍💼", example: "The office worker spends the day at a desk." },
    { id: "banker", en: "banker", es: "banquero", group: "arts", emoji: "🏦", example: "The banker approved our loan." },
  ],
}
