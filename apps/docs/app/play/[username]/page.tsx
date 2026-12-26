import { parseTheme, parseYear, validUser } from "@/lib/params"
import { CommitChomp } from "commitchomp/react"
import { notFound } from "next/navigation"

export default async function Play({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ theme?: string; year?: string }>
}) {
  const { username } = await params
  if (!validUser(username)) notFound()
  const { theme, year } = await searchParams

  return (
    <main>
      <h1>{username}</h1>
      <CommitChomp
        username={username}
        theme={parseTheme(theme)}
        year={parseYear(year)}
        showMonths
        showTotal
        showBest
      />
      <CommitChomp username={"akkaldhami"} showMonths showTotal showBest />
    </main>
  )
}
