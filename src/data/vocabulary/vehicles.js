export var vehiclesCategory = {
  id: "vehicles",
  label: "Vehicles",
  description: "Common vehicles, grouped by where they travel.",
  defaultMemberId: "car",
  groups: [
    { id: "road", label: "Road" },
    { id: "rail", label: "Rail" },
    { id: "air", label: "Air & cable" },
    { id: "water", label: "Water" },
    { id: "special", label: "Special vehicles" },
  ],
  members: [
    // Road
    { id: "car", en: "car", es: "auto", group: "road", emoji: "??", example: "My father drives a car to work." },
    { id: "taxi", en: "taxi", es: "taxi", group: "road", emoji: "??", example: "We took a taxi to the airport." },
    { id: "bus", en: "bus", es: "autob?s", group: "road", emoji: "??", example: "I go to school by bus." },
    { id: "trolleybus", en: "trolleybus", es: "troleb?s", group: "road", emoji: "??", example: "The trolleybus runs on electricity from overhead wires." },
    { id: "minibus", en: "minibus", es: "minib?s", group: "road", emoji: "??", example: "The hotel sent a minibus for us." },
    { id: "truck", en: "truck", es: "cami?n", group: "road", emoji: "??", example: "The truck delivered the furniture." },
    { id: "articulated_truck", en: "articulated truck", es: "cami?n articulado", group: "road", emoji: "??", example: "An articulated truck carries heavy goods on the highway." },
    { id: "suv", en: "SUV", es: "camioneta", group: "road", emoji: "??", example: "They packed the SUV for the road trip.", note: "SUV means sport utility vehicle." },

    // Rail
    { id: "train", en: "train", es: "tren", group: "rail", emoji: "??", example: "The train arrives at nine o'clock." },
    { id: "locomotive", en: "locomotive", es: "locomotora", group: "rail", emoji: "??", example: "The locomotive pulls the train cars." },
    { id: "railway_car", en: "railway car", es: "vag?n de tren", group: "rail", emoji: "??", example: "We sat in the last railway car." },
    { id: "high_speed_train", en: "high-speed train", es: "tren de alta velocidad", group: "rail", emoji: "??", example: "The high-speed train travels very fast between cities." },
    { id: "bullet_train", en: "bullet train", es: "tren bala", group: "rail", emoji: "??", example: "The bullet train is famous in Japan." },
    { id: "metro", en: "metro", es: "metro", group: "rail", emoji: "??", example: "I take the metro to go downtown.", note: "Also called subway in American English." },
    { id: "tram", en: "tram", es: "tranv?a", group: "rail", emoji: "??", example: "The tram stops near the city center." },
    { id: "monorail", en: "monorail", es: "monorra?l", group: "rail", emoji: "??", example: "The monorail runs above the street." },

    // Air & cable
    { id: "airplane", en: "airplane", es: "avi?n", group: "air", emoji: "??", example: "The airplane is ready for takeoff." },
    { id: "small_airplane", en: "small airplane", es: "avioneta", group: "air", emoji: "???", example: "A small airplane landed on the short runway." },
    { id: "helicopter", en: "helicopter", es: "helic?ptero", group: "air", emoji: "??", example: "The helicopter flew over the city." },
    { id: "rocket", en: "rocket", es: "cohete", group: "air", emoji: "??", example: "The rocket launched into space." },
    { id: "hot_air_balloon", en: "hot air balloon", es: "globo aerost?tico", group: "air", emoji: "??", example: "We saw the mountains from a hot air balloon." },
    { id: "cable_car", en: "cable car", es: "telef?rico", group: "air", emoji: "??", example: "The cable car takes tourists up the mountain." },
    { id: "mountain_cableway", en: "mountain cableway", es: "funicular a?reo", group: "air", emoji: "??", example: "The mountain cableway crosses the valley." },
    { id: "suspension_railway", en: "suspension railway", es: "ferrocarril colgante", group: "air", emoji: "??", example: "The suspension railway hangs from the track above." },

    // Water
    { id: "sailboat", en: "sailboat", es: "velero", group: "water", emoji: "?", example: "The sailboat moves with the wind." },
    { id: "speedboat", en: "speedboat", es: "lancha r?pida", group: "water", emoji: "??", example: "The speedboat moved quickly across the water." },
    { id: "ship", en: "ship", es: "barco", group: "water", emoji: "??", example: "The ship carries passengers across the sea." },
    { id: "ferry", en: "ferry", es: "ferry", group: "water", emoji: "??", example: "We took the ferry to the island." },
    { id: "motor_boat", en: "motor boat", es: "lancha a motor", group: "water", emoji: "???", example: "The motor boat waited at the dock." },
    { id: "passenger_ship", en: "passenger ship", es: "barco de pasajeros", group: "water", emoji: "???", example: "The passenger ship arrived at the port." },
    { id: "canoe", en: "canoe", es: "canoa", group: "water", emoji: "??", example: "They paddled the canoe down the river." },
    { id: "rowboat", en: "rowboat", es: "bote de remos", group: "water", emoji: "??", example: "He used a rowboat to cross the lake." },

    // Emergency & work
    { id: "ambulance", en: "ambulance", es: "ambulancia", group: "special", emoji: "??", example: "The ambulance arrived quickly at the hospital." },
    { id: "fire_engine", en: "fire engine", es: "cami?n de bomberos", group: "special", emoji: "??", example: "The fire engine rushed to the fire." },
    { id: "police_car", en: "police car", es: "patrulla", group: "special", emoji: "??", example: "A police car stopped near the school." },
    { id: "tractor", en: "tractor", es: "tractor", group: "special", emoji: "??", example: "The farmer drives a tractor in the field." },
    { id: "bicycle", en: "bicycle", es: "bicicleta", group: "special", emoji: "??", example: "She rides her bicycle in the park." },
    { id: "motorcycle", en: "motorcycle", es: "motocicleta", group: "special", emoji: "???", example: "He wears a helmet on his motorcycle." },
    { id: "scooter", en: "scooter", es: "patinete", group: "special", emoji: "??", example: "The child rides a scooter on the sidewalk." },
    { id: "racing_car", en: "racing car", es: "auto de carreras", group: "special", emoji: "???", example: "The racing car is very fast on the track." },
  ],
}
