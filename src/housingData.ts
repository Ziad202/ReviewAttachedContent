
export type Photo = { src: string; srcSet: string };

// Optimized local WebP files (480/800/1200px) resolved at build time.
const photoFiles = import.meta.glob("./assets/properties/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const photoUrl = (id: string, letter: string, width: number) =>
  photoFiles[`./assets/properties/${id}-${letter}-${width}.webp`];

const photosFor = (id: string): Photo[] =>
  ["a", "b", "c"].map((letter) => ({
    src: photoUrl(id, letter, 800),
    srcSet: [480, 800, 1200]
      .map((width) => `${photoUrl(id, letter, width)} ${width}w`)
      .join(", "),
  }));

// Shared attributes: responsive sources, reserved dimensions, deferred loading.
export const imgProps = (photo: Photo, sizes: string, eager = false) => ({
  src: photo.src,
  srcSet: photo.srcSet,
  sizes,
  width: 1200,
  height: 800,
  decoding: "async" as const,
  loading: eager ? ("eager" as const) : ("lazy" as const),
});

export type StayCategory = "Flex" | "Residence";
export type Policy = "Male" | "Female";
export type BookingUnit = "room" | "bed" | "apartment";

export type Property = {
  id: string;
  name: string;
  area: string;
  category: StayCategory;
  rate: number;
  rateUnit: "night" | "month";
  bookingUnit: BookingUnit;
  capacity: number;
  policy: Policy;
  // Illustrative coordinates for this fictional demonstration property.
  lat: number;
  lng: number;
  amenities: string[];
  available: boolean;
  fee: number;
  feeLabel: string;
  images: Photo[];
  description: string;
  beds: string;
  kitchen: string;
  bathroom: string;
  privacy: string;
  rules: string[];
};

const common = {
  kitchen: "Shared kitchen with basic appliances",
  bathroom: "Shared tiled bathroom",
  privacy: "Private, independently bookable unit",
};

const rawProperties: Omit<Property, "images">[] = [
  {
    ...common,
    id: "flex-01",
    name: "Shatby Twin Room",
    area: "Shatby",
    category: "Flex",
    rate: 180,
    rateUnit: "night",
    bookingUnit: "room",
    capacity: 2,
    policy: "Male",
    lat: 31.2084,
    lng: 29.91,
    amenities: ["Wi-Fi", "Study desk", "Shared kitchen", "Wardrobe"],
    available: true,
    fee: 0,
    feeLabel: "No additional fees",
    description:
      "A bright, practical twin room for students who need a short stay close to campus. The room includes two single beds and a dedicated study corner.",
    beds: "2 single beds",
    rules: ["Quiet hours after 11 PM", "Students only", "No smoking"],
  },
  {
    ...common,
    id: "flex-02",
    name: "Ibrahimia Twin Room",
    area: "Ibrahimia",
    category: "Flex",
    rate: 220,
    rateUnit: "night",
    bookingUnit: "room",
    capacity: 2,
    policy: "Male",
    lat: 31.2125,
    lng: 29.922,
    amenities: ["Wi-Fi", "Two desks", "Shared kitchen", "Balcony"],
    available: true,
    fee: 0,
    feeLabel: "No additional fees",
    description:
      "A comfortable twin room with a desk for each student and quick access to the university campuses. Best suited to project partners sharing one room.",
    beds: "2 single beds",
    rules: ["Quiet hours after midnight", "Students only", "Keep shared spaces tidy"],
  },
  {
    ...common,
    id: "flex-03",
    name: "Sporting Study Room",
    area: "Sporting",
    category: "Flex",
    rate: 250,
    rateUnit: "night",
    bookingUnit: "room",
    capacity: 2,
    policy: "Male",
    lat: 31.217,
    lng: 29.931,
    amenities: ["Wi-Fi", "Study desk", "Quiet hours", "Wardrobe"],
    available: true,
    fee: 35,
    feeLabel: "Sample cleaning fee",
    description:
      "A calm two-student room arranged for focused study, with reliable Wi-Fi and clearly observed quiet hours.",
    beds: "2 single beds",
    rules: ["Quiet hours after 10 PM", "Students only", "No visitors"],
  },
  {
    ...common,
    id: "flex-04",
    name: "Camp Caesar Single Bed",
    area: "Camp Caesar",
    category: "Flex",
    rate: 100,
    rateUnit: "night",
    bookingUnit: "bed",
    capacity: 1,
    policy: "Male",
    lat: 31.221,
    lng: 29.9335,
    amenities: ["Wi-Fi", "Locker", "Shared kitchen"],
    available: true,
    fee: 20,
    feeLabel: "Sample linen fee",
    description:
      "A straightforward single bed in a shared student room, with a personal locker and access to the apartment kitchen.",
    beds: "1 single bed in a shared room",
    privacy: "Individually bookable bed in a shared room",
    rules: ["Quiet hours after 11 PM", "Students only", "Locker provided"],
  },
  {
    ...common,
    id: "flex-05",
    name: "Shatby Women's Private Room",
    area: "Shatby",
    category: "Flex",
    rate: 160,
    rateUnit: "night",
    bookingUnit: "room",
    capacity: 1,
    policy: "Female",
    lat: 31.2095,
    lng: 29.9108,
    amenities: ["Wi-Fi", "Study desk", "Wardrobe"],
    available: true,
    fee: 0,
    feeLabel: "No additional fees",
    description:
      "A modest private room for a short, quiet stay, with a practical desk and wardrobe near Shatby faculties.",
    beds: "1 single bed",
    rules: ["Women students only", "Quiet hours after 11 PM", "No smoking"],
  },
  {
    ...common,
    id: "flex-06",
    name: "Cleopatra Team Apartment",
    area: "Cleopatra",
    category: "Flex",
    rate: 420,
    rateUnit: "night",
    bookingUnit: "apartment",
    capacity: 4,
    policy: "Female",
    lat: 31.2155,
    lng: 29.944,
    amenities: ["Wi-Fi", "Team table", "Private kitchen", "Living room"],
    available: true,
    fee: 60,
    feeLabel: "Sample cleaning fee",
    description:
      "A compact apartment for small student teams, with a shared worktable and enough room for a focused project stay.",
    beds: "4 single beds across 2 rooms",
    kitchen: "Private kitchen with basic appliances",
    bathroom: "Private tiled bathroom",
    privacy: "Entire apartment for one student group",
    rules: ["Women students only", "Maximum 4 guests", "No parties"],
  },
  {
    ...common,
    id: "res-01",
    name: "Ibrahimia Shared Room",
    area: "Ibrahimia",
    category: "Residence",
    rate: 1500,
    rateUnit: "month",
    bookingUnit: "room",
    capacity: 2,
    policy: "Male",
    lat: 31.2175,
    lng: 29.927,
    amenities: ["Wi-Fi", "Wardrobe", "Shared kitchen"],
    available: true,
    fee: 0,
    feeLabel: "No additional fees",
    description:
      "A simple shared room for a stable semester stay, with storage for each student and access to shared facilities.",
    beds: "2 single beds",
    rules: ["Minimum 1 month", "Students only", "Shared cleaning rota"],
  },
  {
    ...common,
    id: "res-02",
    name: "Shatby Private Room",
    area: "Shatby",
    category: "Residence",
    rate: 2400,
    rateUnit: "month",
    bookingUnit: "room",
    capacity: 1,
    policy: "Female",
    lat: 31.2079,
    lng: 29.9112,
    amenities: ["Wi-Fi", "Study desk", "Wardrobe"],
    available: true,
    fee: 100,
    feeLabel: "Sample monthly services fee",
    description:
      "A private student room with a sunny desk area, suitable for a focused semester close to Shatby campus.",
    beds: "1 single bed",
    rules: ["Women students only", "Minimum 1 month", "No smoking"],
  },
  {
    ...common,
    id: "res-03",
    name: "Sporting Student Apartment",
    area: "Sporting",
    category: "Residence",
    rate: 4800,
    rateUnit: "month",
    bookingUnit: "apartment",
    capacity: 3,
    policy: "Male",
    lat: 31.2185,
    lng: 29.9345,
    amenities: ["Private kitchen", "Study desk", "Living room"],
    available: false,
    fee: 150,
    feeLabel: "Sample monthly services fee",
    description:
      "A practical three-student apartment with a shared living and study area. Currently unavailable for new requests.",
    beds: "3 single beds across 2 rooms",
    kitchen: "Private kitchen",
    bathroom: "Private tiled bathroom",
    privacy: "Entire apartment for one student group",
    rules: ["Minimum 3 months", "Students only", "No parties"],
  },
  {
    ...common,
    id: "res-04",
    name: "Camp Caesar Women's Room",
    area: "Camp Caesar",
    category: "Residence",
    rate: 1800,
    rateUnit: "month",
    bookingUnit: "room",
    capacity: 2,
    policy: "Female",
    lat: 31.223,
    lng: 29.937,
    amenities: ["Wi-Fi", "Study desk", "Shared kitchen"],
    available: true,
    fee: 0,
    feeLabel: "No additional fees",
    description:
      "An affordable shared room with a practical study setup for two women students staying for a semester.",
    beds: "2 single beds",
    rules: ["Women students only", "Minimum 1 month", "Quiet hours after 11 PM"],
  },
];

export const properties: Property[] = rawProperties.map((property) => ({
  ...property,
  images: photosFor(property.id),
}));

export const formatEgp = (value: number) =>
  `EGP ${new Intl.NumberFormat("en-EG").format(value)}`;

export const daysBetween = (start: string, end: string) => {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  return Math.round((endDate.getTime() - startDate.getTime()) / 86400000);
};

export const calculateStay = (
  property: Property,
  start: string,
  end: string,
  months: number,
  guests: number,
) => {
  const duration =
    property.category === "Flex" ? Math.max(0, daysBetween(start, end)) : Math.max(0, months);
  const subtotal = property.rate * duration;
  const total = subtotal + property.fee;
  return {
    duration,
    subtotal,
    fee: property.fee,
    total,
    perStudent: guests > 0 ? total / guests : total,
  };
};

export const getProperty = (id: string) =>
  properties.find((property) => property.id === id);
