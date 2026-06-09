import type { BlogPost } from "@/types/blog";

export const blogPosts: BlogPost[] = [
  {
    slug: "good-trouser-wardrobe",
    title: "Why Every Indian Woman Needs a Good Trouser in Her Wardrobe Right NOW part-II",
    excerpt: "Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style.",
    image: "/images/de8c61e8d3e0d704736bf3931368a6283f815437.jpg",
    alt: "Cotton editorial detail against blue mountain backdrop",
    author: "Harshad Dhongade",
    date: "May 4, 2026",
    readTime: "8 Min",
    sections: [
      {
        id: "wide-leg-trousers",
        title: "The Case for Wide-Leg Trousers",
        body: [
          "Wide-leg trousers are flattering on almost every body type. The silhouette elongates the leg, adds proportion, and creates that effortless, put-together look without any real effort.",
          "The key is the waistband. High-waisted wide-leg trousers are the most versatile because they define the waist without cinching and create a long, clean line from waist to floor.",
        ],
      },
      {
        id: "work",
        title: "How to Style Them for Work",
        body: [
          "Style them with simple tees, crisp cotton shirts, or structured kurtas. They work in linen for summer, cotton blends for the office, and heavier fabrics for winter evenings.",
          "Choose calmer neutrals for repeat wear and keep the shape relaxed enough for movement through a full day.",
        ],
      },
      {
        id: "weekends",
        title: "For Weekends and Casual Days",
        body: [
          "For weekends, keep the fit easy and pair trousers with soft tanks, airy tops, and flats. The result is comfortable without feeling unfinished.",
        ],
      },
      {
        id: "festive",
        title: "The Festive Trouser Situation",
        body: [
          "A fluid trouser can replace a skirt or dress when you want movement, polish, and comfort in the same outfit.",
        ],
      },
      {
        id: "fit",
        title: "Getting the Fit Right",
        body: [
          "Look for a waist that sits cleanly and a hem that reaches close to the floor without dragging. The most useful pair is the one you can style three different ways without thinking twice.",
        ],
      },
    ],
  },
  {
    slug: "experience-the-luxury",
    title: "Experience the luxury",
    excerpt: "Soft cotton layers, warm light, and pieces designed for everyday ease.",
    image: "/images/b5e5533572a962d1911a33ea18e0733949877027.jpg",
    alt: "Still life with citrus, book, and ceramic bowl",
    author: "EcoEra Studio",
    date: "April 28, 2026",
    readTime: "5 Min",
    sections: [],
  },
  {
    slug: "cotton-that-help-you-breath",
    title: "Cotton that help you breath",
    excerpt: "A short guide to breathable cotton staples for slow, warm days.",
    image: "/images/856bcdf5419cf5bed3ebb6b738b5139d54c8aa19.jpg",
    alt: "Back view of model in a white cotton shirt",
    author: "EcoEra Studio",
    date: "April 18, 2026",
    readTime: "4 Min",
    sections: [],
  },
];

export const blogCards = [
  blogPosts[1],
  blogPosts[2],
  { ...blogPosts[1], slug: "linen-care", title: "Experience the luxury" },
  { ...blogPosts[2], slug: "daily-cotton", title: "Cotton that help you breath" },
  { ...blogPosts[1], slug: "morning-layers", title: "Experience the luxury" },
  { ...blogPosts[2], slug: "quiet-wardrobe", title: "Cotton that help you breath" },
];
