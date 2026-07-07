import { getAllPosts } from '@/lib/posts';
import HeroSlideshow from '@/components/HeroSlideshow';

export default function HomePage() {
  const posts = getAllPosts().slice(0, 5);
  return <HeroSlideshow posts={posts} />;
}
