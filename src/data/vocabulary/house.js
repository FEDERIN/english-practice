export var houseCategory = {
  id: "house",
  label: "House Parts",
  description: "Parts of a house and common things at home, grouped by area.",
  defaultMemberId: "bedroom",
  groups: [
    { id: "outside", label: "Outside" },
    { id: "rooms", label: "Rooms" },
    { id: "inside_parts", label: "Inside parts" },
    { id: "kitchen_bath", label: "Kitchen & bath" },
    { id: "home_items", label: "Home items" },
  ],
  members: [
    // Outside
    { id: "roof", en: "roof", es: "techo", group: "outside", emoji: "🏠", example: "The roof protects the house from rain." },
    { id: "chimney", en: "chimney", es: "chimenea", group: "outside", emoji: "🌬️", example: "Smoke comes out of the chimney in winter." },
    { id: "wall", en: "wall", es: "pared", group: "outside", emoji: "🧱", example: "We painted the wall white." },
    { id: "door", en: "door", es: "puerta", group: "outside", emoji: "🚪", example: "Please close the door when you leave." },
    { id: "window", en: "window", es: "ventana", group: "outside", emoji: "🖼️", example: "I opened the window for fresh air." },
    { id: "balcony", en: "balcony", es: "balcón", group: "outside", emoji: "🌇", example: "She has flowers on the balcony." },
    { id: "garage", en: "garage", es: "garaje", group: "outside", emoji: "🚗", example: "The car is in the garage." },
    { id: "garden", en: "garden", es: "jardín", group: "outside", emoji: "🌻", example: "We grow vegetables in the garden." },

    // Rooms
    { id: "living_room", en: "living room", es: "sala", group: "rooms", emoji: "🛋️", example: "The family watches TV in the living room." },
    { id: "bedroom", en: "bedroom", es: "dormitorio", group: "rooms", emoji: "🛏️", example: "My bedroom is small but comfortable." },
    { id: "kitchen", en: "kitchen", es: "cocina", group: "rooms", emoji: "🍳", example: "Mom is cooking in the kitchen." },
    { id: "bathroom", en: "bathroom", es: "baño", group: "rooms", emoji: "🚿", example: "The bathroom is next to the bedroom." },
    { id: "dining_room", en: "dining room", es: "comedor", group: "rooms", emoji: "🍽️", example: "We eat together in the dining room." },
    { id: "hallway", en: "hallway", es: "pasillo", group: "rooms", emoji: "🚶", example: "The hallway connects all the rooms." },
    { id: "laundry_room", en: "laundry room", es: "lavadero", group: "rooms", emoji: "🧺", example: "The washing machine is in the laundry room." },
    { id: "basement", en: "basement", es: "sótano", group: "rooms", emoji: "📦", example: "We keep old boxes in the basement." },

    // Inside parts
    { id: "floor", en: "floor", es: "piso", group: "inside_parts", emoji: "🧹", example: "The floor is clean and shiny." },
    { id: "ceiling", en: "ceiling", es: "techo interior", group: "inside_parts", emoji: "💡", example: "The lamp hangs from the ceiling." },
    { id: "stairs", en: "stairs", es: "escaleras", group: "inside_parts", emoji: "↗️", example: "Be careful when you go up the stairs." },
    { id: "attic", en: "attic", es: "ático", group: "inside_parts", emoji: "🏚️", example: "There are old toys in the attic." },
    { id: "closet", en: "closet", es: "armario", group: "inside_parts", emoji: "👚", example: "My clothes are in the closet." },
    { id: "fireplace", en: "fireplace", es: "chimenea interior", group: "inside_parts", emoji: "🔥", example: "We sat near the fireplace to keep warm." },
    { id: "porch", en: "porch", es: "porche", group: "inside_parts", emoji: "☀️", example: "Grandpa likes to sit on the porch." },
    { id: "fence", en: "fence", es: "cerca", group: "inside_parts", emoji: "🚧", example: "The dog cannot jump over the fence." },

    // Kitchen & bath
    { id: "sink", en: "sink", es: "lavabo/fregadero", group: "kitchen_bath", emoji: "🚰", example: "Wash the dishes in the sink." },
    { id: "faucet", en: "faucet", es: "grifo", group: "kitchen_bath", emoji: "💧", example: "Turn off the faucet to save water." },
    { id: "stove", en: "stove", es: "estufa", group: "kitchen_bath", emoji: "🍲", example: "The pot is on the stove." },
    { id: "fridge", en: "fridge", es: "refrigerador", group: "kitchen_bath", emoji: "🧊", example: "Put the milk in the fridge." },
    { id: "toilet", en: "toilet", es: "inodoro", group: "kitchen_bath", emoji: "🚽", example: "The toilet is in the bathroom." },
    { id: "shower", en: "shower", es: "ducha", group: "kitchen_bath", emoji: "🚿", example: "I take a shower every morning." },
    { id: "bathtub", en: "bathtub", es: "bañera", group: "kitchen_bath", emoji: "🛁", example: "The baby is playing in the bathtub." },
    { id: "mirror", en: "mirror", es: "espejo", group: "kitchen_bath", emoji: "🔎", example: "She looked at herself in the mirror." },

    // Home items
    { id: "bed", en: "bed", es: "cama", group: "home_items", emoji: "🛏️", example: "I make my bed every morning." },
    { id: "sofa", en: "sofa", es: "sofá", group: "home_items", emoji: "🛋️", example: "The cat is sleeping on the sofa." },
    { id: "table", en: "table", es: "mesa", group: "home_items", emoji: "🍽️", example: "Put the books on the table." },
    { id: "chair", en: "chair", es: "silla", group: "home_items", emoji: "💺", example: "Pull up a chair and sit down." },
    { id: "lamp", en: "lamp", es: "lámpara", group: "home_items", emoji: "💡", example: "Turn on the lamp to read." },
    { id: "key", en: "key", es: "llave", group: "home_items", emoji: "🔑", example: "I left my key on the table." },
    { id: "lock", en: "lock", es: "cerradura", group: "home_items", emoji: "🔒", example: "The lock on the door is broken." },
    { id: "mailbox", en: "mailbox", es: "buzón", group: "home_items", emoji: "📬", example: "The letter is in the mailbox." },
  ],
}
