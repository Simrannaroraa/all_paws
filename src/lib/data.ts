export const communityPosts = [
  {
    id: 1,
    author: {
      name: 'Jane Doe',
      avatarUrl: 'https://picsum.photos/seed/avatar1/100/100',
    },
    timestamp: '2h ago',
    content: "Just adopted this little guy! Any tips for first-time puppy owners? 🐶",
    imageUrl: 'https://picsum.photos/seed/pet1/400/300',
    likes: 125,
  },
  {
    id: 2,
    author: {
      name: 'John Smith',
      avatarUrl: 'https://picsum.photos/seed/avatar2/100/100',
    },
    timestamp: '5h ago',
    content: "My cat, Mittens, has been loving her new scratching post. What are your cat's favorite toys?",
    imageUrl: 'https://picsum.photos/seed/pet2/400/300',
    likes: 88,
  },
    {
    id: 3,
    author: {
      name: 'Sarah Lee',
      avatarUrl: 'https://picsum.photos/seed/avatar3/100/100',
    },
    timestamp: '1d ago',
    content: "Enjoying a beautiful day at the park with my best friend. ❤️",
    imageUrl: 'https://picsum.photos/seed/pet5/400/300',
    likes: 210,
  },
];

export const vets = [
  {
    id: 1,
    name: 'Happy Paws Veterinary Clinic',
    rating: 4.8,
    address: '123 Animal Lane, Petville',
    phone: '555-123-4567',
  },
  {
    id: 2,
    name: 'The Pet Doctor',
    rating: 4.9,
    address: '456 Critter Street, Anytown',
    phone: '555-987-6543',
  },
  {
    id: 3,
    name: 'Downtown Animal Hospital',
    rating: 4.7,
    address: '789 Vet Road, Cityburg',
    phone: '555-555-5555',
  },
  {
    id: 4,
    name: 'Suburban Vet Care',
    rating: 4.8,
    address: '101 Paws Ave, Townsville',
    phone: '555-111-2222',
  },
];

const firstTimeOwnerQuestions = [
  { question: "What's your living situation?", type: 'multiple-choice', options: ["Apartment", "House with a yard", "Farm or large property"] },
  { question: "How active are you?", type: 'multiple-choice', options: ["Couch potato", "Occasional walks", "Active daily"] },
  { question: "How much time can you dedicate to a pet daily?", type: 'multiple-choice', options: ["Under 1 hour", "1-2 hours", "More than 2 hours"] },
  { question: "What behavioral traits are you looking for in a pet? (e.g., playful, calm, independent)", type: 'text' },
];

export const petMatcherQuestions = {
  'first-time': [
    { question: "Are you looking for a cat or a dog?", type: 'multiple-choice', options: ['Cat', 'Dog'] },
    ...firstTimeOwnerQuestions
  ],
  'owner': [
    { question: "What kind of pet do you currently have?", type: 'multiple-choice', options: ['Cat', 'Dog'] },
    { question: "What's your current pet's temperament?", type: 'text' },
    { question: "What's your current pet's energy level?", type: 'multiple-choice', options: ['Low', 'Medium', 'High'] },
    { question: "Does your current pet have any allergies or health issues? (optional)", type: 'text' },
    { question: "Are you looking for