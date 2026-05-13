import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { searchTracks, SpotifyTrack } from "@/lib/spotify";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface GeneratedTrack {
  title: string;
  artist: string;
}

interface ClaudeResponse {
  title: string;
  vibeColor: string;
  tracks: GeneratedTrack[];
}

export async function POST(request: Request) {
  try {
    const { occasion } = await request.json();
    if (!occasion?.trim()) {
      return NextResponse.json(
        { error: "Occasion required" },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: `You are a record label A&R curating a one-of-one record for this occasion: "${occasion}"

Return JSON with three fields:

1. "title" — a 2-3 word lowercase album title following this EXACT formula:

   [UNIQUE ADJECTIVE] [PLAIN NOUN]

   Where:
   - The FIRST part is a STRIKING, UNUSUAL adjective. Strong preference for:
     • Invented compound words ("halflit", "creasecut", "synthsoft", "moondrift", "ambercut")
     • Hyphenated phrases ("moss-deep", "sun-soaked", "wide-cut", "low-hanging", "rust-edged", "salt-bleached")
     • Rare but real adjectives ("feverish", "gilded", "starless", "muffled", "burnished", "sodden", "lambent")
     • AVOID overused words: "slow", "fast", "long", "soft", "deep", "high", "low", "warm", "cool", "quiet", "rainy", "late", "early"
   - The SECOND part is a PLAIN, RECOGNIZABLE noun — workout, drive, study, brunch, dinner, run, focus, hours, room, light, shower, walk, drift, west, road.

   The first word should feel handpicked and original. The second word grounds it in the occasion so a stranger guesses it in one second.

   When the occasion mentions a GENRE, lean into that genre's specific vocabulary:
   - EDM / rave / techno: "strobe-cut", "neon-lit", "warehouse", "glowstick", "basslit", "voltage", "lazer-bright"
   - Jazz / lounge: "lamplit", "smoke-rim", "wine-warm", "velvet", "amber", "gilded"
   - Indie / folk: "moss-deep", "salt-bleached", "rust-edged", "muddied"
   - Hip-hop / rap: "citylit", "gold-tooth", "smoke-stack", "dialed-in", "asphalt"
   - Classical / orchestral: "marble", "vaulted", "long-form", "stained-glass"
   - Country / Americana: "dustlit", "bourbon-warm", "sunscorched", "rust-belt"

   Good examples:
   - "solidcore class, edm" → "strobe-cut workout" or "neon-lit pulse" or "warehouse fire"
   - "solidcore class, 50 minutes" → "halflit workout" or "creasecut workout" or "feverish pulse"
   - "rainy afternoon studying" → "moss-deep study" or "sodden focus" or "muffled hours"
   - "dinner party, jazz-leaning" → "lamplit dinner" or "wine-warm room" or "gilded table"
   - "road trip to LA" → "sunbleached drive" or "wide-cut west" or "amberlit road"
   - "morning coffee alone" → "first-thaw brew" or "lambent morning" or "ember-warm hours"
   - "studying for finals, 11pm" → "blue-lit study" or "late-burn focus" or "starless desk"

   BAD examples (too plain, recycled, or no connection):
   - "slow burn workout" — "slow" is too common
   - "fast pulse" — "fast" is too common
   - "long drive" — too literal, no flair
   - "concrete flux" — no occasion connection at all
   - "gridlock pulse" for an EDM workout — "gridlock" has nothing to do with EDM or working out

2. "vibeColor" — a single hex color that captures the mood. IMPORTANT: choose MUTED, DUSTY, SEPIA-LEANING tones — like an old record sleeve from the 70s left in the sun. Avoid saturated pure colors. Think: terracotta, sage, faded denim, mustard, plum, ochre, brick, moss, dusty rose. NOT bright red, NOT royal blue, NOT lime green. Examples of good colors: #B07A5C (warm terracotta), #8A9079 (sage), #6F7F8C (faded slate blue), #B59B6A (mustard), #7A6470 (plum), #94684A (clay).

3. "tracks" — exactly 20 real, well-known songs that match the energy, duration, and arc of the occasion. Pace them well (warmup → peak → cooldown if relevant). Strongly prefer popular/streaming-available mainstream tracks that are definitely on Spotify. AVOID remixes, edits, or featuring credits in the title — just the main song name and main artist. If a song is "Old Town Road by Lil Nas X ft. Billy Ray Cyrus", just write the title as "Old Town Road" and artist as "Lil Nas X".

Return ONLY a raw JSON object. No markdown code fences. No explanation. No prose. Format:
{"title": "...", "vibeColor": "#...", "tracks": [{"title": "...", "artist": "..."}, ...]}`,
        },
      ],
    });

    const content = message.content[0];
    const text = content.type === "text" ? content.text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "AI returned invalid format" },
        { status: 500 }
      );
    }

    const parsed: ClaudeResponse = JSON.parse(jsonMatch[0]);

    console.log(`[generate] occasion: "${occasion}"`);
    console.log(`[generate] title: "${parsed.title}", color: ${parsed.vibeColor}`);
    console.log(`[generate] Claude returned ${parsed.tracks.length} tracks`);
    if (parsed.tracks.length > 0) {
      console.log(`[generate] sample tracks:`, parsed.tracks.slice(0, 3));
    }

    const searched: SpotifyTrack[] = await searchTracks(parsed.tracks);
    const tracks = searched.filter((t) => t.found).slice(0, 15);

    if (tracks.length === 0) {
      return NextResponse.json(
        {
          error:
            "Couldn't match any tracks on Spotify. Please try again in a moment.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      occasion,
      title: parsed.title,
      vibeColor: parsed.vibeColor,
      tracks,
      totalCount: tracks.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
