import React, { useState, useEffect } from 'react';
import { Swords, Plus, Trash2, RotateCcw, Trophy } from 'lucide-react';

const STORAGE_KEY = 'riftbound_bo3_tracker_v1';

const SEED_MATCHES = [
  {
    id: 'seed-1',
    date: '11/24/2026, 07:15 PM',
    playerOne: 'Player A',
    playerTwo: 'Player B',
    p1Deck: 'Irelia Midrange',
    p2Deck: 'Ambessa Aggro',
    g1Result: 'P1',
    g2Result: 'P2',
    g3Result: 'P1',
    seriesScore: '2 - 1',
    winner: 'P1',
  },
  {
    id: 'seed-2',
    date: '11/22/2026, 08:40 PM',
    playerOne: 'Player A',
    playerTwo: 'Player B',
    p1Deck: 'Sett Control',
    p2Deck: 'Rengar Tempo',
    g1Result: 'P2',
    g2Result: 'P2',
    g3Result: 'None',
    seriesScore: '0 - 2',
    winner: 'P2',
  },
  {
    id: 'seed-3',
    date: '11/19/2026, 06:20 PM',
    playerOne: 'Player A',
    playerTwo: 'Player B',
    p1Deck: 'Riven Combo',
    p2Deck: 'Irelia Midrange',
    g1Result: 'P1',
    g2Result: 'P1',
    g3Result: 'None',
    seriesScore: '2 - 0',
    winner: 'P1',
  },
];

function loadInitialMatches() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to read matches from localStorage:', err);
  }
  return SEED_MATCHES;
}

export default function App() {
  const [matches, setMatches] = useState(loadInitialMatches);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    playerOne: 'Player A',
    playerTwo: 'Player B',
    p1Deck: '',
    p2Deck: '',
    g1Result: 'P1',
    g2Result: 'P1',
    g3Result: 'None',
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
    } catch (err) {
      console.error('Failed to save matches to localStorage:', err);
    }
  }, [matches]);

  const handleAddMatch = (e) => {
    e.preventDefault();
    const p1DeckTrimmed = formData.p1Deck.trim();
    const p2DeckTrimmed = formData.p2Deck.trim();
    const p1Name = formData.playerOne.trim() || 'Player A';
    const p2Name = formData.playerTwo.trim() || 'Player B';

    if (!p1DeckTrimmed || !p2DeckTrimmed) {
      setFormError('Please enter deck names for both players.');
      return;
    }

    let p1Wins = 0;
    let p2Wins = 0;

    [formData.g1Result, formData.g2Result, formData.g3Result].forEach((result) => {
      if (result === 'P1') p1Wins += 1;
      if (result === 'P2') p2Wins += 1;
    });

    if (p1Wins === 0 && p2Wins === 0) {
      setFormError('At least one game must have a recorded winner or draw.');
      return;
    }

    setFormError('');

    let winner = 'Draw';
    if (p1Wins > p2Wins) winner = 'P1';
    else if (p2Wins > p1Wins) winner = 'P2';

    const newMatch = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toLocaleString([], {
        month: 'numeric',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      playerOne: p1Name,
      playerTwo: p2Name,
      p1Deck: p1DeckTrimmed,
      p2Deck: p2DeckTrimmed,
      g1Result: formData.g1Result,
      g2Result: formData.g2Result,
      g3Result: formData.g3Result,
      seriesScore: `${p1Wins} - ${p2Wins}`,
      winner,
    };

    setMatches((prev) => [newMatch, ...prev]);
    setFormData((prev) => ({
      ...prev,
      p1Deck: '',
      p2Deck: '',
      g1Result: 'P1',
      g2Result: 'P1',
      g3Result: 'None',
    }));
  };

  const handleDelete = (id) => {
    setMatches((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetDemoData = () => {
    setMatches(SEED_MATCHES);
    setFormError('');
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_MATCHES));
    } catch (err) {
      console.error('Failed to reset sample data:', err);
    }
  };

  const totalMatches = matches.length;
  const p1SeriesWins = matches.filter((m) => m.winner === 'P1').length;
  const p2SeriesWins = matches.filter((m) => m.winner === 'P2').length;
  const p1WinRate = totalMatches > 0 ? Math.round((p1SeriesWins / totalMatches) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <header className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
              <Swords size={14} /> Riftbound TCG Analytics
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              BO3 Match &amp; Deck Tracker
            </h1>
            <p className="text-slate-500 text-sm">
              Client-side Best-of-Three series logger with persistent local storage
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetDemoData}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            <RotateCcw size={14} /> Reset Sample Data
          </button>
        </header>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <p className="text-xs text-slate-400 font-bold uppercase">Total Series</p>
            <p className="text-3xl font-extrabold text-slate-800 mt-1">{totalMatches}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <p className="text-xs text-slate-400 font-bold uppercase">
              {formData.playerOne || 'Player A'} Wins
            </p>
            <p className="text-3xl font-extrabold text-indigo-600 mt-1">{p1SeriesWins}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <p className="text-xs text-slate-400 font-bold uppercase">
              {formData.playerTwo || 'Player B'} Wins
            </p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">{p2SeriesWins}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <p className="text-xs text-slate-400 font-bold uppercase">
              {formData.playerOne || 'Player A'} Win Rate
            </p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{p1WinRate}%</p>
          </div>
        </div>

        {/* Log Match Form */}
        <form
          onSubmit={handleAddMatch}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Plus size={18} className="text-indigo-600" /> Log New BO3 Match
          </h2>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Player 1 Label
              </label>
              <input
                type="text"
                value={formData.playerOne}
                onChange={(e) => setFormData({ ...formData, playerOne: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Player 2 Label
              </label>
              <input
                type="text"
                value={formData.playerTwo}
                onChange={(e) => setFormData({ ...formData, playerTwo: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                {formData.playerOne || 'Player A'} Deck
              </label>
              <input
                type="text"
                placeholder="e.g., Sett, Irelia"
                value={formData.p1Deck}
                onChange={(e) => setFormData({ ...formData, p1Deck: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                {formData.playerTwo || 'Player B'} Deck
              </label>
              <input
                type="text"
                placeholder="e.g., Ambessa, Rengar"
                value={formData.p2Deck}
                onChange={(e) => setFormData({ ...formData, p2Deck: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {['g1Result', 'g2Result', 'g3Result'].map((gameKey, idx) => (
              <div key={gameKey}>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Game {idx + 1}
                </label>
                <select
                  value={formData[gameKey]}
                  onChange={(e) => setFormData({ ...formData, [gameKey]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm bg-white"
                >
                  <option value="P1">{formData.playerOne || 'Player A'} Won</option>
                  <option value="P2">{formData.playerTwo || 'Player B'} Won</option>
                  {idx === 2 && <option value="None">Not Played (2-0)</option>}
                  <option value="Draw">Draw</option>
                </select>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <Trophy size={18} /> Record Match Result
          </button>
        </form>

        {/* Match History Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Match History</h3>
            <span className="text-xs text-slate-400">{matches.length} recorded</span>
          </div>

          <div className="overflow-x-auto">
            {matches.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No matches recorded yet. Add a BO3 series above or reset sample data.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">P1 Deck</th>
                    <th className="p-4">P2 Deck</th>
                    <th className="p-4 text-center">Series Score</th>
                    <th className="p-4 text-center">Winner</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {matches.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 text-slate-400 text-xs whitespace-nowrap">{m.date}</td>
                      <td className="p-4 font-semibold text-slate-700">{m.p1Deck}</td>
                      <td className="p-4 font-semibold text-slate-700">{m.p2Deck}</td>
                      <td className="p-4 text-center font-bold text-slate-700">{m.seriesScore}</td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            m.winner === 'P1'
                              ? 'bg-indigo-50 text-indigo-700'
                              : m.winner === 'P2'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {m.winner === 'P1'
                            ? m.playerOne
                            : m.winner === 'P2'
                            ? m.playerTwo
                            : 'Draw'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          aria-label={`Delete match on ${m.date}`}
                          className="text-slate-300 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}