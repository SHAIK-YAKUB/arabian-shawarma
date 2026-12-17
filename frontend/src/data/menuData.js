/**
 * CENTRALIZED CONFIRMED POSTER MENU — ARABIAN SHAWARMA
 * RULE: Contains ONLY the 16 confirmed menu items, exact names, categories, and prices.
 * Never invent items, prices, ratings, or offers here.
 */

export const MENU_CATEGORIES = [
  { id: 'all', label: 'All Items', description: 'Complete 16-item confirmed poster menu', image: '/images/hero-shawarma.jpg' },
  { id: 'shawarma', label: 'SHAWARMA', description: 'Carved fresh off the vertical rotisserie', image: '/images/special-shawarma.jpg' },
  { id: 'chicken-grill', label: 'CHICKEN GRILL', description: 'Smoky charcoal-grilled whole & half chicken', image: '/images/arabian-grill.jpg' },
  { id: 'bread', label: 'BREAD', description: 'Paper-thin hand-stretched rumali roti', image: '/images/rumali-roti.jpg' },
  { id: 'fries', label: 'FRIES', description: 'Crisp golden, peri peri & cheese-loaded fries', image: '/images/peri-peri-fries.jpg' },
  { id: 'chicken', label: 'CHICKEN', description: 'Stick kabab, lollipops, and roasted joints', image: '/images/chicken-kabab.jpg' },
  { id: 'special', label: 'SPECIAL', description: 'Signature slow-cooked Arabian specialty', image: '/images/mutton-haleem.jpg' },
];

export const CUSTOMIZATION_OPTIONS = {
  spiceLevels: ['Mild', 'Classic Medium', 'Spicy'],
  garlicSauce: ['Regular Garlic Toum', 'Extra Garlic Toum', 'No Garlic Sauce'],
};

export const MENU_ITEMS = [
  // SHAWARMA
  {
    id: 'sp-shawarma',
    name: 'Sp Shawarma',
    price: 120,
    category: 'shawarma',
    categoryLabel: 'SHAWARMA',
    image: '/images/special-shawarma.jpg',
    shortDescription:
      'Signature special chicken shawarma layered generously with roasted rotisserie chicken and creamy garlic toum.',
    fullDescription:
      'Our signature Sp Shawarma — tender marinated chicken slow-roasted on the vertical spit, carved hot and generously wrapped with rich garlic sauce and pickled accompaniments.',
    featured: true,
    customizable: true,
    preparationNote: 'Carved fresh off the vertical rotisserie.',
  },
  {
    id: 'kaju-shawarma',
    name: 'Kaju Shawarma',
    price: 130,
    category: 'shawarma',
    categoryLabel: 'SHAWARMA',
    image: '/images/kaju-shawarma.jpg',
    shortDescription:
      'Rich roasted chicken shawarma elevated with golden roasted cashew nuts for crunch and warmth.',
    fullDescription:
      'Succulent spiced rotisserie chicken paired with golden roasted kaju (cashew nuts) and creamy garlic emulsion wrapped inside warm toasted flatbread.',
    featured: true,
    customizable: true,
    preparationNote: 'Contains roasted cashew nuts (kaju).',
  },
  {
    id: 'plate-shawarma',
    name: 'Plate Shawarma',
    price: 150,
    category: 'shawarma',
    categoryLabel: 'SHAWARMA',
    image: '/images/plate-shawarma.jpg',
    shortDescription:
      'Deconstructed shawarma platter served open with generous carved chicken, flatbread, and garlic dip.',
    fullDescription:
      'Generous platter of flame-roasted shawarma chicken served alongside warm flatbread wedges, creamy garlic toum, and crisp pickles.',
    featured: true,
    customizable: true,
    preparationNote: 'Served open platter-style with dips on the side.',
  },
  {
    id: 'french-fries-shawarma',
    name: 'French Fries Shawarma',
    price: 150,
    category: 'shawarma',
    categoryLabel: 'SHAWARMA',
    image: '/images/french-fries-shawarma.jpg',
    shortDescription:
      'Savory chicken shawarma wrap stuffed with crisp golden french fries and creamy garlic sauce.',
    fullDescription:
      'Street-style favorite combining tender carved rotisserie chicken, crispy golden french fries, garlic toum, and pickles rolled into a warm toasted wrap.',
    featured: false,
    customizable: true,
    preparationNote: 'Stuffed with crispy fries and roasted chicken.',
  },
  {
    id: 'jumbo-shawarma',
    name: 'Jumbo Shawarma',
    price: 160,
    category: 'shawarma',
    categoryLabel: 'SHAWARMA',
    image: '/images/shawarma-wrap.jpg',
    shortDescription:
      'Oversized hearty shawarma loaded with extra carved chicken, sauces, and crisp fillings.',
    fullDescription:
      'Our largest shawarma wrap crafted for big appetites — packed generously with spiced rotisserie chicken, layered sauces, and toasted wrap finish.',
    featured: true,
    customizable: true,
    preparationNote: 'Extra-large jumbo wrap portion.',
  },

  // CHICKEN GRILL
  {
    id: 'half-grill-chicken',
    name: 'Half Grill Chicken',
    price: 300,
    category: 'chicken-grill',
    categoryLabel: 'CHICKEN GRILL',
    image: '/images/arabian-grill.jpg',
    shortDescription:
      'Half portion of our smoky charcoal-grilled Arabian spiced chicken seared to juicy perfection.',
    fullDescription:
      'Half chicken marinated in aromatic Arabian spices and grilled over glowing charcoal embers for crisp charred edges and tender meat.',
    featured: false,
    customizable: true,
    preparationNote: 'Half portion served hot off the charcoal grill.',
  },
  {
    id: 'full-grill-chicken',
    name: 'Full Grill Chicken',
    price: 560,
    category: 'chicken-grill',
    categoryLabel: 'CHICKEN GRILL',
    image: '/images/arabian-grill.jpg',
    shortDescription:
      'Whole charcoal-grilled spiced chicken with smoky Arabian marinade and charred citrus.',
    fullDescription:
      'Whole chicken infused with our house Arabian spice rub and slow-charred over glowing charcoal. Ideal for family meals and sharing.',
    featured: true,
    customizable: true,
    preparationNote: 'Whole chicken portion — ideal for sharing.',
  },

  // BREAD
  {
    id: 'rumali-roti',
    name: 'Rumali Roti (1 Pc)',
    price: 25,
    category: 'bread',
    categoryLabel: 'BREAD',
    image: '/images/rumali-roti.jpg',
    shortDescription:
      'Paper-thin, soft hand-stretched flatbread folded warm to pair with grill and chicken.',
    fullDescription:
      'Traditional ultra-thin handkerchief flatbread cooked quickly on a hot dome griddle for a light, pillowy bite that pairs effortlessly with grill chicken and kababs.',
    featured: false,
    customizable: false,
    preparationNote: '1 piece per order, served warm and folded.',
  },

  // FRIES
  {
    id: 'french-fries',
    name: 'French Fries',
    price: 80,
    category: 'fries',
    categoryLabel: 'FRIES',
    image: '/images/french-fries.jpg',
    shortDescription:
      'Classic golden-fried crisp potato fries lightly seasoned with sea salt.',
    fullDescription:
      'Freshly fried golden potato strips with a crisp exterior and fluffy center, lightly salted and served hot.',
    featured: false,
    customizable: false,
    preparationNote: 'Fried fresh to order.',
  },
  {
    id: 'peri-peri-fries',
    name: 'Peri Peri Fries',
    price: 100,
    category: 'fries',
    categoryLabel: 'FRIES',
    image: '/images/peri-peri-fries.jpg',
    shortDescription:
      'Crisp golden fries tossed in zesty, aromatic peri peri chili spice blend.',
    fullDescription:
      'Golden crisp fries dusted generously with tangy, smoky peri peri seasoning for a bold spiced crunch.',
    featured: false,
    customizable: false,
    preparationNote: 'Tossed in peri peri seasoning.',
  },
  {
    id: 'cheese-fries',
    name: 'Cheese Fries',
    price: 120,
    category: 'fries',
    categoryLabel: 'FRIES',
    image: '/images/cheese-fries.jpg',
    shortDescription:
      'Crispy golden french fries drizzled richly with warm, velvety melted cheese sauce.',
    fullDescription:
      'Crisp potato fries topped generously with smooth, creamy melted cheddar cheese sauce and light herb garnish.',
    featured: false,
    customizable: false,
    preparationNote: 'Served warm with melted cheese topping.',
  },

  // CHICKEN
  {
    id: 'chicken-stick-kabab',
    name: 'Chicken Stick Kabab',
    price: 120,
    category: 'chicken',
    categoryLabel: 'CHICKEN',
    image: '/images/chicken-kabab.jpg',
    shortDescription:
      'Skewered smoky marinated chicken stick kabab caramelized over hot charcoal embers.',
    fullDescription:
      'Tender boneless chicken pieces threaded on skewers, marinated in warm Arabian spices, garlic, and herbs, and char-grilled over glowing charcoal.',
    featured: true,
    customizable: true,
    preparationNote: 'Char-grilled on skewers fresh to order.',
  },
  {
    id: 'chicken-lollipops',
    name: 'Chicken Lollipops (5 Pcs)',
    price: 200,
    category: 'chicken',
    categoryLabel: 'CHICKEN',
    image: '/images/chicken-lollipops.jpg',
    shortDescription:
      'Five crisp, richly spiced chicken drumette lollipops glazed to perfection.',
    fullDescription:
      'Five frenched chicken wing lollipops fried crisp and tossed in aromatic house seasoning with a savory, slightly smoky finish.',
    featured: false,
    customizable: true,
    preparationNote: '5 pieces per portion.',
  },
  {
    id: 'chicken-joint',
    name: 'Chicken Joint (1 Pc)',
    price: 70,
    category: 'chicken',
    categoryLabel: 'CHICKEN',
    image: '/images/chicken-joint.jpg',
    shortDescription:
      'Single succulent spiced chicken leg joint seared golden with rich seasoning.',
    fullDescription:
      'One hearty chicken leg joint marinated deep to the bone and roasted for crisp golden skin and tender meat.',
    featured: false,
    customizable: true,
    preparationNote: '1 piece leg joint.',
  },
  {
    id: 'full-joint',
    name: 'Full Joint',
    price: 150,
    category: 'chicken',
    categoryLabel: 'CHICKEN',
    image: '/images/chicken-joint.jpg',
    shortDescription:
      'Hearty full roasted chicken joint portion marinated in bold spices with crisp char.',
    fullDescription:
      'Full portion roasted spiced chicken joint seared golden on the outside and juicy inside, prepared fresh with house masala.',
    featured: false,
    customizable: true,
    preparationNote: 'Full roasted joint portion.',
  },

  // SPECIAL
  {
    id: 'mutton-haleem',
    name: 'Mutton Haleem (200 gm)',
    price: 250,
    category: 'special',
    categoryLabel: 'SPECIAL',
    image: '/images/mutton-haleem.jpg',
    shortDescription:
      'Slow-cooked rich Mutton Haleem finished with aromatic spices, ghee, and crisp garnish.',
    fullDescription:
      'A 200 gm serving of slow-simmered Mutton Haleem prepared with tender pounded mutton, wheat, lentils, clarified butter, and whole spices.',
    featured: true,
    customizable: false,
    preparationNote: '200 gm signature specialty portion.',
  },
];

export const getMenuItemById = (id) => MENU_ITEMS.find((item) => item.id === id);

export const getFeaturedMenuItems = () => MENU_ITEMS.filter((item) => item.featured);

export const getMenuByCategory = (categoryId) => {
  if (!categoryId || categoryId === 'all') return MENU_ITEMS;
  return MENU_ITEMS.filter((item) => item.category === categoryId);
};
