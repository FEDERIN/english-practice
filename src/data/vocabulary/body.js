export var bodyCategory = {
  id: "body",
  label: "Human Body",
  description: "Parts of the human body, grouped by area.",
  defaultMemberId: "head",
  groups: [
    { id: "head", label: "Head & face" },
    { id: "torso", label: "Torso" },
    { id: "arms", label: "Arms & hands" },
    { id: "legs", label: "Legs & feet" },
    { id: "inside", label: "Inside the body" },
  ],
  members: [
    // Head & face
    { id: "head", en: "head", es: "cabeza", group: "head", emoji: "👤", example: "The ball hit his head during the game." },
    { id: "hair", en: "hair", es: "pelo", group: "head", emoji: "💇", example: "She has long, dark hair." },
    { id: "eye", en: "eye", es: "ojo", group: "head", emoji: "👁️", example: "He closed one eye to aim better." },
    { id: "ear", en: "ear", es: "oreja", group: "head", emoji: "👂", example: "My left ear hurts a little." },
    { id: "nose", en: "nose", es: "nariz", group: "head", emoji: "👃", example: "The cold wind made her nose red." },
    { id: "mouth", en: "mouth", es: "boca", group: "head", emoji: "👄", example: "Please close your mouth while you chew." },
    { id: "tooth", en: "tooth", es: "diente", group: "head", emoji: "🦷", example: "The dentist checked every tooth." },
    { id: "tongue", en: "tongue", es: "lengua", group: "head", emoji: "👅", example: "The soup was so hot it burned my tongue." },

    // Torso
    { id: "neck", en: "neck", es: "cuello", group: "torso", emoji: "🧣", example: "She wore a warm scarf around her neck." },
    { id: "shoulder", en: "shoulder", es: "hombro", group: "torso", emoji: "🤷", example: "He carried the heavy bag on one shoulder." },
    { id: "chest", en: "chest", es: "pecho", group: "torso", emoji: "👕", example: "The doctor listened to my chest with a stethoscope." },
    { id: "back", en: "back", es: "espalda", group: "torso", emoji: "🎒", example: "My back hurts after sitting all day." },
    { id: "waist", en: "waist", es: "cintura", group: "torso", emoji: "📏", example: "The belt fits around her waist." },
    { id: "hip", en: "hip", es: "cadera", group: "torso", emoji: "💃", example: "He injured his hip while playing soccer." },
    { id: "skin", en: "skin", es: "piel", group: "torso", emoji: "🧴", example: "Use sunscreen to protect your skin from the sun." },
    { id: "belly", en: "belly", es: "barriga", group: "torso", emoji: "🤰", example: "He held his belly after laughing so hard." },

    // Arms & hands
    { id: "arm", en: "arm", es: "brazo", group: "arms", emoji: "🙋", example: "She raised her arm to ask a question." },
    { id: "elbow", en: "elbow", es: "codo", group: "arms", emoji: "🤛", example: "He hurt his elbow while playing tennis." },
    { id: "wrist", en: "wrist", es: "muñeca", group: "arms", emoji: "⌚", example: "She wears a watch on her wrist." },
    { id: "hand", en: "hand", es: "mano", group: "arms", emoji: "✋", example: "Wash your hand before you eat." },
    { id: "finger", en: "finger", es: "dedo", group: "arms", emoji: "👆", example: "He pointed at the map with one finger." },
    { id: "thumb", en: "thumb", es: "pulgar", group: "arms", emoji: "👍", example: "She pressed the button with her thumb." },
    { id: "palm", en: "palm", es: "palma", group: "arms", emoji: "🖐️", example: "He held the small bird in his palm." },
    { id: "nail", en: "nail", es: "uña", group: "arms", emoji: "💅", example: "She painted her nail bright red." },

    // Legs & feet
    { id: "leg", en: "leg", es: "pierna", group: "legs", emoji: "🦵", example: "He broke his leg in a skiing accident." },
    { id: "knee", en: "knee", es: "rodilla", group: "legs", emoji: "🏃", example: "The runner felt a sharp pain in his knee." },
    { id: "ankle", en: "ankle", es: "tobillo", group: "legs", emoji: "🧦", example: "She twisted her ankle on the stairs." },
    { id: "foot", en: "foot", es: "pie", group: "legs", emoji: "🦶", example: "My foot fell asleep while I was sitting." },
    { id: "toe", en: "toe", es: "dedo del pie", group: "legs", emoji: "👣", example: "He stubbed his toe on the door frame." },
    { id: "heel", en: "heel", es: "talón", group: "legs", emoji: "👠", example: "The new shoes hurt my heel." },
    { id: "thigh", en: "thigh", es: "muslo", group: "legs", emoji: "👖", example: "The muscle in his thigh was sore after the race." },
    { id: "calf", en: "calf", es: "pantorrilla", group: "legs", emoji: "🥾", example: "She stretched her calf before the run." },

    // Inside the body
    { id: "brain", en: "brain", es: "cerebro", group: "inside", emoji: "🧠", example: "The brain needs enough sleep to work well." },
    { id: "heart", en: "heart", es: "corazón", group: "inside", emoji: "❤️", example: "Exercise keeps your heart healthy." },
    { id: "lung", en: "lung", es: "pulmón", group: "inside", emoji: "🌬️", example: "Smoking can damage your lung tissue." },
    { id: "stomach", en: "stomach", es: "estómago", group: "inside", emoji: "🍽️", example: "My stomach feels full after that big meal." },
    { id: "liver", en: "liver", es: "hígado", group: "inside", emoji: "🧽", example: "The liver processes many substances in the body." },
    { id: "kidney", en: "kidney", es: "riñón", group: "inside", emoji: "💧", example: "The kidney filters waste from the blood." },
    { id: "bone", en: "bone", es: "hueso", group: "inside", emoji: "🦴", example: "She broke a bone in her wrist." },
    { id: "muscle", en: "muscle", es: "músculo", group: "inside", emoji: "💪", example: "Regular exercise makes your muscle stronger." },
  ],
}
