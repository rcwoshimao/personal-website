// Vercel serverless function: GET /api/steam
// Steam's Web API needs a secret key and doesn't allow browser requests, so the site asks this instead.
// Needs STEAM_API_KEY and STEAM_ID (your 64-bit Steam ID) as environment variables.
// In dev, vite.config.js serves this same handler.

const STEAM = 'https://api.steampowered.com';
// The banner at the top of a game's store page. Older games keep it at this address; newer ones
// have a hashed address that only the store's own details give (see getImage).
const HEADER = (appid) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`;

// How many games the recently played list shows
const RECENT_COUNT = 4;

// Favorite games, shown most played first. The number is the game's Steam app id, the one in its store
// page link (store.steampowered.com/app/<id>); the name is only a reminder.
const FAVORITES = [
  1150690, // OMORI
  1594940, // Little Witch in the Woods
  413150, // Stardew Valley
  972660, // Spiritfarer
  2400160, // Glyphica: Typing Survival
  1055540, // A Short Hike
  4122860, // Z.A.T.O. // I Love the World and Everything In It
  1332010, // Stray
  3117820, // Sultan's Game
];

// Steam's personastate codes
const STATES = ['offline', 'online', 'busy', 'away', 'snooze', 'looking to trade', 'looking to play'];

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Steam HTTP ${res.status}`);
  return res.json();
};

// { done, total }, or null when the game has no achievements or Steam won't share them
// (they need the profile itself to be public, not only game details)
const getAchievements = async (key, steamid, appid) => {
  try {
    const { playerstats } = await getJson(`${STEAM}/ISteamUserStats/GetPlayerAchievements/v1/?key=${key}&steamid=${steamid}&appid=${appid}`);
    const list = playerstats.achievements ?? [];
    return list.length ? { done: list.filter((a) => a.achieved).length, total: list.length } : null;
  } catch {
    return null;
  }
};

// The game's banner from its store details, or the usual address when the store doesn't answer
const getImage = async (appid) => {
  try {
    const details = await getJson(`https://store.steampowered.com/api/appdetails?appids=${appid}&filters=basic`);
    return details[appid]?.data?.header_image ?? HEADER(appid);
  } catch {
    return HEADER(appid);
  }
};

const send = (res, status, body, cache) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  if (cache) res.setHeader('Cache-Control', cache);
  res.end(JSON.stringify(body));
};

export default async function handler(req, res) {
  const { STEAM_API_KEY: key, STEAM_ID: steamid } = process.env;
  if (!key || !steamid) return send(res, 500, { error: 'STEAM_API_KEY or STEAM_ID is not set' });

  try {
    const [summary, owned] = await Promise.all([
      getJson(`${STEAM}/ISteamUser/GetPlayerSummaries/v0002/?key=${key}&steamids=${steamid}`),
      getJson(`${STEAM}/IPlayerService/GetOwnedGames/v1/?key=${key}&steamid=${steamid}&include_appinfo=1&include_played_free_games=1`),
    ]);
    const player = summary.response.players[0] ?? {};
    const games = owned.response.games ?? [];

    // Only games in the library, since the others have no playtime to show
    const favorites = games
      .filter((g) => FAVORITES.includes(g.appid))
      .sort((a, b) => b.playtime_forever - a.playtime_forever);
    // Favorites already have their own box, so recently played skips them
    const recent = games
      .filter((g) => g.rtime_last_played && !FAVORITES.includes(g.appid))
      .sort((a, b) => b.rtime_last_played - a.rtime_last_played)
      .slice(0, RECENT_COUNT);

    // One achievements and one banner request per game, shared when a game is in more than one list
    const appids = [...new Set([...favorites, ...recent].map((g) => g.appid))];
    const [achievements, images] = await Promise.all([
      Promise.all(appids.map(async (appid) => [appid, await getAchievements(key, steamid, appid)])).then(Object.fromEntries),
      Promise.all(appids.map(async (appid) => [appid, await getImage(appid)])).then(Object.fromEntries),
    ]);

    // Minutes played: last two weeks, and all time. lastPlayed is a unix time in seconds.
    const toGame = (g) => ({
      name: g.name,
      image: images[g.appid],
      url: `https://store.steampowered.com/app/${g.appid}`,
      recent: g.playtime_2weeks ?? 0,
      total: g.playtime_forever ?? 0,
      lastPlayed: g.rtime_last_played || null,
      achievements: achievements[g.appid],
    });

    send(res, 200, {
      name: player.personaname,
      profile: player.profileurl,
      status: STATES[player.personastate] ?? 'offline',
      playing: player.gameextrainfo ?? null,
      recent: recent.map(toGame),
      favorites: favorites.map(toGame),
    }, 's-maxage=600, stale-while-revalidate=3600'); // Vercel's edge caches it for 10 minutes
  } catch (err) {
    send(res, 502, { error: err.message });
  }
}
