import Home from '@/modules/home/Home';
import './home.css';

export default function HomePage() {
  return <Home year={new Date().getFullYear()} />;
}
