import { useState, useEffect } from 'react';
import { ArrowUpCircle, ArrowDownCircle, Trophy, Play, Loader2 } from 'lucide-react';

const API_URL = 'http://localhost:3000/api';

function App() {
  const [cards, setCards] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [playerName, setPlayerName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const fetchStartCards = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/game/start`);
      const data = await res.json();
      setCards(data);
      setScore(0);
      setGameOver(false);
      setSubmitted(false);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_URL}/leaderboard`);
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStartCards();
  }, []);

  const handleGuess = async (isHigher) => {
    const leftPrice = parseFloat(cards[0].price);
    const rightPrice = parseFloat(cards[1].price);
    
    const correct = isHigher ? rightPrice >= leftPrice : rightPrice <= leftPrice;

    if (correct) {
      setScore(s => s + 1);
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/game/next`);
        const nextCard = await res.json();
        setCards([cards[1], nextCard]);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    } else {
      setGameOver(true);
      fetchLeaderboard();
    }
  };

  const submitScore = async (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    try {
      await fetch(`${API_URL}/leaderboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: playerName, score })
      });
      setSubmitted(true);
      fetchLeaderboard();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && cards.length === 0) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="animate-spin text-orange-500 w-16 h-16" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black text-white p-4 font-sans flex flex-col items-center">
      
      {/* Header */}
      <header className="text-center mt-8 mb-12">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500 mb-2 drop-shadow-sm">
          Charizard Higher or Lower
        </h1>
        <p className="text-slate-400 text-lg">Adivina si la siguiente carta es más cara o más barata.</p>
        <div className="mt-6 inline-block glass px-8 py-3 rounded-full text-2xl font-bold text-orange-400">
          Puntuación: {score}
        </div>
      </header>

      {/* Game Board */}
      {!gameOver && cards.length === 2 && (
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 w-full max-w-6xl relative">
          
          {/* Left Card */}
          <div className="flex flex-col items-center group">
            <div className="w-64 h-88 sm:w-80 sm:h-[450px] rounded-2xl p-2 glass transition-transform duration-500 group-hover:scale-105">
              <img src={cards[0].image_url} alt={cards[0].name} className="w-full h-full object-contain rounded-xl drop-shadow-2xl" />
            </div>
            <div className="mt-6 text-center">
              <h2 className="text-xl font-semibold text-slate-300 mb-1">{cards[0].name}</h2>
              <p className="text-4xl font-bold text-green-400">${cards[0].price}</p>
            </div>
          </div>

          <div className="text-4xl font-black text-slate-600 hidden md:block select-none">VS</div>

          {/* Right Card */}
          <div className="flex flex-col items-center group relative">
            <div className="w-64 h-88 sm:w-80 sm:h-[450px] rounded-2xl p-2 glass transition-transform duration-500 group-hover:scale-105">
              <img src={cards[1].image_url} alt={cards[1].name} className="w-full h-full object-contain rounded-xl drop-shadow-2xl" />
            </div>
            <div className="mt-6 text-center h-24 flex flex-col items-center justify-start gap-4">
              <h2 className="text-xl font-semibold text-slate-300">{cards[1].name}</h2>
              
              {loading ? (
                <Loader2 className="animate-spin text-orange-500 w-8 h-8" />
              ) : (
                <div className="flex gap-4">
                  <button 
                    onClick={() => handleGuess(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 rounded-full font-bold shadow-lg shadow-green-500/30 transition-all hover:-translate-y-1"
                  >
                    <ArrowUpCircle className="w-5 h-5" /> Más Caro
                  </button>
                  <button 
                    onClick={() => handleGuess(false)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 rounded-full font-bold shadow-lg shadow-red-500/30 transition-all hover:-translate-y-1"
                  >
                    <ArrowDownCircle className="w-5 h-5" /> Más Barato
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameOver && (
        <div className="w-full max-w-2xl mt-8 flex flex-col items-center animate-in fade-in zoom-in duration-500">
          <div className="glass w-full rounded-3xl p-8 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-red-500 via-orange-500 to-red-500"></div>
            
            <h2 className="text-4xl font-black text-white mb-2">¡Juego Terminado!</h2>
            <p className="text-xl text-slate-400 mb-6">Tu puntuación final: <span className="text-3xl text-orange-400 font-bold ml-2">{score}</span></p>

            <div className="text-slate-300 mb-8 max-w-md bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <p>La carta <span className="font-bold text-white">{cards[1].name}</span> costaba <span className="text-green-400 font-bold">${cards[1].price}</span></p>
            </div>

            {!submitted ? (
              <form onSubmit={submitScore} className="w-full max-w-sm flex flex-col gap-4">
                <input 
                  type="text" 
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  placeholder="Tu nombre para el ranking..."
                  className="w-full px-5 py-3 rounded-xl bg-slate-900 border border-slate-600 text-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                  required
                  maxLength={15}
                />
                <button 
                  type="submit"
                  className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-colors"
                >
                  Guardar Puntuación
                </button>
              </form>
            ) : (
              <p className="text-green-400 font-bold text-lg mb-4">¡Puntuación guardada exitosamente!</p>
            )}

            <button 
              onClick={fetchStartCards}
              className="mt-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <Play className="w-5 h-5" /> Jugar de nuevo
            </button>
          </div>

          {/* Leaderboard */}
          <div className="w-full mt-8">
            <h3 className="text-2xl font-bold flex items-center gap-3 mb-4 text-orange-400">
              <Trophy className="w-6 h-6" /> Top 10 Jugadores
            </h3>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-800/50 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-300">Posición</th>
                    <th className="px-6 py-4 font-semibold text-slate-300">Jugador</th>
                    <th className="px-6 py-4 font-semibold text-slate-300 text-right">Puntuación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-500">Aún no hay puntuaciones. ¡Sé el primero!</td>
                    </tr>
                  )}
                  {leaderboard.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-400">#{idx + 1}</td>
                      <td className="px-6 py-4 font-bold text-white">{entry.player_name}</td>
                      <td className="px-6 py-4 font-black text-orange-400 text-right">{entry.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
