const API_URL = 'http://localhost/TeamLineupBuilder/backend'; 

export async function fetchSports() {
  const res = await fetch(`${API_URL}/sports.php`);
  return res.json();
}

export async function createLineup(sportId) {
  const res = await fetch(`${API_URL}/lineup.php`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({sport_id: sportId})
  });
  return res.json();
}

export async function fetchPlayers(lineupId) {
  const url = lineupId ? `${API_URL}/players.php?lineup_id=${lineupId}` : `${API_URL}/players.php`;
  const res = await fetch(url);
  return res.json();
}

export async function addPlayer(player) {
  const res = await fetch(`${API_URL}/players.php`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(player)
  });
  return res.json();
}

export async function fetchTopPlayers(limit = 10) {
  const res = await fetch(`${API_URL}/players.php?top=1&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch top players');
  return res.json(); 
}