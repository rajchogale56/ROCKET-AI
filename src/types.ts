import { Type } from "@google/genai";

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
  promptAddOn: string;
}

export const STYLES: StyleOption[] = [
  {
    id: "realistic",
    name: "Realistic",
    description: "Looks like professional DSLR photography",
    previewUrl: "https://plus.unsplash.com/premium_photo-1669377593804-2270c3436d69?auto=format&fit=crop&q=80&w=400&h=400",
    promptAddOn: "ultra realistic, high detail, natural lighting, DSLR photography, sharp focus, 8k resolution"
  },
  {
    id: "anime",
    name: "Anime",
    description: "Japanese anime inspired art",
    previewUrl: "https://wallpapers.com/images/hd/anime-night-city-f4uhf40u30rw7oxf.jpg",
    promptAddOn: "anime style, vibrant colors, clean line art, detailed shading, studio anime quality"
  },
  {
    id: "cinematic",
    name: "Cinematic",
    description: "Movie-like dramatic visuals",
    previewUrl: "https://miro.medium.com/1*BOKFG-JoQsKyQ_3nOj4fbA.jpeg",
    promptAddOn: "cinematic lighting, dramatic shadows, film grain, depth of field, movie scene, ultra HD"
  },
  {
    id: "3d-render",
    name: "3D Render",
    description: "High-quality 3D modeled look",
    previewUrl: "https://www.lightmap.co.uk/dynamic_resources/blog_post_content/3478/image.jpg?1664207647=",
    promptAddOn: "3D render, octane render, global illumination, realistic textures, ultra detailed"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    description: "Neon futuristic sci-fi theme",
    previewUrl: "https://i.fbcd.co/products/resized/resized-750-500/2a8649c4b6378046d39072d16c22e257a314673c69501a0fe79e509a7573c432.jpg",
    promptAddOn: "cyberpunk style, neon lights, futuristic city, glowing colors, high contrast, sci-fi"
  },
  {
    id: "fantasy",
    name: "Fantasy Art",
    description: "Magical and epic fantasy look",
    previewUrl: "https://i.pinimg.com/1200x/65/aa/d4/65aad452c21d95b93382649dd78a67c2.jpg",
    promptAddOn: "fantasy art, epic lighting, magical atmosphere, ultra detailed, artstation quality"
  },
  {
    id: "cartoon",
    name: "Cartoon",
    description: "Fun and colorful illustration",
    previewUrl: "https://png.pngtree.com/background/20230401/original/pngtree-sunny-buildings-city-street-background-cartoon-background-picture-image_2252544.jpg",
    promptAddOn: "cartoon style, bold outlines, bright colors, clean illustration, smooth shading"
  },
  {
    id: "oil-painting",
    name: "Oil Painting",
    description: "Classic artistic painting look",
    previewUrl: "https://cdn.mos.cms.futurecdn.net/uxcw8En9zCcwD5skGssNkX.jpg",
    promptAddOn: "oil painting, rich brush strokes, textured canvas, classical art style, detailed"
  },
  {
    id: "watercolor",
    name: "Watercolor",
    description: "Soft and artistic paint effect",
    previewUrl: "https://www.rileystreet.com/cdn/shop/articles/shutterstock_410271079.jpg?v=1624398205",
    promptAddOn: "watercolor painting, soft tones, blended colors, artistic texture, hand painted"
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    description: "Retro 8-bit game look",
    previewUrl: "https://cdn.80.lv/api/upload/content/9c/images/65811bcd9be59/widen_1840x0.jpg",
    promptAddOn: "pixel art, 8-bit style, retro game graphics, sharp pixels, limited color palette"
  }
];

export type AspectRatio = "1:1" | "16:9" | "9:16";
export type Quality = "Standard" | "HD" | "Ultra";

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style: string;
  timestamp: number;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  avatar: string;
  image?: string;
}

export const MOCK_REVIEWS: Review[] = [
  { id: '1', name: 'Alex Rivers', rating: 5, comment: 'Best AI generator I have used! The cyberpunk style is insane.', avatar: 'https://i.pravatar.cc/150?u=alex' },
  { id: '2', name: 'Sarah Chen', rating: 4, comment: 'Very fast and the results are stunning. Love the UI.', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: '3', name: 'Marcus Thorne', rating: 5, comment: 'The realistic style is actually realistic. 10/10.', avatar: 'https://i.pravatar.cc/150?u=marcus' },
  { id: '4', name: 'Elena Vance', rating: 4.5, comment: 'Great for my design projects. Saves so much time.', avatar: 'https://i.pravatar.cc/150?u=elena' },
  { id: '5', name: 'David Kim', rating: 5, comment: 'Rocket AI is a game changer for digital artists.', avatar: 'https://i.pravatar.cc/150?u=david' },
  { id: '6', name: 'Sophie Moore', rating: 4, comment: 'The anime style is perfect for my manga backgrounds.', avatar: 'https://i.pravatar.cc/150?u=sophie' },
  { id: '7', name: 'Liam Wilson', rating: 5, comment: 'Incredible detail and lighting. Highly recommended!', avatar: 'https://i.pravatar.cc/150?u=liam' },
  { id: '8', name: 'Nina Rossi', rating: 4.5, comment: 'The interface is so futuristic and easy to use.', avatar: 'https://i.pravatar.cc/150?u=nina' },
];
