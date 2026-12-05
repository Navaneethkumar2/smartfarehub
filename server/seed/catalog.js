/**
 * SmartFareHub — Curated Travel Catalog, Destinations, Experiences & Initial Dashboard State
 * All imagery uses curated Unsplash photography with graceful fallbacks handled in app.js
 */

window.SFH_DATA = {
  promoCodes: {
    SMART10: { code: "SMART10", label: "10% off up to ₹12,000", type: "percent", value: 10, max: 12000 },
    WINTER15: { code: "WINTER15", label: "15% Seasonal Winter Deal", type: "percent", value: 15, max: 18000 },
    FAMILY5000: { code: "FAMILY5000", label: "Flat ₹5,000 off Family Tours", type: "flat", value: 5000, max: 5000 },
    HONEYMOON12: { code: "HONEYMOON12", label: "12% off Romantic Escapes", type: "percent", value: 12, max: 15000 }
  },

  heroSlides: [
    {
      title: "Kashmir & Ladakh Alpine Trails",
      subtitle: "Snow-draped valleys, Shikara mornings & high mountain passes.",
      tag: "North India Spotlight",
      price: "₹24,999",
      pkgId: "kashmir-paradise",
      image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1600&q=80"
    },
    {
      title: "Swiss Alps & Scenic Glacier Express",
      subtitle: "Panoramic trains, Jungfraujoch peaks & lakeside Interlaken stays.",
      tag: "International Bestseller",
      price: "₹1,48,500",
      pkgId: "swiss-alps-explorer",
      image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80"
    },
    {
      title: "Kerala Backwaters & Munnar Mist",
      subtitle: "Private luxury houseboats, tea estates & spice-scented evenings.",
      tag: "South India Escape",
      price: "₹21,499",
      pkgId: "kerala-backwaters",
      image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80"
    }
  ],

  destinations: [
    {
      id: "himachal-pradesh",
      name: "Himachal Pradesh",
      country: "India",
      state: "Himachal Pradesh",
      zone: "North India",
      scope: "Domestic",
      bestTime: "Mar – Jun & Oct – Feb",
      avgBudget: "₹18,500",
      cities: ["Manali", "Shimla", "Spiti Valley", "Dharamshala", "Kasol"],
      description: "Cedar valleys, snow-capped Himalayan passes, Tibetan monasteries, and adrenaline-packed mountain adventures.",
      highlights: ["Rohtang & Atal Tunnel", "Solang Valley Paragliding", "Spiti Key Monastery", "Mall Road Heritage"],
      image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "kashmir-ladakh",
      name: "Kashmir & Ladakh",
      country: "India",
      state: "Jammu & Kashmir / Ladakh",
      zone: "North India",
      scope: "Domestic",
      bestTime: "Apr – Oct (Snow: Dec – Feb)",
      avgBudget: "₹24,999",
      cities: ["Srinagar", "Gulmarg", "Pahalgam", "Leh", "Pangong Lake"],
      description: "From floating Mughal gardens on Dal Lake to turquoise high-altitude lakes and Nubra sand dunes.",
      highlights: ["Dal Lake Shikara Ride", "Gulmarg Gondola Phase 2", "Pangong Tso Camp", "Khardung La Pass"],
      image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "rajasthan",
      name: "Royal Rajasthan",
      country: "India",
      state: "Rajasthan",
      zone: "West India",
      scope: "Domestic",
      bestTime: "Oct – Mar",
      avgBudget: "₹22,000",
      cities: ["Jaipur", "Udaipur", "Jaisalmer", "Jodhpur", "Pushkar"],
      description: "Pink sandstone palaces, shimmering desert dunes, heritage havelis, and vibrant cultural folk evenings.",
      highlights: ["Amber Fort & Hawa Mahal", "Sam Sand Dunes Desert Camp", "Lake Pichola Boat Cruise", "Mehrangarh Fort"],
      image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "goa",
      name: "Goa Coastline",
      country: "India",
      state: "Goa",
      zone: "West India",
      scope: "Domestic",
      bestTime: "Nov – Feb",
      avgBudget: "₹15,999",
      cities: ["North Goa", "South Goa", "Old Goa", "Palolem", "Panaji"],
      description: "Sun-soaked beaches, Portuguese heritage quarters, sunset cruises, spice plantations, and vibrant coastal dining.",
      highlights: ["Dudhsagar Falls Jeep Safari", "Fontainhas Heritage Walk", "Palolem Kayaking", "Sunset Mandovi Cruise"],
      image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "kerala",
      name: "Kerala",
      country: "India",
      state: "Kerala",
      zone: "South India",
      scope: "Domestic",
      bestTime: "Sep – Mar",
      avgBudget: "₹21,499",
      cities: ["Munnar", "Alleppey", "Thekkady", "Kochi", "Kovalam"],
      description: "Emerald tea hills, serene backwater canals on private houseboats, Ayurvedic spas, and wildlife reserves.",
      highlights: ["Alleppey Overnight Houseboat", "Eravikulam Tea Estates", "Periyar Boat Safari", "Fort Kochi Kathakali"],
      image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "andaman",
      name: "Andaman Islands",
      country: "India",
      state: "Andaman & Nicobar",
      zone: "South India",
      scope: "Domestic",
      bestTime: "Nov – May",
      avgBudget: "₹29,500",
      cities: ["Port Blair", "Havelock Island", "Neil Island", "Ross Island"],
      description: "Crystal-clear coral reefs, Radhanagar white sands, bioluminescent kayaking, and world-class scuba diving.",
      highlights: ["Radhanagar Beach Sunset", "Havelock Scuba Diving", "Elephant Beach Snorkeling", "Cellular Jail Light Show"],
      image: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80",
      popular: false
    },
    {
      id: "sikkim-darjeeling",
      name: "Sikkim & Darjeeling",
      country: "India",
      state: "Sikkim / West Bengal",
      zone: "East India",
      scope: "Domestic",
      bestTime: "Mar – Jun & Oct – Dec",
      avgBudget: "₹23,900",
      cities: ["Gangtok", "Lachung", "Darjeeling", "Pelling", "Kalimpong"],
      description: "Kanchenjunga sunrises, UNESCO toy trains, alpine Yumthang valley blooms, and tranquil Buddhist monasteries.",
      highlights: ["Tsomgo Glacial Lake", "Tiger Hill Sunrise", "Darjeeling Toy Train", "Nathula Pass Excursion"],
      image: "https://images.unsplash.com/photo-1622308644420-b20142dc993c?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "meghalaya",
      name: "Meghalaya & Assam",
      country: "India",
      state: "Meghalaya / Assam",
      zone: "East India",
      scope: "Domestic",
      bestTime: "Oct – May",
      avgBudget: "₹25,400",
      cities: ["Shillong", "Cherrapunji", "Dawki", "Mawlynnong", "Kaziranga"],
      description: "Living root bridges, glass-clear Umngot river waters, misty canyon waterfalls, and Kaziranga rhino safaris.",
      highlights: ["Double Decker Root Bridge", "Dawki Transparent Boating", "Nohkalikai Falls", "Kaziranga Jeep Safari"],
      image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80",
      popular: false
    },
    {
      id: "bali",
      name: "Bali, Indonesia",
      country: "Indonesia",
      state: "Bali Province",
      zone: "International",
      scope: "International",
      bestTime: "Apr – Oct",
      avgBudget: "₹54,999",
      cities: ["Ubud", "Seminyak", "Nusa Penida", "Uluwatu", "Canggu"],
      description: "Terraced emerald rice fields, cliffside sea temples, private pool villas, and island-hopping coral coves.",
      highlights: ["Nusa Penida Kelingking Cliff", "Ubud Jungle Swing", "Uluwatu Kecak Fire Dance", "Tanah Lot Sunset"],
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "switzerland",
      name: "Switzerland",
      country: "Switzerland",
      state: "Bernese Oberland & Valais",
      zone: "International",
      scope: "International",
      bestTime: "May – Sep (Ski: Dec – Mar)",
      avgBudget: "₹1,48,500",
      cities: ["Zurich", "Lucerne", "Interlaken", "Zermatt", "Geneva"],
      description: "Iconic alpine rail journeys, glacial peaks of Jungfraujoch & Mt. Titlis, turquoise lakes, and storybook villages.",
      highlights: ["Jungfraujoch Top of Europe", "Mt. Titlis Rotair Cable Car", "Lake Lucerne Cruise", "Matterhorn Glacier Paradise"],
      image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "vietnam",
      name: "Vietnam Discovery",
      country: "Vietnam",
      state: "Hanoi, Da Nang & Ho Chi Minh",
      zone: "International",
      scope: "International",
      bestTime: "Feb – Apr & Oct – Dec",
      avgBudget: "₹52,999",
      cities: ["Hanoi", "Ha Long Bay", "Da Nang", "Hoi An", "Phu Quoc"],
      description: "Limestone karsts of Ha Long Bay, lantern-lit Hoi An streets, Ba Na Hills Golden Bridge, and bold street flavors.",
      highlights: ["Ha Long Bay Luxury Cruise", "Golden Hand Bridge", "Hoi An Lantern Boat", "Cu Chi Tunnels Tour"],
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=80",
      popular: true
    },
    {
      id: "dubai",
      name: "Dubai & Abu Dhabi",
      country: "UAE",
      state: "Dubai / Abu Dhabi",
      zone: "International",
      scope: "International",
      bestTime: "Nov – Mar",
      avgBudget: "₹48,999",
      cities: ["Dubai Marina", "Downtown Dubai", "Palm Jumeirah", "Abu Dhabi"],
      description: "Futuristic skylines, luxury desert dune safaris, theme parks, marina yacht cruises, and grand cultural landmarks.",
      highlights: ["Burj Khalifa 124th Floor", "Premium Desert Safari & BBQ", "Marina Dhow Dinner Cruise", "Sheikh Zayed Grand Mosque"],
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
      popular: true
    }
  ],

  packages: [
    {
      id: "kashmir-paradise",
      title: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam",
      destinationId: "kashmir-ladakh",
      destinationName: "Kashmir, India",
      zone: "North India",
      scope: "Domestic",
      category: "Family",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 24999,
      oldPrice: 31500,
      discount: "21% OFF",
      rating: 4.9,
      reviewCount: 418,
      hotelStars: 4,
      featured: true,
      trending: true,
      availableDates: ["12 Dec 2026", "24 Dec 2026", "08 Jan 2027", "19 Jan 2027"],
      placesCovered: ["Srinagar", "Dal Lake", "Sonamarg", "Gulmarg", "Pahalgam"],
      highlights: [
        "1 Night stay in Deluxe Heritage Houseboat on Dal Lake",
        "Shikara sunset cruise through floating lotus gardens",
        "Gulmarg Gondola Cable Car ride up to Apharwat",
        "Private Innova Crysta with experienced hill driver"
      ],
      inclusions: [
        "5 Nights accommodation (4★ Resorts + Deluxe Houseboat)",
        "Daily buffet breakfast & 5 gourmet Kashmiri dinners",
        "All airport pickups, drops & sightseeing in private SUV",
        "1-hour Shikara ride & Mughal Gardens entry permits",
        "24/7 SmartFareHub On-Trip Concierge support"
      ],
      exclusions: [
        "Airfare / Train tickets (can be added at checkout)",
        "Gulmarg Gondola Phase 2 & Pony rides",
        "Personal winter gear rentals & lunch",
        "GST 5% & travel insurance"
      ],
      hotels: {
        standard: { name: "Hotel Pine Spring / Similar (3★)", delta: 0, room: "Deluxe Mountain View", meals: "Breakfast & Dinner" },
        premium: { name: "Vivanta Dal View / Khyber Wing (4★)", delta: 6500, room: "Executive Lake Facing", meals: "Breakfast & Dinner" },
        luxury: { name: "The LaLiT Grand Palace / Khyber Resort (5★)", delta: 16500, room: "Heritage Suite", meals: "All Meals Included" }
      },
      transport: "Private AC Innova Crysta / Tempo Traveller for groups, Srinagar Airport (SXR) VIP Meet & Greet.",
      images: [
        "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrival in Srinagar & Dal Lake Shikara Cruise", stay: "Srinagar Houseboat", meals: "Dinner", details: "Arrive at Srinagar Airport, transfer to your hand-carved cedar houseboat. Enjoy Kashmiri Kahwa on the deck followed by an evening Shikara glide across Dal Lake." },
        { day: 2, title: "Srinagar to Sonamarg Meadow Excursion", stay: "Srinagar Hotel", meals: "Breakfast & Dinner", details: "Drive along the Sindh River to Sonamarg ('Meadow of Gold'). Optional pony ride to Thajiwas Glacier before returning to Srinagar." },
        { day: 3, title: "Gulmarg Gondola & Snow Valley", stay: "Gulmarg Resort", meals: "Breakfast & Dinner", details: "Ascend into the pine-clad slopes of Gulmarg. Ride one of the world's highest cable cars for panoramic Nanga Parbat views." },
        { day: 4, title: "Gulmarg to Pahalgam via Saffron Fields", stay: "Pahalgam", meals: "Breakfast & Dinner", details: "Visit Pampore saffron fields and Avantipura ruins en route to Pahalgam, nestled beside the rushing Lidder River." },
        { day: 5, title: "Betaab Valley, Aru & Return to Srinagar", stay: "Srinagar", meals: "Breakfast & Dinner", details: "Explore Aru and Betaab valleys surrounded by snow peaks, then return to Srinagar for Mughal Gardens & Pashmina shopping." },
        { day: 6, title: "Departure from Srinagar", stay: "Check-out", meals: "Breakfast", details: "Relaxed breakfast overlooking the Zabarwan hills followed by drop-off at Srinagar Airport." }
      ],
      reviews: [
        { author: "Rohan & Meera Kapoor", city: "Mumbai", date: "Oct 2026", rating: 5, comment: "SmartFareHub handled our houseboat upgrade and private Innova flawlessly. The driver knew every hidden viewpoint in Pahalgam!" },
        { author: "Ananya Deshmukh", city: "Pune", date: "Sep 2026", rating: 5, comment: "Seamless booking and transparent pricing. Traveling with parents was stress-free thanks to their concierge." }
      ]
    },
    {
      id: "kerala-backwaters",
      title: "Kerala Backwaters, Munnar Tea Hills & Houseboat",
      destinationId: "kerala",
      destinationName: "Kerala, India",
      zone: "South India",
      scope: "Domestic",
      category: "Honeymoon",
      days: 5,
      nights: 4,
      durationLabel: "5 Days / 4 Nights",
      price: 21499,
      oldPrice: 27999,
      discount: "23% OFF",
      rating: 4.8,
      reviewCount: 356,
      hotelStars: 4,
      featured: true,
      trending: true,
      availableDates: ["05 Dec 2026", "18 Dec 2026", "10 Jan 2027", "02 Feb 2027"],
      placesCovered: ["Kochi", "Munnar", "Thekkady", "Alleppey"],
      highlights: [
        "Private AC Deluxe Houseboat with onboard chef in Alleppey",
        "Misty Munnar tea plantation walk & Eravikulam National Park",
        "Candlelight honeymoon flower-bed & cake setup included",
        "Periyar wildlife lake cruise in Thekkady"
      ],
      inclusions: [
        "3 Nights 4★ hill/spice resorts + 1 Night Private Houseboat",
        "All meals on the Alleppey houseboat + daily hotel breakfast",
        "Private AC Sedan/SUV from Kochi Airport",
        "Kathakali cultural show tickets in Thekkady"
      ],
      exclusions: [
        "Flight / Train fare to Kochi",
        "Ayurvedic spa therapies & park camera fees",
        "Personal expenses & GST 5%"
      ],
      hotels: {
        standard: { name: "Tea County / Sterling Munnar (3★)", delta: 0, room: "Valley View Room", meals: "Breakfast Only" },
        premium: { name: "Fragrant Nature Munnar & Spice Village (4★)", delta: 5500, room: "Luxury Plantation Suite", meals: "Breakfast & Dinner" },
        luxury: { name: "Blanket Hotel & Spa + Luxury Cruise (5★)", delta: 14900, room: "Honeymoon Jacuzzi Suite", meals: "All Meals Included" }
      },
      transport: "Private AC Etios / Innova from Cochin International Airport (COK) with English-speaking chauffeur.",
      images: [
        "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Kochi Arrival to Munnar Waterfalls", stay: "Munnar", meals: "Welcome Drink", details: "Drive past Cheeyappara & Valara waterfalls into the rolling emerald tea estates of Munnar." },
        { day: 2, title: "Munnar Peaks, Mattupetty & Tea Museum", stay: "Munnar", meals: "Breakfast", details: "Explore Eravikulam National Park, Echo Point, Kundala Lake, and artisanal tea tasting." },
        { day: 3, title: "Thekkady Spice Plantations & Periyar Lake", stay: "Thekkady", meals: "Breakfast", details: "Guided cardamom & pepper plantation walk followed by Periyar Lake boating and Kathakali evening." },
        { day: 4, title: "Alleppey Private Houseboat Cruise", stay: "Alleppey Houseboat", meals: "B, L & Dinner", details: "Board your private kettuvallam houseboat at noon. Glide past paddy fields & coconut lagoons with freshly cooked Kerala meals." },
        { day: 5, title: "Fort Kochi Heritage & Departure", stay: "Check-out", meals: "Breakfast", details: "Morning disembarkation, brief Fort Kochi Chinese Fishing Nets stop, and airport drop." }
      ],
      reviews: [
        { author: "Siddharth & Priya", city: "Bengaluru", date: "Nov 2026", rating: 5, comment: "The houseboat chef made unforgettable Karimeen Pollichathu. Best honeymoon curation ever!" }
      ]
    },
    {
      id: "swiss-alps-explorer",
      title: "Grand Swiss Alps, Jungfraujoch & Lake Lucerne",
      destinationId: "switzerland",
      destinationName: "Switzerland, Europe",
      zone: "International",
      scope: "International",
      category: "Group",
      days: 7,
      nights: 6,
      durationLabel: "7 Days / 6 Nights",
      price: 148500,
      oldPrice: 175000,
      discount: "15% OFF",
      rating: 4.9,
      reviewCount: 289,
      hotelStars: 4,
      featured: true,
      trending: true,
      availableDates: ["15 Dec 2026", "14 Jan 2027", "22 Mar 2027", "18 Apr 2027"],
      placesCovered: ["Zurich", "Lucerne", "Mt. Titlis", "Interlaken", "Jungfraujoch", "Zermatt"],
      highlights: [
        "7-Day Swiss Travel Pass (unlimited trains, buses & lake boats)",
        "Jungfraujoch — Top of Europe Eiger Express excursion",
        "Mt. Titlis Rotair 360° cable car & Cliff Walk",
        "Indian & Continental breakfast + curated dinners"
      ],
      inclusions: [
        "6 Nights at 4★ centrally located Swiss hotels",
        "Swiss Travel Pass 2nd Class (upgradeable to 1st Class)",
        "Jungfraujoch, Mt. Titlis & Rhine Falls tickets",
        "Schengen Visa assistance & travel insurance guidance"
      ],
      exclusions: [
        "International return airfare (optional add-on)",
        "Schengen Visa embassy fee",
        "Lunches & city tourist taxes (approx. CHF 4/night)"
      ],
      hotels: {
        standard: { name: "Ibis Styles / Holiday Inn Express (3★)", delta: 0, room: "Standard Twin", meals: "Breakfast" },
        premium: { name: "Hotel Astoria Lucerne / Stella Interlaken (4★)", delta: 18500, room: "Alpine Balcony Room", meals: "Breakfast & Dinner" },
        luxury: { name: "Victoria-Jungfrau Grand Hotel (5★)", delta: 48000, room: "Jungfrau Panorama Suite", meals: "Half Board" }
      },
      transport: "Swiss Federal Railways (SBB) Scenic Trains + GoldenPass Express + Lake Boats.",
      images: [
        "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Zurich & Rhine Falls Boat Ride", stay: "Zurich", meals: "Dinner", details: "Land in Zurich, activate your Swiss Travel Pass, and witness Europe's largest waterfall at Schaffhausen." },
        { day: 2, title: "Lucerne Old Town & Lake Cruise", stay: "Lucerne", meals: "Breakfast & Dinner", details: "Walk the medieval Chapel Bridge, visit the Lion Monument, and enjoy a panoramic cruise on Lake Lucerne." },
        { day: 3, title: "Mt. Titlis Ice Flyer & Engelberg", stay: "Lucerne", meals: "Breakfast & Dinner", details: "Ride the rotating Titlis Rotair gondola to 3,020m, walk the suspension bridge, and explore the Glacier Cave." },
        { day: 4, title: "Lucerne–Interlaken Express to Bernese Oberland", stay: "Interlaken", meals: "Breakfast & Dinner", details: "Board the panoramic Lucerne-Interlaken train past turquoise alpine lakes to Interlaken." },
        { day: 5, title: "Jungfraujoch — Top of Europe", stay: "Interlaken", meals: "Breakfast & Dinner", details: "Ascend via Eiger Express tricable gondola to 3,454m, Ice Palace, and Sphinx Observatory." },
        { day: 6, title: "Zermatt Car-Free Village & Matterhorn Views", stay: "Zurich", meals: "Breakfast & Dinner", details: "Day trip to iconic Zermatt beneath the Matterhorn pyramid before returning to Zurich." },
        { day: 7, title: "Lindt Home of Chocolate & Departure", stay: "Check-out", meals: "Breakfast", details: "Morning chocolate tasting at Lindt Kilchberg before direct train transfer to Zurich Airport." }
      ],
      reviews: [
        { author: "Vikramaditya Mehta", city: "New Delhi", date: "Oct 2026", rating: 5, comment: "Everything from visa checklist to Swiss Pass QR codes lived right inside my SmartFareHub dashboard. Zero hassle!" }
      ]
    },
    {
      id: "ladakh-adventure-expedition",
      title: "Leh Ladakh Expedition: Pangong, Nubra & Khardung La",
      destinationId: "kashmir-ladakh",
      destinationName: "Ladakh, India",
      zone: "North India",
      scope: "Domestic",
      category: "Adventure",
      days: 7,
      nights: 6,
      durationLabel: "7 Days / 6 Nights",
      price: 27499,
      oldPrice: 34000,
      discount: "19% OFF",
      rating: 4.9,
      reviewCount: 512,
      hotelStars: 3,
      featured: true,
      trending: true,
      availableDates: ["10 May 2027", "24 May 2027", "07 Jun 2027", "21 Jun 2027"],
      placesCovered: ["Leh", "Sham Valley", "Khardung La", "Nubra Valley", "Turtuk", "Pangong Lake"],
      highlights: [
        "Cross Khardung La (17,982 ft) in 4x4 SUV or Royal Enfield 411cc",
        "Luxury glamping beside Pangong Tso under Milky Way skies",
        "Bactrian double-hump camel safari at Hunder sand dunes",
        "Oxygen cylinder & medical backup vehicle included"
      ],
      inclusions: [
        "6 Nights Boutique Hotels & Swiss Luxury Camps",
        "Daily Breakfast & Dinner + Inner Line Permits",
        "Backup SUV / Oxygen support & experienced road captain",
        "Leh Airport pickup & drop"
      ],
      exclusions: [
        "Flights to/from Leh",
        "Fuel charges (for self-ride bike variant)",
        "Monastery entry fees & GST 5%"
      ],
      hotels: {
        standard: { name: "Ladakh Sarai / Deluxe Camp (3★)", delta: 0, room: "Heated Deluxe Tent", meals: "Breakfast & Dinner" },
        premium: { name: "The Indus Valley / Stone Hedge Nubra (4★)", delta: 7800, room: "Panoramic Suite", meals: "Breakfast & Dinner" },
        luxury: { name: "The Grand Dragon Ladakh & Chamba Camp (5★)", delta: 21000, room: "Luxury Cottage", meals: "All Meals" }
      },
      transport: "Choice of Private Xylo/Innova SUV or Guided Royal Enfield Himalayan 450 convoy.",
      images: [
        "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Leh & Acclimatization Walk", stay: "Leh", meals: "Dinner", details: "Gentle rest day in Leh with ginger-lemon tea and evening visit to Shanti Stupa sunset point." },
        { day: 2, title: "Sham Valley, Magnetic Hill & Sangam", stay: "Leh", meals: "Breakfast & Dinner", details: "Explore Hall of Fame, Pathar Sahib Gurudwara, Magnetic Hill, and Indus-Zanskar confluence." },
        { day: 3, title: "Leh to Nubra Valley via Khardung La", stay: "Nubra Valley", meals: "Breakfast & Dinner", details: "Drive over Khardung La pass into Nubra Valley. Visit Diskit Maitreya Buddha & Hunder dunes." },
        { day: 4, title: "Turtuk Heritage Village Day Trip", stay: "Nubra Valley", meals: "Breakfast & Dinner", details: "Visit India's northernmost Balti village of Turtuk surrounded by apricot orchards." },
        { day: 5, title: "Shyok River Route to Pangong Lake", stay: "Pangong Camp", meals: "Breakfast & Dinner", details: "Scenic riverside drive to ever-changing turquoise Pangong Tso. Stargazing camp night." },
        { day: 6, title: "Pangong Sunrise & Chang La to Leh", stay: "Leh", meals: "Breakfast & Dinner", details: "Catch sunrise over Pangong, visit Thiksey Monastery, and shop at Leh Tibetan Market." },
        { day: 7, title: "Departure from Kushok Bakula Airport", stay: "Check-out", meals: "Breakfast", details: "Early morning transfer to Leh Airport for your onward flight." }
      ],
      reviews: [
        { author: "Kabir Singhania", city: "Hyderabad", date: "Aug 2026", rating: 5, comment: "The Thrillophilia-grade road support + luxury Pangong camps made this trip unforgettable." }
      ]
    },
    {
      id: "bali-tropical-luxury",
      title: "Bali Bliss: Ubud Pool Villa, Nusa Penida & Seminyak",
      destinationId: "bali",
      destinationName: "Bali, Indonesia",
      zone: "International",
      scope: "International",
      category: "Honeymoon",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 54999,
      oldPrice: 68500,
      discount: "20% OFF",
      rating: 4.8,
      reviewCount: 394,
      hotelStars: 4,
      featured: true,
      trending: false,
      availableDates: ["11 Dec 2026", "26 Dec 2026", "14 Jan 2027", "12 Feb 2027"],
      placesCovered: ["Ubud", "Kintamani", "Nusa Penida", "Uluwatu", "Seminyak"],
      highlights: [
        "2 Nights Private Pool Villa in Ubud Rainforest",
        "Nusa Penida West Island speedboat tour with lunch",
        "Ubud Jungle Swing & Tegalalang Rice Terrace pass",
        "Floating Breakfast & Balinese Couple Spa included"
      ],
      inclusions: [
        "3 Nights Seminyak 4★ Beach Resort + 2 Nights Ubud Pool Villa",
        "Daily Breakfast + Floating Breakfast experience",
        "Private AC Toyota Avanza for all transfers & tours",
        "Indonesian SIM card + English-speaking driver-guide"
      ],
      exclusions: [
        "Return international flights",
        "Bali Visa on Arrival (approx. IDR 500,000)",
        "Personal water sports & GST 5%"
      ],
      hotels: {
        standard: { name: "Sense Sunset Seminyak + Ubud Villa (4★)", delta: 0, room: "One Bedroom Pool Villa", meals: "Breakfast" },
        premium: { name: "Alila Seminyak / Royal Pita Maha (4.5★)", delta: 12500, room: "Ocean / Valley Villa", meals: "Breakfast & Spa" },
        luxury: { name: "W Bali Seminyak & Four Seasons Sayan (5★)", delta: 34000, room: "Private Plunge Suite", meals: "Half Board" }
      },
      transport: "Private AC Toyota Avanza + Fast Speedboat transfers to Nusa Penida.",
      images: [
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Denpasar & Seminyak Sunset", stay: "Seminyak", meals: "Welcome Drink", details: "Airport welcome with flower garland, transfer to Seminyak resort, evening beach club stroll." },
        { day: 2, title: "Nusa Penida Cliff & Crystal Bay Speedboat", stay: "Seminyak", meals: "Breakfast & Lunch", details: "Full-day speedboat excursion to Kelingking Beach, Broken Beach, Angel's Billabong & Crystal Bay." },
        { day: 3, title: "Uluwatu Cliff Temple & Kecak Fire Dance", stay: "Seminyak", meals: "Breakfast", details: "Optional Benoa water sports followed by dramatic Uluwatu cliff sunset & Jimbaran seafood dinner." },
        { day: 4, title: "Transfer to Ubud Private Pool Villa & Swing", stay: "Ubud", meals: "Breakfast", details: "Visit Tegenungan Waterfall, Tegalalang Rice Terraces, and soar over the jungle on the Bali Swing." },
        { day: 5, title: "Floating Breakfast, Kintamani Volcano & Spa", stay: "Ubud", meals: "Breakfast", details: "Start with floating breakfast in your private pool, view Mount Batur, and unwind with 60-min Balinese massage." },
        { day: 6, title: "Ubud Art Market & Departure", stay: "Check-out", meals: "Breakfast", details: "Souvenir shopping at Ubud Market before private transfer to Ngurah Rai Airport." }
      ],
      reviews: [
        { author: "Neha & Aarav Joshi", city: "Ahmedabad", date: "Oct 2026", rating: 5, comment: "Private pool villa in Ubud looked straight out of a magazine. Smooth pickup at Denpasar!" }
      ]
    },
    {
      id: "rajasthan-royal-heritage",
      title: "Royal Rajasthan: Jaipur, Jodhpur & Udaipur Palaces",
      destinationId: "rajasthan",
      destinationName: "Rajasthan, India",
      zone: "West India",
      scope: "Domestic",
      category: "Family",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 22999,
      oldPrice: 28500,
      discount: "19% OFF",
      rating: 4.8,
      reviewCount: 274,
      hotelStars: 4,
      featured: false,
      trending: true,
      availableDates: ["06 Dec 2026", "20 Dec 2026", "09 Jan 2027", "23 Jan 2027"],
      placesCovered: ["Jaipur", "Pushkar", "Jodhpur", "Ranakpur", "Udaipur"],
      highlights: [
        "Stay in restored Heritage Havelis with courtyard dining",
        "Sunset boat ride on Udaipur's Lake Pichola",
        "Chokhi Dhani traditional Rajasthani cultural dinner",
        "Private AC Sedan/SUV with monument guide"
      ],
      inclusions: [
        "5 Nights Heritage 4★ Haveli Stays",
        "Daily Breakfast & 2 Heritage Dinners",
        "Private AC Chauffeur Car throughout",
        "Lake Pichola shared sunset cruise"
      ],
      exclusions: [
        "Flights / Train tickets",
        "Monument camera/entry tickets",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Alsisar Haveli / Zone by The Park (3.5★)", delta: 0, room: "Heritage Classic", meals: "Breakfast" },
        premium: { name: "Samode Haveli / Fateh Garh (4★)", delta: 7000, room: "Royal Courtyard Room", meals: "Breakfast & Dinner" },
        luxury: { name: "Rambagh / Taj Lake Palace Partner (5★)", delta: 29000, room: "Palace Luxury Suite", meals: "All Meals" }
      },
      transport: "Private AC Dzire/Innova Crysta from Jaipur Arrival to Udaipur Departure.",
      images: [
        "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Jaipur Arrival & Chokhi Dhani Cultural Night", stay: "Jaipur", meals: "Dinner", details: "Arrive in the Pink City, check in to your heritage hotel, and enjoy Rajasthani folk music & thali dinner." },
        { day: 2, title: "Amber Fort, Hawa Mahal & City Palace", stay: "Jaipur", meals: "Breakfast", details: "Full-day guided tour of Amber Fort, Jal Mahal, Jantar Mantar observatory, and Bapu Bazaar." },
        { day: 3, title: "Pushkar Brahma Temple to Blue City Jodhpur", stay: "Jodhpur", meals: "Breakfast", details: "Drive via sacred Pushkar Lake to Jodhpur. Evening stroll around Clock Tower spice market." },
        { day: 4, title: "Mehrangarh Fort & Drive to Udaipur", stay: "Udaipur", meals: "Breakfast", details: "Explore towering Mehrangarh Fort, then drive through Aravalli hills stopping at Ranakpur Jain Temple." },
        { day: 5, title: "Udaipur City Palace & Lake Pichola Cruise", stay: "Udaipur", meals: "Breakfast & Dinner", details: "Tour the grand City Palace, Saheliyon Ki Bari, and take a golden-hour boat cruise on Lake Pichola." },
        { day: 6, title: "Udaipur Departure", stay: "Check-out", meals: "Breakfast", details: "Drop-off at Maharana Pratap Airport or Udaipur Railway Station." }
      ],
      reviews: [
        { author: "Dr. Suresh Iyer", city: "Chennai", date: "Nov 2026", rating: 4.8, comment: "Great family pacing—neither rushed nor tiring for our senior parents." }
      ]
    },
    {
      id: "sikkim-darjeeling-himalaya",
      title: "Sikkim & Darjeeling: Gangtok, Tsomgo & Tiger Hill",
      destinationId: "sikkim-darjeeling",
      destinationName: "Sikkim & Darjeeling, India",
      zone: "East India",
      scope: "Domestic",
      category: "Group",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 23900,
      oldPrice: 29000,
      discount: "18% OFF",
      rating: 4.7,
      reviewCount: 198,
      hotelStars: 4,
      featured: false,
      trending: false,
      availableDates: ["14 Dec 2026", "28 Dec 2026", "15 Feb 2027", "12 Mar 2027"],
      placesCovered: ["Bagdogra", "Gangtok", "Tsomgo Lake", "Baba Mandir", "Darjeeling"],
      highlights: [
        "Sunrise over Mt. Kanchenjunga from Tiger Hill",
        "Himalayan UNESCO Toy Train Joy Ride in Darjeeling",
        "Tsomgo Glacial Lake & Yak ride excursion",
        "MG Marg pedestrian boulevard stay in Gangtok"
      ],
      inclusions: [
        "5 Nights Mountain View Hotels",
        "Daily Breakfast & Dinner",
        "Private Innova / Xylo for Sikkim & Darjeeling hills",
        "Protected Area Permits for Tsomgo Lake"
      ],
      exclusions: [
        "Airfare to Bagdogra (IXB)",
        "Nathula Pass additional permit fee",
        "Toy Train ticket (optional ₹1,600) & GST 5%"
      ],
      hotels: {
        standard: { name: "Summit Norling / Cedar Inn (3★)", delta: 0, room: "Deluxe Hill Room", meals: "Breakfast & Dinner" },
        premium: { name: "Mayfair Spa Resort / Elgin Darjeeling (4★)", delta: 8500, room: "Heritage Cottage", meals: "Breakfast & Dinner" },
        luxury: { name: "Mayfair Himalayan Spa & Windamere (5★)", delta: 19000, room: "Imperial Suite", meals: "All Meals" }
      },
      transport: "Private Xylo / Innova dedicated for mountain curves from IXB Airport.",
      images: [
        "https://images.unsplash.com/photo-1622308644420-b20142dc993c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Bagdogra Arrival to Gangtok", stay: "Gangtok", meals: "Dinner", details: "Scenic drive beside the emerald Teesta River up to Gangtok. Evening stroll at vibrant MG Marg." },
        { day: 2, title: "Tsomgo Lake & Baba Harbhajan Mandir", stay: "Gangtok", meals: "Breakfast & Dinner", details: "High-altitude excursion to frozen/glacial Tsomgo Lake (12,310 ft) with optional Nathula Pass." },
        { day: 3, title: "Gangtok Monasteries & Tashi Viewpoint", stay: "Gangtok", meals: "Breakfast & Dinner", details: "Visit Rumtek Monastery, Do Drul Chorten, Flower Exhibition Centre & Banjhakri Falls." },
        { day: 4, title: "Drive to Darjeeling via Peshok Tea Gardens", stay: "Darjeeling", meals: "Breakfast & Dinner", details: "Cross lush tea slopes into colonial Darjeeling. Evening visit to Observatory Hill & Chowrasta." },
        { day: 5, title: "Tiger Hill Sunrise, Batasia Loop & Zoo", stay: "Darjeeling", meals: "Breakfast & Dinner", details: "4:00 AM sunrise over Kanchenjunga, Ghoom Monastery, Batasia Loop & Himalayan Mountaineering Institute." },
        { day: 6, title: "Mirik Lake & Bagdogra Departure", stay: "Check-out", meals: "Breakfast", details: "Scenic return via Mirik pine lake to Bagdogra Airport." }
      ],
      reviews: [
        { author: "Rituparna Sen", city: "Kolkata", date: "Oct 2026", rating: 5, comment: "Clear morning view of Kanchenjunga and super clean boutique stays!" }
      ]
    },
    {
      id: "vietnam-classic-discovery",
      title: "Vietnam Explorer: Hanoi, Ha Long Cruise & Da Nang",
      destinationId: "vietnam",
      destinationName: "Vietnam, Southeast Asia",
      zone: "International",
      scope: "International",
      category: "Adventure",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 52999,
      oldPrice: 64000,
      discount: "17% OFF",
      rating: 4.9,
      reviewCount: 312,
      hotelStars: 4,
      featured: true,
      trending: true,
      availableDates: ["10 Dec 2026", "22 Dec 2026", "11 Jan 2027", "05 Feb 2027"],
      placesCovered: ["Hanoi", "Ha Long Bay", "Da Nang", "Ba Na Hills", "Hoi An"],
      highlights: [
        "Overnight 5★ Balcony Cruise in UNESCO Ha Long Bay",
        "Ba Na Hills Cable Car & iconic Golden Hand Bridge",
        "Hoi An Coconut Basket Boat & Lantern Night",
        "Domestic Hanoi–Da Nang flight included"
      ],
      inclusions: [
        "4 Nights 4★ Boutique Hotels + 1 Night 5★ Ha Long Cruise",
        "Domestic flight (Hanoi to Da Nang) with 20kg baggage",
        "Daily Breakfast + Cruise Lunch & Seafood Dinner",
        "All airport transfers & English-speaking guide"
      ],
      exclusions: [
        "India–Vietnam international flights",
        "Vietnam E-Visa fee (USD 25)",
        "Personal expenses & GST 5%"
      ],
      hotels: {
        standard: { name: "La Siesta Hanoi + Chicland Da Nang (4★)", delta: 0, room: "City Deluxe", meals: "Breakfast" },
        premium: { name: "Peridot Grand + Hyatt Regency Da Nang (4.5★)", delta: 11000, room: "Ocean / Balcony Room", meals: "Breakfast & Cruise" },
        luxury: { name: "Sofitel Legend Metropole + InterContinental (5★)", delta: 31000, room: "Heritage Suite", meals: "Half Board" }
      },
      transport: "Private AC Limousine Van + Domestic VietJet/Vietnam Airlines Flight + 5★ Cruise.",
      images: [
        "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1504457047772-27faf1c00561?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Hanoi, Train Street & Old Quarter", stay: "Hanoi", meals: "Welcome Drink", details: "Airport pickup, explore Hoan Kiem Lake, Train Street egg coffee, and vibrant night market." },
        { day: 2, title: "Ha Long Bay Overnight Cruise & Kayaking", stay: "5★ Cruise Cabin", meals: "B, L & Dinner", details: "Sail past 1,600 limestone islands, kayak through Luon Cave, enjoy sunset Tai Chi & squid fishing." },
        { day: 3, title: "Morning Cruise & Fly to Da Nang", stay: "Da Nang", meals: "Breakfast & Brunch", details: "Visit Sung Sot Cave, disembark, and catch afternoon flight to coastal Da Nang." },
        { day: 4, title: "Ba Na Hills & Golden Hand Bridge", stay: "Da Nang", meals: "Breakfast & Buffet Lunch", details: "Ride the record-breaking cable car to French Village and walk across the giant stone hands bridge." },
        { day: 5, title: "Coconut Forest & Lantern-Lit Hoi An", stay: "Da Nang", meals: "Breakfast", details: "Spinning bamboo basket boat ride in Cam Thanh followed by lantern boat release in Hoi An Ancient Town." },
        { day: 6, title: "Marble Mountains & Departure", stay: "Check-out", meals: "Breakfast", details: "Morning visit to Marble Mountains caves before transfer to Da Nang International Airport." }
      ],
      reviews: [
        { author: "Arjun Nair", city: "Kochi", date: "Nov 2026", rating: 5, comment: "Including the domestic flight and Ha Long balcony cabin made it unbeatable value." }
      ]
    },
    {
      id: "goa-beach-retreat",
      title: "Goa Sun, Heritage & Island Adventure",
      destinationId: "goa",
      destinationName: "Goa, India",
      zone: "West India",
      scope: "Domestic",
      category: "Weekend",
      days: 4,
      nights: 3,
      durationLabel: "4 Days / 3 Nights",
      price: 15999,
      oldPrice: 20500,
      discount: "22% OFF",
      rating: 4.7,
      reviewCount: 445,
      hotelStars: 4,
      featured: false,
      trending: false,
      availableDates: ["04 Dec 2026", "18 Dec 2026", "08 Jan 2027", "22 Jan 2027"],
      placesCovered: ["Calangute", "Aguada Fort", "Fontainhas", "Palolem", "Old Goa"],
      highlights: [
        "North & South Goa guided sightseeing in AC cab",
        "Fontainhas Latin Quarter heritage walk & café tasting",
        "Grand Island snorkeling & dolphin spotting cruise",
        "Complimentary airport/station transfers"
      ],
      inclusions: [
        "3 Nights 4★ Beachfront Resort near Baga/Colva",
        "Daily Buffet Breakfast",
        "Grand Island Boat Trip with BBQ Lunch",
        "Private Airport/Madgaon transfers"
      ],
      exclusions: [
        "Flights / Train tickets",
        "Water sports beyond snorkeling",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Hard Rock Hotel / Resort Terra (4★)", delta: 0, room: "Poolside Studio", meals: "Breakfast" },
        premium: { name: "Taj Fort Aguada / Novotel Dona Sylvia (4.5★)", delta: 8500, room: "Sea View Cottage", meals: "Breakfast & Dinner" },
        luxury: { name: "W Goa / Alila Diwa (5★)", delta: 19500, room: "Spectacular Villa", meals: "Half Board" }
      },
      transport: "Private AC Sedan transfers + shared luxury catamaran for Grand Island.",
      images: [
        "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Goa & North Beach Sunset", stay: "North Goa", meals: "Welcome Drink", details: "Check in to your coastal resort, unwind by the pool, and catch sunset at Anjuna or Vagator cliff." },
        { day: 2, title: "Grand Island Dolphin Cruise & Snorkeling", stay: "North Goa", meals: "Breakfast & BBQ Lunch", details: "Set sail at 8:30 AM for dolphin spotting, coral snorkeling, and beach BBQ lunch." },
        { day: 3, title: "Old Goa Basilicas, Fontainhas & South Beaches", stay: "North Goa", meals: "Breakfast", details: "Explore UNESCO churches, colorful Panaji alleys, and serene South Goa bays." },
        { day: 4, title: "Leisure Morning & Departure", stay: "Check-out", meals: "Breakfast", details: "Pick up cashew souvenirs before drop-off at Mopa / Dabolim Airport." }
      ],
      reviews: [
        { author: "Sneha Kulkarni", city: "Bengaluru", date: "Oct 2026", rating: 4.7, comment: "Loved the Fontainhas heritage walk—something beyond the usual tourist Goa!" }
      ]
    },
    {
      id: "dubai-glitz-desert",
      title: "Dubai Skyline, Desert Safari & Abu Dhabi",
      destinationId: "dubai",
      destinationName: "Dubai, UAE",
      zone: "International",
      scope: "International",
      category: "Family",
      days: 5,
      nights: 4,
      durationLabel: "5 Days / 4 Nights",
      price: 48999,
      oldPrice: 59000,
      discount: "17% OFF",
      rating: 4.8,
      reviewCount: 378,
      hotelStars: 4,
      featured: false,
      trending: true,
      availableDates: ["09 Dec 2026", "23 Dec 2026", "16 Jan 2027", "06 Feb 2027"],
      placesCovered: ["Downtown Dubai", "Dubai Marina", "Red Dunes Desert", "Abu Dhabi"],
      highlights: [
        "Burj Khalifa 124th & 125th Floor + Dubai Fountain",
        "Premium Red Dunes 4x4 Safari with Belly Dance & BBQ",
        "Dubai Marina Luxury Dhow Dinner Cruise",
        "Abu Dhabi Grand Mosque & Ferrari World photo stop"
      ],
      inclusions: [
        "4 Nights 4★ Hotel near Metro / Downtown",
        "Daily Buffet Breakfast + 2 Special Dinners",
        "UAE 30-Day Tourist Visa + OK to Board assistance",
        "Return Dubai Airport private transfers"
      ],
      exclusions: [
        "Return flights to DXB",
        "Tourism Dirham tax (AED 15/room/night)",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Citymax Bur Dubai / Rove Downtown (3.5★)", delta: 0, room: "Rover Room", meals: "Breakfast" },
        premium: { name: "JW Marriott Marquis / Hilton Al Habtoor (4.5★)", delta: 12000, room: "Skyline Deluxe", meals: "Breakfast & Dinner" },
        luxury: { name: "Atlantis The Palm / Address Downtown (5★)", delta: 38000, room: "Palm / Burj View", meals: "Half Board" }
      },
      transport: "Private Airport Transfers + 4x4 Land Cruiser Desert Safari + Luxury Coach Tours.",
      images: [
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Arrive Dubai & Marina Dhow Dinner Cruise", stay: "Dubai", meals: "Dinner", details: "Seamless DXB airport pickup, hotel check-in, and evening dinner cruise under Dubai Marina towers." },
        { day: 2, title: "Half-Day City Tour & Burj Khalifa At The Top", stay: "Dubai", meals: "Breakfast", details: "Jumeirah Mosque, Palm Jumeirah monorail view, Dubai Mall Aquarium & Burj Khalifa 124th Floor." },
        { day: 3, title: "Lahbab Red Dunes 4x4 Desert Safari", stay: "Dubai", meals: "Breakfast & BBQ Dinner", details: "Morning free for Miracle Garden/Global Village. Afternoon dune bashing, camel ride & camp show." },
        { day: 4, title: "Abu Dhabi Sheikh Zayed Mosque & Louvre", stay: "Dubai", meals: "Breakfast", details: "Full-day capital tour visiting the marble Grand Mosque, Corniche & Yas Island." },
        { day: 5, title: "Gold Souk Shopping & Departure", stay: "Check-out", meals: "Breakfast", details: "Free morning at Deira Gold & Spice Souks before drop-off at DXB." }
      ],
      reviews: [
        { author: "Farhan & Sana Siddiqui", city: "Lucknow", date: "Nov 2026", rating: 5, comment: "Visa came in 48 hours and every pickup driver was 10 minutes early!" }
      ]
    },
    {
      id: "andaman-coral-escape",
      title: "Andaman Coral Escape: Havelock, Neil & Scuba",
      destinationId: "andaman",
      destinationName: "Andaman Islands, India",
      zone: "South India",
      scope: "Domestic",
      category: "Honeymoon",
      days: 5,
      nights: 4,
      durationLabel: "5 Days / 4 Nights",
      price: 29500,
      oldPrice: 36500,
      discount: "19% OFF",
      rating: 4.9,
      reviewCount: 241,
      hotelStars: 4,
      featured: false,
      trending: false,
      availableDates: ["13 Dec 2026", "27 Dec 2026", "14 Jan 2027", "07 Feb 2027"],
      placesCovered: ["Port Blair", "Havelock Island", "Radhanagar", "Elephant Beach", "Neil Island"],
      highlights: [
        "Makruzz / Nautika Luxury High-Speed Catamaran Ferries",
        "Complimentary Shore Scuba / Snorkeling at Elephant Beach",
        "Sunset at Asia's #1 Radhanagar Beach",
        "Candlelight Beachfront Dinner option"
      ],
      inclusions: [
        "4 Nights Beachfront Resorts (Port Blair, Havelock & Neil)",
        "All Private Island Ferry Tickets (Premium Class)",
        "Daily Breakfast + Cellular Jail Light & Sound Show",
        "All island cabs & jetty coordination"
      ],
      exclusions: [
        "Flights to Port Blair (IXZ)",
        "Deep Sea Boat Scuba upgrade",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Symphony Palms / Sea Shell (3.5★)", delta: 0, room: "Tropical Cottage", meals: "Breakfast" },
        premium: { name: "Silver Sand Beach Resort Havelock (4★)", delta: 7500, room: "Lagoon Villa", meals: "Breakfast & Dinner" },
        luxury: { name: "Taj Exotica Resort & Spa Andamans (5★)", delta: 36000, room: "Luxury Andaman Villa", meals: "Half Board" }
      },
      transport: "Private AC Island Cars + Nautika / Makruzz Luxury Catamaran Ferries.",
      images: [
        "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Port Blair Arrival & Cellular Jail Light Show", stay: "Port Blair", meals: "Welcome Drink", details: "Airport pickup, Corbyn's Cove Beach, and historic Cellular Jail Sound & Light Show." },
        { day: 2, title: "Ferry to Havelock & Radhanagar Sunset", stay: "Havelock Island", meals: "Breakfast", details: "Sail to Swaraj Dweep (Havelock), check in to beach resort, and watch golden sunset at Radhanagar." },
        { day: 3, title: "Elephant Beach Reef Snorkeling & Scuba", stay: "Havelock Island", meals: "Breakfast", details: "Speedboat to Elephant Beach coral reefs for snorkeling, sea-walk or scuba diving." },
        { day: 4, title: "Neil Island Natural Bridge & Laxmanpur Beach", stay: "Neil Island", meals: "Breakfast", details: "Ferry to tranquil Neil Island, explore Howrah Natural Rock Bridge and sunset cove." },
        { day: 5, title: "Return Ferry & Port Blair Departure", stay: "Check-out", meals: "Breakfast", details: "Morning ferry to Port Blair followed by direct drop to Veer Savarkar Airport." }
      ],
      reviews: [
        { author: "Devika & Pranav", city: "Pune", date: "Nov 2026", rating: 5, comment: "Ferry timings and island drivers were synced like clockwork." }
      ]
    },
    {
      id: "meghalaya-abode-clouds",
      title: "Meghalaya & Kaziranga: Root Bridges & Rhino Safari",
      destinationId: "meghalaya",
      destinationName: "Meghalaya & Assam, India",
      zone: "East India",
      scope: "Domestic",
      category: "Adventure",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 25400,
      oldPrice: 31000,
      discount: "18% OFF",
      rating: 4.8,
      reviewCount: 164,
      hotelStars: 4,
      featured: false,
      trending: false,
      availableDates: ["07 Dec 2026", "21 Dec 2026", "18 Jan 2027", "14 Feb 2027"],
      placesCovered: ["Guwahati", "Shillong", "Cherrapunji", "Dawki", "Mawlynnong", "Kaziranga"],
      highlights: [
        "Crystal-clear transparent boat ride on Umngot River, Dawki",
        "Trek to Nongriat Double Decker Living Root Bridge",
        "Morning Jeep Safari inside Kaziranga Central Range",
        "Visit Asia's cleanest village Mawlynnong"
      ],
      inclusions: [
        "5 Nights Boutique Eco-Resorts & Shillong Heritage Stays",
        "Daily Breakfast & Kaziranga Jeep Safari Permit",
        "Private AC Innova / Ertiga from Guwahati Airport",
        "Local trekking guide at Cherrapunji"
      ],
      exclusions: [
        "Flights to Guwahati (GAU)",
        "Lunches & Waterfall entry fees",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Polo Orchid / Borgos Resort (3.5★)", delta: 0, room: "Cottage Room", meals: "Breakfast" },
        premium: { name: "Vivanta Meghalaya / Iora Retreat (4★)", delta: 8200, room: "Valley Deluxe", meals: "Breakfast & Dinner" },
        luxury: { name: "Ri Kynjai Serenity & Diphlu River Lodge (5★)", delta: 22500, room: "Lakefront Cottage", meals: "All Meals" }
      },
      transport: "Private AC SUV throughout Assam & Meghalaya.",
      images: [
        "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Guwahati to Shillong via Umiam Lake", stay: "Shillong", meals: "Welcome Drink", details: "Arrive Guwahati, stop at Barapani (Umiam) Lake, and explore Shillong Police Bazaar cafes." },
        { day: 2, title: "Cherrapunji Waterfalls & Mawsmai Caves", stay: "Cherrapunji", meals: "Breakfast", details: "Visit Elephant Falls, Laitlum Grand Canyon, Nohkalikai Falls & limestone Mawsmai caves." },
        { day: 3, title: "Double Decker Root Bridge Trek", stay: "Cherrapunji", meals: "Breakfast", details: "Guided trek to Nongriat village to witness 200-year-old bio-engineered living root bridges." },
        { day: 4, title: "Dawki River Boating & Mawlynnong", stay: "Shillong", meals: "Breakfast", details: "Row over transparent emerald waters at Dawki & stroll through spotless Mawlynnong village." },
        { day: 5, title: "Drive to Kaziranga & Cultural Show", stay: "Kaziranga", meals: "Breakfast & Dinner", details: "Descend to Assam's lush floodplains; evening Bihu dance & ethnic tea garden dinner." },
        { day: 6, title: "Early Rhino Jeep Safari & Guwahati Drop", stay: "Check-out", meals: "Breakfast", details: "6:00 AM Kaziranga Central Range Jeep Safari spotting one-horned rhinos before GAU Airport drop." }
      ],
      reviews: [
        { author: "Tanya Chatterjee", city: "Kolkata", date: "Nov 2026", rating: 5, comment: "Dawki water actually looked like glass! Well-timed so we beat the afternoon crowd." }
      ]
    },
    {
      id: "himachal-spiti-circuit",
      title: "Himachal Highlights: Shimla, Manali & Solang Snow",
      destinationId: "himachal-pradesh",
      destinationName: "Himachal Pradesh, India",
      zone: "North India",
      scope: "Domestic",
      category: "Group",
      days: 6,
      nights: 5,
      durationLabel: "6 Days / 5 Nights",
      price: 18500,
      oldPrice: 23500,
      discount: "21% OFF",
      rating: 4.8,
      reviewCount: 488,
      hotelStars: 3,
      featured: false,
      trending: false,
      availableDates: ["05 Dec 2026", "19 Dec 2026", "09 Jan 2027", "30 Jan 2027"],
      placesCovered: ["Shimla", "Kufri", "Kullu", "Manali", "Atal Tunnel", "Solang Valley"],
      highlights: [
        "Drive through iconic Atal Tunnel to Sissu Waterfall",
        "Solang Valley adventure zone (Paragliding & ATV option)",
        "Kufri Himalayan ridge & Shimla Heritage Ridge walk",
        "Bonfire & DJ night at Manali Riverside Camp/Resort"
      ],
      inclusions: [
        "5 Nights Pine-View Mountain Resorts",
        "Daily Breakfast & Dinner",
        "Private AC Sedan/SUV from Chandigarh or Volvo from Delhi",
        "Guided Old Manali & Hidimba Temple tour"
      ],
      exclusions: [
        "Adventure activity tickets at Solang",
        "Heater charges if opted",
        "GST 5%"
      ],
      hotels: {
        standard: { name: "Snow Valley Resorts Shimla & Manali (3★)", delta: 0, room: "Valley Facing", meals: "Breakfast & Dinner" },
        premium: { name: "Radisson Kufri & Span Resort Manali (4★)", delta: 7400, room: "Cedar Suite", meals: "Breakfast & Dinner" },
        luxury: { name: "Wildflower Hall & Manuallaya Resort (5★)", delta: 28000, room: "Lord Kitchener Suite", meals: "All Meals" }
      },
      transport: "Private AC Dzire/Innova from Chandigarh OR Luxury Volvo Coach from New Delhi.",
      images: [
        "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80"
      ],
      itinerary: [
        { day: 1, title: "Chandigarh / Delhi to Shimla Ridge", stay: "Shimla", meals: "Dinner", details: "Scenic climb to Shimla, check in, and evening stroll along Mall Road & Christ Church." },
        { day: 2, title: "Kufri Snow Point & Jakhoo Temple", stay: "Shimla", meals: "Breakfast & Dinner", details: "Morning excursion to Kufri peaks and Green Valley viewpoint." },
        { day: 3, title: "Shimla to Manali via Kullu Rafting Point", stay: "Manali", meals: "Breakfast & Dinner", details: "Drive along Beas River passing Pandoh Dam and Kullu shawl factories." },
        { day: 4, title: "Atal Tunnel, Sissu & Solang Valley", stay: "Manali", meals: "Breakfast & Dinner", details: "Cross the engineering marvel Atal Tunnel into Lahaul Valley, then enjoy Solang snow sports." },
        { day: 5, title: "Hadimba Temple, Vashisht & Old Manali", stay: "Manali", meals: "Breakfast & Dinner", details: "Cedar forest temple walk, hot sulfur springs, and riverside cafe hopping in Old Manali." },
        { day: 6, title: "Return Journey to Chandigarh / Delhi", stay: "Check-out", meals: "Breakfast", details: "Check out post breakfast with scenic river drop-off." }
      ],
      reviews: [
        { author: "Manish & Friends", city: "Gurugram", date: "Nov 2026", rating: 4.8, comment: "Value-for-money group trip! Atal Tunnel & Sissu snow views were surreal." }
      ]
    }
  ],

  experiences: [
    {
      id: "exp-1",
      title: "Paragliding in Bir Billing & Solang",
      location: "Himachal Pradesh",
      duration: "25–30 Mins Flight",
      price: 2999,
      rating: 4.9,
      tag: "Adventure",
      image: "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "exp-2",
      title: "Havelock Reef Scuba Diving with GoPro",
      location: "Andaman Islands",
      duration: "2 Hours Session",
      price: 4200,
      rating: 4.9,
      tag: "Water Sport",
      image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "exp-3",
      title: "Red Dunes 4x4 Desert Safari & BBQ",
      location: "Dubai, UAE",
      duration: "6 Hours Evening",
      price: 4999,
      rating: 4.9,
      tag: "International",
      image: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "exp-4",
      title: "Ha Long Bay Kayak & Limestone Cave Cruise",
      location: "Ha Long, Vietnam",
      duration: "Full Day Cruise",
      price: 6200,
      rating: 4.9,
      tag: "International",
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"
    }
  ],

  seasonalOffers: [
    {
      id: "offer-winter",
      badge: "Winter Wonderland",
      title: "Up to 25% Off Snow & Mountain Escapes",
      desc: "Kashmir, Manali, Sikkim & Switzerland departures with free cancellation up to 7 days prior.",
      code: "WINTER15",
      theme: "offer-dark",
      link: "packages.html?zone=North+India"
    },
    {
      id: "offer-honeymoon",
      badge: "Romantic Specials",
      title: "Complimentary Candlelight Dinner & Villa Upgrade",
      desc: "Handpicked Honeymoon packages to Bali, Kerala & Andamans with zero-cost EMI.",
      code: "HONEYMOON12",
      theme: "offer-coral",
      link: "packages.html?category=Honeymoon"
    },
    {
      id: "offer-family",
      badge: "Family & Group Tours",
      title: "Flat ₹5,000 Off + Kids Stay Free Deals",
      desc: "Curated multi-generational tours across Rajasthan, Dubai & Vietnam with tour captains.",
      code: "FAMILY5000",
      theme: "offer-teal",
      link: "packages.html?category=Family"
    }
  ],

  testimonials: [
    {
      name: "Anirudh & Kavya Nair",
      trip: "Bali Honeymoon Bliss • 6D/5N",
      rating: 5,
      quote: "SmartFareHub felt like having a luxury travel concierge in our pocket. Our custom pool villa change and Nusa Penida speedboat tickets synced directly in the dashboard.",
      avatar: "AN"
    },
    {
      name: "Meenakshi Sharma & Family",
      trip: "Royal Rajasthan • 6D/5N",
      rating: 5,
      quote: "Booked for 7 family members including grandparents. Comparing packages side-by-side made choosing so easy, and our Udaipur haveli was unforgettable.",
      avatar: "MS"
    },
    {
      name: "Karthik Subramanian",
      trip: "Leh Ladakh Expedition • 7D/6N",
      rating: 5,
      quote: "Used the Customize Your Tour builder to swap hotels for luxury Pangong glamping and add oxygen support. Received the quote and booked within a day!",
      avatar: "KS"
    }
  ],

  customDestinations: [
    { id: "kashmir-ladakh", name: "Kashmir & Ladakh", basePerDay: 4200 },
    { id: "kerala", name: "Kerala Backwaters", basePerDay: 3800 },
    { id: "rajasthan", name: "Royal Rajasthan", basePerDay: 3900 },
    { id: "himachal-pradesh", name: "Himachal Pradesh", basePerDay: 3200 },
    { id: "goa", name: "Goa Coastline", basePerDay: 3400 },
    { id: "sikkim-darjeeling", name: "Sikkim & Darjeeling", basePerDay: 3700 },
    { id: "andaman", name: "Andaman Islands", basePerDay: 5200 },
    { id: "bali", name: "Bali, Indonesia", basePerDay: 8400 },
    { id: "vietnam", name: "Vietnam Discovery", basePerDay: 8100 },
    { id: "dubai", name: "Dubai & Abu Dhabi", basePerDay: 9200 },
    { id: "switzerland", name: "Switzerland Alps", basePerDay: 21500 }
  ],

  customActivities: [
    { id: "act-scuba", name: "Guided Scuba / Snorkeling Reef Dive", price: 3800 },
    { id: "act-balloon", name: "Hot Air Balloon / Helicopter Scenic Ride", price: 9500 },
    { id: "act-candlelight", name: "Private Candlelight Dinner & Decor", price: 3200 },
    { id: "act-safari", name: "4x4 Desert / Wildlife Jeep Safari", price: 2800 },
    { id: "act-gondola", name: "Alpine Gondola / Cable Car Fast-Track", price: 2400 },
    { id: "act-spa", name: "Couple Ayurvedic / Balinese Spa Session", price: 3500 },
    { id: "act-photo", name: "Personal Travel Photographer (Half Day)", price: 4500 }
  ],

  defaultUserState: {
    profile: {
      fullName: "Aarav Sharma",
      email: "aarav.sharma@smartfarehub.com",
      phone: "+91 98204 51920",
      city: "Bengaluru, Karnataka",
      passport: "Z4829104 (Valid till Aug 2031)",
      preference: "Window seat, Vegetarian / Jain meals, Boutique 4★+",
      smartMiles: 14850
    },
    bookings: [
      {
        bookingId: "SFH-BK-88412",
        pkgId: "kashmir-paradise",
        title: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam",
        destination: "Kashmir, India",
        travelDate: "24 Dec 2026",
        duration: "6 Days / 5 Nights",
        adults: 2,
        children: 1,
        tier: "Premium 4★",
        totalPaid: 79497,
        status: "Confirmed",
        type: "upcoming",
        paymentMethod: "UPI • aarav@okhdfc",
        bookedOn: "14 Nov 2026",
        image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80"
      },
      {
        bookingId: "SFH-BK-81205",
        pkgId: "vietnam-classic-discovery",
        title: "Vietnam Explorer: Hanoi, Ha Long Cruise & Da Nang",
        destination: "Vietnam",
        travelDate: "11 Jan 2027",
        duration: "6 Days / 5 Nights",
        adults: 2,
        children: 0,
        tier: "Premium 4.5★",
        totalPaid: 118500,
        status: "Visa in Progress",
        type: "upcoming",
        paymentMethod: "HDFC Infinia •••• 4821",
        bookedOn: "20 Nov 2026",
        image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80"
      },
      {
        bookingId: "SFH-BK-64109",
        pkgId: "kerala-backwaters",
        title: "Kerala Backwaters, Munnar Tea Hills & Houseboat",
        destination: "Kerala, India",
        travelDate: "12 Aug 2026",
        duration: "5 Days / 4 Nights",
        adults: 2,
        children: 0,
        tier: "Luxury 5★",
        totalPaid: 58900,
        status: "Completed",
        type: "history",
        paymentMethod: "ICICI NetBanking",
        bookedOn: "25 Jul 2026",
        image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80"
      }
    ],
    customRequests: [
      {
        requestId: "SFH-CUST-3091",
        destination: "Switzerland Alps",
        startDate: "18 Apr 2027",
        nights: 7,
        adults: 2,
        children: 2,
        hotelPref: "4★ Alpine Resort (Breakfast & Dinner)",
        transportPref: "Swiss Pass + Private Airport Transfer",
        activities: ["Alpine Gondola / Cable Car Fast-Track", "Personal Travel Photographer (Half Day)"],
        estimatedCost: 598400,
        status: "Quote Ready",
        advisor: "Riya Menon (Europe Specialist)",
        submittedOn: "26 Nov 2026"
      }
    ],
    payments: [
      { txnId: "TXN-994021", date: "20 Nov 2026", bookingId: "SFH-BK-81205", method: "HDFC Credit Card •••• 4821", amount: 118500, status: "Paid" },
      { txnId: "TXN-981140", date: "14 Nov 2026", bookingId: "SFH-BK-88412", method: "UPI (Google Pay)", amount: 79497, status: "Paid" },
      { txnId: "TXN-741002", date: "25 Jul 2026", bookingId: "SFH-BK-64109", method: "ICICI NetBanking", amount: 58900, status: "Paid" }
    ],
    wishlist: ["kashmir-paradise", "bali-tropical-luxury"]
  }
};
