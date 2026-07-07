export interface Post {
  title: string;
  date: string;
  stadium: string;
  players: string[];
  cover: string;
  coverPosition?: string; // 초점 위치: "top" | "center" | "bottom" 등 9방향
  photos: string[];
  body: string;
}

export interface PostWithSlug extends Post {
  slug: string;
}

export interface Profile {
  siteName: string;
  name: string;
  tagline: string;
  bio: string;
  instagram: string;
  email: string;
  location: string;
  avatar: string;
}
