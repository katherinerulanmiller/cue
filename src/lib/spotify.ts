const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID!;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET!;

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAppToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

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

  if (!res.ok) {
    const errorText = await res.text();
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
  return cachedToken.value;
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
  artist: string
): Promise<SpotifyTrack> {
  const token = await getAppToken();
  const q = `track:"${title}" artist:"${artist}"`;
  const params = new URLSearchParams({ q, type: "track", limit: "1" });

  const res = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return { title, artist, found: false };
  }

  const data = await res.json();
  const track = data.tracks?.items?.[0];

  if (!track) {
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
