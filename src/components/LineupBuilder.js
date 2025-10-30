import { useState, useEffect } from "react";
import { fetchSports, createLineup, addPlayer, fetchPlayers, fetchTopPlayers } from "../api";

export default function LineupBuilder() {
  const [sports, setSports] = useState([]);
  const [selectedSport, setSelectedSport] = useState("");
  const [lineupId, setLineupId] = useState(null);
  const [playerName, setPlayerName] = useState("");
  const [lineup, setLineup] = useState([]);
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [topPlayers, setTopPlayers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchSports().then(setSports);
    loadAvailablePlayers();
    loadTopPlayers();
  }, []);

  const loadAvailablePlayers = async () => {
    try {
      const players = await fetchPlayers();
      setAvailablePlayers(players);
    } catch (err) {
      console.error("Failed to load players:", err);
    }
  };

  const loadTopPlayers = async () => {
    try {
      const top = await fetchTopPlayers(); 
      setTopPlayers(top);
    } catch (err) {
      console.error("Failed to load top players:", err);
    }
  };

  const handleSportChange = async (e) => {
    const sportId = e.target.value;
    setSelectedSport(sportId);

    if (sportId) {
      try {
        const result = await createLineup(sportId);
        setLineupId(result.id);
        setLineup([]);
        setMessage("");
      } catch (err) {
        console.error("Failed to create lineup:", err);
      }
    }
  };

  const isValidName = (name) => /^[A-Za-z]+(?: [A-Za-z]+){1}$/.test(name.trim());

  const handleAddPlayer = async (name) => {
    const newName = name || playerName.trim();
    if (!newName) return setMessage("Enter player name.");
    if (!isValidName(newName)) return setMessage("Player name must be 2 words, letters only.");
    if (!lineupId) return setMessage("Select a sport first.");
    if (lineup.some((p) => p.name.toLowerCase() === newName.toLowerCase()))
      return setMessage("Player already in lineup.");

    try {
      const result = await addPlayer({ lineup_id: lineupId, name: newName });
      setLineup([...lineup, { id: result.player_id, name: newName }]);
      setAvailablePlayers(availablePlayers.filter((p) => p.name.toLowerCase() !== newName.toLowerCase()));
      setPlayerName("");
      setMessage("");
      loadTopPlayers(); 
    } catch (err) {
      console.error("Add player failed:", err);
      setMessage("Error adding player. Check console.");
    }
  };

  const handleSubmitLineup = (e) => {
    e.preventDefault();
    if (lineup.length < 3) return setMessage("Add at least 3 players.");
    setMessage("Lineup submitted successfully!");
    setLineup([]);
    setLineupId(null);
    setSelectedSport("");
    setPlayerName("");
    loadAvailablePlayers();
    loadTopPlayers();
  };

  return (
    <div className="lineup-container" style={{ backgroundColor: "#f3e5f5", padding: "20px", borderRadius: "10px" }}>
      <h1>Team Lineup Builder</h1>

      <form onSubmit={handleSubmitLineup}>
        <div>
          <label>Select Sport:</label>
          <select value={selectedSport} onChange={handleSportChange}>
            <option value="">-- Choose Sport --</option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Add Player Manually:</label>
          <input
            type="text"
            placeholder="e.g. Kobe Bryant"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
          <button type="button" onClick={() => handleAddPlayer()}>+</button>
        </div>

        <div>
          <label>Available Players:</label>
          <select onChange={(e) => handleAddPlayer(e.target.value)} value="">
            <option value="">-- Select Player --</option>
            {availablePlayers.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div>
          <h3>Your Lineup ({lineup.length})</h3>
          <ul>
            {lineup.map((p) => (
              <li key={p.id || p.name}>{p.name}</li>
            ))}
          </ul>
        </div>

        <button type="submit">Submit Lineup</button>
        {message && <p>{message}</p>}
      </form>

    
      <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#e1bee7", borderRadius: "10px" }}>
        <h3>Top 10 Most Selected Players</h3>
        {topPlayers.length ? (
          <ol>
            {topPlayers.map((p, index) => (
              <li key={p.name}>{p.name} ({p.selections})</li>
            ))}
          </ol>
        ) : (
          <p>No data available yet.</p>
        )}
      </div>
    </div>
  );
}
