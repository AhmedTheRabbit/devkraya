export type TimelineMoment = {
  time: string;
  title: string;
  text: string;
  accent: string;
};

export const timeline: TimelineMoment[] = [
  {
    time: "06:10",
    title: "Aube",
    text: "Le soleil se lève sur le pont. La mer est lisse, le café est chaud, personne ne parle encore.",
    accent: "#c58ab0",
  },
  {
    time: "11:30",
    title: "Midi",
    text: "Les bateaux partent en mer. On nage au-dessus des herbiers, puis on rentre avec du sel sur la peau.",
    accent: "#1f7a8c",
  },
  {
    time: "16:00",
    title: "Après-midi",
    text: "Cap sur l'île : ses ateliers, ses murs blancs, ses portes bleues et son patrimoine.",
    accent: "#7a2e5b",
  },
  {
    time: "20:45",
    title: "Soir",
    text: "Une table dressée en mer, deux couverts, et les lumières de l'hôtel pour seul voisinage.",
    accent: "#6fc3cf",
  },
];

export type Venue = {
  name: string;
  role: string;
  text: string;
  image: string;
  price?: { description: string; amount: number };
};

export const venues: Venue[] = [
  {
    name: "Salammbô",
    role: "Le restaurant",
    text: "Une cuisine tournée vers la Méditerranée et les producteurs de la région. On choisit sa table comme on choisit sa vue.",
    image: "/images/salambo-restaurant.webp",
  },
  {
    name: "Tanit",
    role: "Le bar",
    text: "Face à l'horizon, à l'heure où le ciel et l'eau prennent la même couleur. Le dîner privé en mer se réserve en option.",
    image: "/images/tanit-bar.webp",
    price: { description: "Dîner privé en mer · par voyageur", amount: 180 },
  },
  {
    name: "Eshmoun",
    role: "Le spa",
    text: "Il porte le nom du dieu phénicien de la guérison. Un forfait unique pour tout le séjour.",
    image: "/images/eshmoun-spa.webp",
    price: { description: "Forfait spa · par voyageur", amount: 120 },
  },
];

export type Place = {
  title: string;
  text: string;
  image: string;
  span: "wide" | "tall" | "normal";
};

export const places: Place[] = [
  {
    title: "La côte et ses barques",
    text: "Quand l'eau se retire, les barques se posent sur le sable. Le bleu commence pâle, presque blanc, puis fonce jusqu'à l'horizon.",
    image:
      "https://images.pexels.com/photos/16973278/pexels-photo-16973278.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    span: "wide",
  },
  {
    title: "Les murs peints et les ateliers",
    text: "Poteries, carreaux, portes sculptées : l'artisanat de l'île se découvre dans la rue autant que dans les échoppes.",
    image:
      "https://images.pexels.com/photos/6460890/pexels-photo-6460890.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    span: "normal",
  },
  {
    title: "Carthage, face à la mer",
    text: "Les colonnes regardent toujours le large. C'est de cette cité de navigateurs que l'hôtel tient la moitié de son nom.",
    image:
      "https://images.pexels.com/photos/37147090/pexels-photo-37147090.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    span: "tall",
  },
  {
    title: "Les dunes au couchant",
    text: "Une dernière sortie avant la navette du soir, quand le sable garde encore la chaleur du jour.",
    image:
      "https://images.pexels.com/photos/27637109/pexels-photo-27637109.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    span: "normal",
  },
];

export const commitments = [
  {
    icon: "anchor",
    title: "Un ancrage sans béton",
    text: "Des vis hélicoïdales se fixent dans le fond et retiennent les caissons en acier S355N.",
  },
  {
    icon: "leaf",
    title: "Des herbiers protégés",
    text: "La conception vise à préserver les prairies marines autour de l'hôtel.",
  },
  {
    icon: "sun",
    title: "L'énergie du soleil",
    text: "Le projet s'appuie sur l'énergie solaire pour alimenter la vie à bord.",
  },
  {
    icon: "users",
    title: "Une équipe d'ici",
    text: "Quarante collaborateurs à bord, avec priorité à l'emploi et aux producteurs locaux.",
  },
] as const;

export const faq = [
  {
    q: "Comment rejoindre l'hôtel ?",
    a: "Par la navette maritime depuis Djerba. Les horaires sont à confirmer. Un transfert privé depuis l'aéroport peut être ajouté à votre escale.",
  },
  {
    q: "Comment le prix est-il calculé ?",
    a: "Le nombre de nuits multiplié par le tarif de la suite, plus les options choisies. Le total se met à jour à chaque choix, en direct.",
  },
  {
    q: "Combien coûtent les options ?",
    a: "Les tarifs du spa, du dîner privé et des autres options s'affichent dans la devise sélectionnée au moment de composer votre escale.",
  },
  {
    q: "L'hôtel abîme-t-il les fonds marins ?",
    a: "La conception prévoit un ancrage par vis hélicoïdales, sans béton, et vise la protection des herbiers.",
  },
  {
    q: "Puis-je réellement réserver ?",
    a: "Les demandes sont enregistrées dans un carnet de commandes consultable par l'équipe, puis confirmées manuellement. Les tarifs sont fictifs : il s'agit d'un site de démonstration.",
  },
];

export const gallery = [
  "/images/hero-aerial.svg",
  "https://images.pexels.com/photos/27599623/pexels-photo-27599623.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "/images/suite-horizon.webp",
  "https://images.pexels.com/photos/6460882/pexels-photo-6460882.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "/images/eshmoun-spa.svg",
  "https://images.pexels.com/photos/37177771/pexels-photo-37177771.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "/images/tanit-bar.svg",
  "https://images.pexels.com/photos/36704151/pexels-photo-36704151.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
];
