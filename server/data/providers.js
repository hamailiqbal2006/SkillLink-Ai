const providers = [
  {
    id: "p1",
    name: "Ali Khan",
    skills: ["AC repair", "electrician"],
    location: "G-13",
    rating: 4.8,
    availability: true,
    reliability: 95,
    experience: 5,
    cancellation_rate: 2,
    base_price: 1500
  },
  {
    id: "p2",
    name: "Bilal Ahmed",
    skills: ["plumber", "AC repair"],
    location: "F-10",
    rating: 4.2,
    availability: true,
    reliability: 80,
    experience: 2,
    cancellation_rate: 10,
    base_price: 1200
  },
  {
    id: "p3",
    name: "Usman Tariq",
    skills: ["mechanic", "electrician"],
    location: "G-10",
    rating: 4.9,
    availability: false,
    reliability: 98,
    experience: 8,
    cancellation_rate: 1,
    base_price: 2000
  },
  {
    id: "p4",
    name: "Sara Qureshi",
    skills: ["tutor"],
    location: "F-11",
    rating: 5.0,
    availability: true,
    reliability: 100,
    experience: 10,
    cancellation_rate: 0,
    base_price: 2500
  },
  {
    id: "p5",
    name: "Hassan Raza",
    skills: ["AC repair", "plumber"],
    location: "G-13",
    rating: 3.5,
    availability: true,
    reliability: 70,
    experience: 1,
    cancellation_rate: 20,
    base_price: 1000
  }
];

module.exports = { providers };
