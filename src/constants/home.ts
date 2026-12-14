import {
  BadgeCheck,
  Boxes,
  CalendarCheck,
  Camera,
  CreditCard,
  Drill,
  HardHat,
  Headset,
  PartyPopper,
  Search,
  ShieldCheck,
  Speaker,
  Stethoscope,
  Tractor,
  Truck,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Construction: HardHat,
  "Power Tools": Drill,
  "Camera & Photography": Camera,
  "Audio & Lighting": Speaker,
  Agriculture: Tractor,
  Medical: Stethoscope,
  "Party & Events": PartyPopper,
  Other: Boxes,
};

export const FEATURES = [
  { icon: ShieldCheck, title: "Verified Equipment", text: "Every listing goes public only after admin approval." },
  { icon: CreditCard, title: "Secure Payments", text: "Safe payments via Stripe — your card info never reaches us." },
  { icon: BadgeCheck, title: "Trusted Owners", text: "Real owner, real equipment, clear rental terms." },
  { icon: Headset, title: "Friendly Support", text: "If you ever run into a problem with a booking, we're right here to help." },
];

export const STEPS = [
  { icon: Search, title: "Find", text: "Find equipment by category, location, or price." },
  { icon: CalendarCheck, title: "Book", text: "Select your dates and quantity, then place a booking." },
  { icon: CreditCard, title: "Pay", text: "Pay safely through Stripe Checkout." },
  { icon: Truck, title: "Receive", text: "The owner will deliver the equipment to your address." },
];

export const REVIEWS = [
  { name: "Rahim Uddin", role: "Site Engineer, Khulna", rating: 5, text: "Got the excavator within a day. Both booking and payment were super easy." },
  { name: "Nusrat Jahan", role: "Wedding Photographer", rating: 5, text: "Rented a camera and lighting set and pulled off a big event. The equipment was in perfect condition." },
  { name: "Tanvir Ahmed", role: "Farm Owner, Jessore", rating: 4, text: "Couldn't buy a tractor for the season, so I rented it weekly and got all my work done. It cost me much less." },
  { name: "Sadia Rahman", role: "Event Organizer", rating: 5, text: "Found the sound system and stage lights in one place. The owners were super cooperative." },
];