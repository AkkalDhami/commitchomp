import { fetchContributions, renderSvg } from "commitchomp"
import { parseTheme, parseYear, validUser } from "@/lib/params"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const username = (await params).file.replace(/\.svg$/, "")
  if (!validUser(username))
    return new Response("Invalid username", { status: 400 })

  const query = new URL(request.url).searchParams
  try {
    const grid = await fetchContributions(username, {
      year: parseYear(query.get("year")),
    })
    const svg = renderSvg(grid, {
      theme: parseTheme(query.get("theme")),
      mode: query.get("mode") === "dark" ? "dark" : "light",
      animate: query.get("animate") !== "false",
    })

    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    })
  } catch {
    return new Response("Could not load contributions", { status: 502 })
  }
}
