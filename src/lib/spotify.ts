const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID!;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET!;

let cachedToken: { value: string; expiresAt: number } | null = null;
let tokenPromise: Promise<string> | null = null;

async function getAppToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  if (tokenPromise) return tokenPromise;

  tokenPromise = (async () => {
    console.log("[spotify] requesting new app token...");
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`
        ).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    console.log("[spotify] token request status:", res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("[spotify] token request FAILED:", errorText);
      throw new Error(`Failed to get Spotify app token: ${errorText}`);
    }

    const data = (await res.json()) as {
      access_token: string;
      expires_in: number;
    };

    cachedToken = {
      value: data.access_token,
      expiresAt: Date.now() + (data.expires_in - 60) * 1000,
    };
    console.log("[spotify] token acquired, expires in", data.expires_in, "s");
    return cachedToken.value;
  })();

  try {
    return await tokenPromise;
  } finally {
    tokenPromise = null;
  }
}

export interface SpotifyTrack {
  title: string;
  artist: string;
  found: boolean;
  spotifyUrl?: string;
  albumImage?: string;
  previewUrl?: string;
}

export async function searchTrack(
  title: string,
  artist: string,
  retries = 2
): Promise<SpotifyTrack> {
  const token = await getAppToken();
  const q = `track:"${title}" artist:"${artist}"`;
  const params = new URLSearchParams({ q, type: "track", limit: "1" });

  const res = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 429 && retries > 0) {
    const retryAfter = Math.min(
      parseInt(res.headers.get("retry-after") || "10"),
      30
    );
    console.warn(
      `[spotify] 429 rate-limited on "${title}" — waiting ${retryAfter}s and retrying (${retries} left)`
    );
    await new Promise((r) => setTimeout(r, (retryAfter + 0.5) * 1000));
    return searchTrack(title, artist, retries - 1);
  }

  if (!res.ok) {
    const errorText = await res.text();
    console.error(
      `[spotify] search "${title} - ${artist}" failed:`,
      res.status,
      errorText.slice(0, 200)
    );
    return { title, artist, found: false };
  }

  const data = await res.json();
  const track = data.tracks?.items?.[0];

  if (!track) {
    console.log(`[spotify] no match for "${title} - ${artist}"`);
    return { title, artist, found: false };
  }

  return {
    title,
    artist,
    found: true,
    spotifyUrl: track.external_urls?.spotify,
    albumImage: track.album?.images?.[1]?.url ?? track.album?.images?.[0]?.url,
    previewUrl: track.preview_url ?? undefined,
  };
}

export async function searchTracks(
  tracks: { title: string; artist: string }[]
): Promise<SpotifyTrack[]> {
  // Prime the token cache with one serialized request before fanning out.
  await getAppToken();

  const batchSize = 4;
  const results: SpotifyTrack[] = [];
  console.log(`[spotify] searching ${tracks.length} tracks in batches of ${batchSize}...`);
  for (let i = 0; i < tracks.length; i += batchSize) {
    const batch = tracks.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((t) => searchTrack(t.title, t.artist))
    );
    results.push(...batchResults);
    const foundSoFar = results.filter((r) => r.found).length;
    console.log(
      `[spotify] batch ${i / batchSize + 1}: ${foundSoFar}/${results.length} found so far`
    );
    if (i + batchSize < tracks.length) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  const totalFound = results.filter((r) => r.found).length;
  console.log(`[spotify] DONE: ${totalFound}/${tracks.length} tracks found`);
  return results;
}
