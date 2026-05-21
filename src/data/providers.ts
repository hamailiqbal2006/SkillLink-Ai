export type ServiceCategory = 'plumber' | 'electrician' | 'ac' | 'mechanic' | 'carpenter' | 'beautician' | 'driver';

export interface Provider {
  id: string;
  name: string;
  serviceCategory: ServiceCategory;
  rating: number;
  location: string;
  lat: number;
  lng: number;
  availability: boolean;
  priceEstimate: number;
  distance: number;
  whatsapp: string;
  cancellationRate: number; // fraction between 0 and 1
  reliabilityScore: number; // percentage out of 100
  jobTitle: string;
  cnic?: string;
  cnicVerified: boolean;
}

export const mockProviders: Provider[] = [
  { id: "p1", name: "Ali Khan", serviceCategory: "ac", jobTitle: "AC Service Expert", rating: 4.8, location: "G-13, Islamabad", lat: 33.6844, lng: 73.0479, availability: true, priceEstimate: 1500, distance: 1.2, whatsapp: "+923000000001", cancellationRate: 0.02, reliabilityScore: 97, cnicVerified: true, cnic: "37405-1234567-1" },
  { id: "p2", name: "Bilal Ahmed", serviceCategory: "plumber", jobTitle: "Master Plumber", rating: 4.2, location: "F-10, Islamabad", lat: 33.6934, lng: 73.0124, availability: true, priceEstimate: 1200, distance: 2.5, whatsapp: "+923000000002", cancellationRate: 0.05, reliabilityScore: 89, cnicVerified: false },
  { id: "p3", name: "Usman Tariq", serviceCategory: "electrician", jobTitle: "Senior Electrician", rating: 4.9, location: "DHA, Islamabad", lat: 33.5234, lng: 73.1123, availability: false, priceEstimate: 2000, distance: 8.4, whatsapp: "+923000000003", cancellationRate: 0.01, reliabilityScore: 98, cnicVerified: true, cnic: "61101-7654321-9" },
  { id: "p4", name: "Sara Qureshi", serviceCategory: "beautician", jobTitle: "Bridal Beautician", rating: 5.0, location: "Model Town, Lahore", lat: 31.4820, lng: 74.3210, availability: true, priceEstimate: 2500, distance: 1.8, whatsapp: "+923000000004", cancellationRate: 0.00, reliabilityScore: 100, cnicVerified: true, cnic: "35202-9876543-2" },
  { id: "p5", name: "Hassan Raza", serviceCategory: "mechanic", jobTitle: "Auto Mechanic", rating: 3.8, location: "Gulberg, Lahore", lat: 31.5204, lng: 74.3587, availability: true, priceEstimate: 1000, distance: 3.7, whatsapp: "+923000000005", cancellationRate: 0.12, reliabilityScore: 82, cnicVerified: false },
  { id: "p6", name: "Khalid Mehmood", serviceCategory: "carpenter", jobTitle: "Woodwork Specialist", rating: 4.3, location: "Bahria Town, Islamabad", lat: 33.5412, lng: 73.1111, availability: true, priceEstimate: 1800, distance: 5.1, whatsapp: "+923000000006", cancellationRate: 0.06, reliabilityScore: 91, cnicVerified: true, cnic: "37405-1111111-1" },
  { id: "p7", name: "Tariq Jamil", serviceCategory: "driver", jobTitle: "Private Driver", rating: 4.9, location: "I-8, Islamabad", lat: 33.6681, lng: 73.0725, availability: true, priceEstimate: 3000, distance: 2.9, whatsapp: "+923000000007", cancellationRate: 0.03, reliabilityScore: 95, cnicVerified: true, cnic: "61101-2222222-2" }
];
