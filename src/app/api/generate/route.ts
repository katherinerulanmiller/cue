import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { searchTrack, SpotifyTrack } from "@/lib/spotify";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface GeneratedTrack {
  title: string;
  artist: string;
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
      max_tokens: 3000,
      messages: [
        {
          role: "user",
          content: `Generate a playlist for this occasion: "${occasion}"

Return 40 real, well-known songs that match the energy, duration, and vibe of the occasion. Prefer popular/streaming-available tracks since we'll be filtering them against Spotify. Think carefully about pacing — e.g., a Solidcore class wants warmup energy, building intensity, peak, cooldown.

Return ONLY a raw JSON array. No markdown code fences. No explanation. No prose. Format:
[{"title": "Song Name", "artist": "Artist Name"}, ...]`,
        },
      ],
    });

    const content = message.content[0];
    const text = content.type === "text" ? content.text : "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "AI returned invalid format" },
        { status: 500 }
      );
    }

    const generated: GeneratedTrack[] = JSON.parse(jsonMatch[0]);

    const searched: SpotifyTrack[] = await Promise.all(
      generated.map((t) => searchTrack(t.title, t.artist))
    );

    const tracks = searched.filter((t) => t.found).slice(0, 25);

    return NextResponse.json({
      occasion,
      tracks,
      totalCount: tracks.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
