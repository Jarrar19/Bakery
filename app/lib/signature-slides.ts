export type SignatureSlide = {
  id: string;
  matchName: string;
  bg: string;
  ink: string;
  mutedInk: string;
  dark: boolean;
  rays: boolean;
  ribbonColor: string;
  particleColors: string[];
  word: string;
  label: string;
  head: [string, string, string];
  line: string;
  made: string;
  image: string;
  alt: string;
  priceFallback: string;
};

export const SIGNATURE_SLIDES: SignatureSlide[] = [
  {
    id: "croissant",
    matchName: "Almond Croissant",
    bg: "#A63C51",
    ink: "#FFF3E6",
    mutedInk: "rgba(255, 243, 230, 0.84)",
    dark: true,
    rays: false,
    ribbonColor: "#E5B76A",
    particleColors: ["#F7D7A3", "#E8B088", "#FFF0DC", "#D47A7F"],
    word: "Croissant",
    label: "LAMINATED PASTRY",
    head: ["SHAPED", "TO BE", "savored."],
    line: "Crisp honeycomb layers baked before dawn.",
    made: "72-hour cultured butter fold",
    image: "/images/croissant.jpg",
    alt: "Golden laminated almond croissant from SweetSpot Bakehouse",
    priceFallback: "$5.00",
  },
  {
    id: "berry-donut",
    matchName: "Berry Blast Donut",
    bg: "#F7D3D2",
    ink: "#4A2F3A",
    mutedInk: "rgba(74, 47, 58, 0.82)",
    dark: false,
    rays: false,
    ribbonColor: "#B04A60",
    particleColors: ["#D97B90", "#C0506B", "#F9E3DF", "#A43D56"],
    word: "Berry",
    label: "BRIOCHE DONUT",
    head: ["GLAZED", "EVERY", "morning."],
    line: "Soft brioche dipped in natural berry gloss.",
    made: "Raspberry glaze & berry crumb",
    image: "/images/donut-berry.jpg",
    alt: "Brioche donut finished with glossy natural raspberry glaze",
    priceFallback: "$4.50",
  },
  {
    id: "vanilla-slice",
    matchName: "Vanilla Bean Slice",
    bg: "#F3E6CF",
    ink: "#4A2F3A",
    mutedInk: "rgba(74, 47, 58, 0.82)",
    dark: false,
    rays: false,
    ribbonColor: "#A66A38",
    particleColors: ["#D6B07A", "#E8D2AA", "#B98855", "#FFF7E9"],
    word: "Vanilla",
    label: "SPONGE CAKE",
    head: ["SUNDAY", "IN A", "slice."],
    line: "Tender sponge made for unhurried mornings.",
    made: "Vanilla bean & cultured butter crumb",
    image: "/images/cake-vanilla.jpg",
    alt: "Vanilla bean sponge slice with delicate sugar glaze",
    priceFallback: "$6.50",
  },
  {
    id: "choco-glaze",
    matchName: "Choco Glaze",
    bg: "#4A3230",
    ink: "#FFF3E6",
    mutedInk: "rgba(255, 243, 230, 0.84)",
    dark: true,
    rays: true,
    ribbonColor: "#D9A066",
    particleColors: ["#D9A066", "#B67D52", "#F1D4B4", "#8F5A3E"],
    word: "Cacao",
    label: "DARK GANACHE",
    head: ["A CALM", "TO", "hold."],
    line: "Slow-fermented brioche wrapped in cocoa.",
    made: "Dark ganache & crisp cocoa nibs",
    image: "/images/donut-choco.jpg",
    alt: "Dark chocolate ganache glazed brioche donut",
    priceFallback: "$4.00",
  },
  {
    id: "lemon-drizzle",
    matchName: "Lemon Drizzle",
    bg: "#F0D9A0",
    ink: "#4A2F3A",
    mutedInk: "rgba(74, 47, 58, 0.82)",
    dark: false,
    rays: false,
    ribbonColor: "#9E6A26",
    particleColors: ["#E3AD42", "#C98C2B", "#FBF0D1", "#D87C7A"],
    word: "Citrus",
    label: "CITRUS LOAF",
    head: ["LIGHT", "ALL", "season."],
    line: "Bright lemon zest over tender golden crumb.",
    made: "Pressed lemon glaze & dried berries",
    image: "/images/cake-lemon.jpg",
    alt: "Lemon drizzle bundt cake with tangy citrus glaze",
    priceFallback: "$3.50",
  },
  {
    id: "red-velvet",
    matchName: "Red Velvet Cupcake",
    bg: "#C5CFEA",
    ink: "#2F2438",
    mutedInk: "rgba(47, 36, 56, 0.82)",
    dark: false,
    rays: false,
    ribbonColor: "#9A3F52",
    particleColors: ["#9A3F52", "#7C93C4", "#F4EAE4", "#C87886"],
    word: "Velvet",
    label: "SMALL BATCH",
    head: ["A SWEET", "IN", "velvet."],
    line: "Velvety cocoa finished with whipped cream.",
    made: "Cocoa sponge & fresh dark berries",
    image: "/images/cupcake-red.jpg",
    alt: "Red velvet cupcake with whipped cream frosting and dark berries",
    priceFallback: "$3.75",
  },
];
