export const mockItineraries = {
  tokyo: {
    destination: "Tokyo, Japan",
    days: 3,
    budget: "$1200",
    theme: "Cultural & Modern Explorations",
    schedule: [
      { day: 1, title: "Arrival & Shibuya", activities: ["Check into hotel in Shinjuku", "Visit the famous Shibuya Crossing & Hachiko Statue", "Dinner at an authentic Izakaya"] },
      { day: 2, title: "Traditions & Tech", activities: ["Morning visit to Senso-ji Temple", "Nakamise Shopping Street for street food", "Afternoon in Akihabara (Anime & Tech district)"] },
      { day: 3, title: "Harajuku & Departure", activities: ["Walk through the serene Meiji Shrine", "Explore vibrant Takeshita Street", "Head to Narita Airport"] },
      { day: 4, title: "Mount Fuji Day Trip", activities: ["Early bus to Kawaguchiko", "Panoramic views of Mount Fuji", "Relaxing Onsen experience"] },
      { day: 5, title: "Odaiba Entertainment", activities: ["Visit the futuristic Odaiba island", "TeamLab Planets digital art museum", "View the giant Gundam statue"] }
    ]
  },
  paris: {
    destination: "Paris, France",
    days: 3,
    budget: "$1500",
    theme: "Romance & Timeless Art",
    schedule: [
      { day: 1, title: "Eiffel & The Seine", activities: ["Check into hotel in Le Marais", "Picnic by the Eiffel Tower", "Evening Seine River Cruise"] },
      { day: 2, title: "Louvre & City Center", activities: ["Morning tour of the Louvre Museum", "Walk through the Tuileries Garden", "Dinner at a traditional French bistro"] },
      { day: 3, title: "Montmartre", activities: ["Explore the artsy Montmartre district", "Visit Sacré-Cœur Basilica", "Enjoy a high-end French bakery before departure"] },
      { day: 4, title: "Versailles Tour", activities: ["Train ride to Palace of Versailles", "Walk the Hall of Mirrors", "Explore the massive royal gardens", "Return to Paris for dinner"] },
      { day: 5, title: "Fashion & Cafes", activities: ["Shopping at Champs-Élysées", "Coffee at Café de Flore", "Evening at the Moulin Rouge"] }
    ]
  },
  bali: {
    destination: "Bali, Indonesia",
    days: 3,
    budget: "$800",
    theme: "Tropical Paradise",
    schedule: [
      { day: 1, title: "Ubud Culture", activities: ["Settle into a jungle villa", "Visit the Sacred Monkey Forest Sanctuary", "Traditional Balinese dinner"] },
      { day: 2, title: "Rice Terraces & Swings", activities: ["Morning at Tegalalang Rice Terrace", "Try the famous Bali swing", "Visit a local coffee plantation"] },
      { day: 3, title: "Seminyak Sunsets", activities: ["Head to the coastal town of Seminyak", "Relax at a beach club", "Enjoy the vibrant sunset and nightlife"] },
      { day: 4, title: "Island Hopping", activities: ["Boat ride to Nusa Penida", "Hike down to to Kelingking Beach", "Snorkeling with Manta Rays"] },
      { day: 5, title: "Waterfalls & Temples", activities: ["Visit the stunning Sekumpul Waterfall", "Explore the floating Ulun Danu Beratan Temple", "Relax in a flower bath"] }
    ]
  },
  rome: {
    destination: "Rome, Italy",
    days: 3,
    budget: "$1300",
    theme: "Ancient History",
    schedule: [
      { day: 1, title: "The Gladiators", activities: ["Guided tour of the Colosseum", "Walk through the Roman Forum", "Authentic Carbonara for dinner"] },
      { day: 2, title: "Vatican City", activities: ["Visit the Vatican Museums", "Admire the Sistine Chapel", "Explore St. Peter's Basilica"] },
      { day: 3, title: "Fountains & Piazzas", activities: ["Toss a coin in the Trevi Fountain", "Relax at the Spanish Steps", "Enjoy artisanal Italian Gelato"] },
      { day: 4, title: "Catacombs & Appian Way", activities: ["Explore the ancient catacombs", "Bike ride along the Appian Way", "Dinner in the Trastevere neighborhood"] },
      { day: 5, title: "Galleries", activities: ["Visit the Borghese Gallery", "Relax in the Villa Borghese gardens", "Shopping along Via del Corso"] }
    ]
  },
  newyork: {
    destination: "New York City, USA",
    days: 3,
    budget: "$1800",
    theme: "The City That Never Sleeps",
    schedule: [
      { day: 1, title: "Midtown Madness", activities: ["Check in near Times Square", "Top of the Rock observation deck", "Watch a Broadway show"] },
      { day: 2, title: "Downtown & Liberty", activities: ["Ferry ride to the Statue of Liberty", "Walk through Wall Street", "Visit the 9/11 Memorial"] },
      { day: 3, title: "Park & Museums", activities: ["Stroll through Central Park", "Explore the Metropolitan Museum of Art", "New York style pizza dinner"] },
      { day: 4, title: "Brooklyn Bridge", activities: ["Walk across the Brooklyn Bridge", "Explore DUMBO", "Dine at a trendy Brooklyn cafe"] },
      { day: 5, title: "High Line & Hudson", activities: ["Walk the High Line elevated park", "Visit the Vessel at Hudson Yards", "Dinner in the Meatpacking District"] }
    ]
  },
  fallback: {
    destination: "Your Custom Destination",
    days: 3,
    budget: "$1000",
    theme: "Adventure & Discovery",
    schedule: [
      { day: 1, title: "Arrival & Orientation", activities: ["Check into your accommodation", "Familiarize yourself with local transport", "Welcome dinner at a highly rated local spot"] },
      { day: 2, title: "Major Highlights", activities: ["Visit the top recommended cultural site", "Explore the downtown or central hub", "Enjoy an iconic regional activity"] },
      { day: 3, title: "Leisure & Departure", activities: ["Morning walk through a famous park or square", "Souvenir shopping", "Prepare for departure"] },
      { day: 4, title: "Hidden Gems", activities: ["Take a guided tour away from the tourist traps", "Discover local artisan streets", "Relaxed evening"] },
      { day: 5, title: "Nature & Surroundings", activities: ["Take a day trip to the nearest natural wonder", "Enjoy scenic views", "Farewell dinner"] }
    ]
  }
};
