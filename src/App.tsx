import { Game } from './games/titans/Game';
import { DiscoGame } from './games/dancer/DiscoGame';
import { HomeScreen } from './HomeScreen';
import { useRoute } from './router';

function App() {
  const [route, navigate] = useRoute();
  const home = () => navigate('/');

  if (route === '/titans') return <Game onHome={home} />;
  if (route === '/disco') return <DiscoGame onHome={home} />;
  return <HomeScreen onPick={navigate} />;
}

export default App;
