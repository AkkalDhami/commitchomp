import { Header } from "@/components/layouts/header"
import { Builder } from "@/components/shared/builder"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { SITE } from "@/lib/site"
import type { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: SITE.title, description: SITE.description },
}

const FAQ = [
  [
    "Can the game run inside a GitHub README?",
    "No. GitHub blocks scripts, so the README shows an image that links to the game.",
  ],
  ["Is it free?", "Yes. commitchomp is open source under the MIT license."],
  ["Do I need to sign in?", "No. You only enter a public GitHub username."],
  [
    "Does it work on phones?",
    "Yes. Swipe on the graph or use the on-screen buttons.",
  ],
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE.name,
  url: SITE.url,
  description: SITE.description,
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
}

export default function Home() {
  return (
    <Container className="space-y-12 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <div className="space-y-6">
        <Heading as="h1">Play snake on your GitHub contribution graph</Heading>
        <SubHeading>{SITE.description}</SubHeading>
      </div>

      <Builder />

      <section className="space-y-5">
        <Heading>How to add it to your profile</Heading>
        <ol className="list-decimal space-y-1.5 pl-5 text-muted-foreground">
          <li>Enter your GitHub username and pick a theme.</li>
          <li>Copy the README snippet.</li>
          <li>Paste it into your profile README and commit.</li>
        </ol>
      </section>

      <section className="space-y-6">
        <Heading>Questions</Heading>
        {FAQ.map(([question, answer]) => (
          <div key={question} className="space-y-2.5">
            <SubHeading as="h3">{question}</SubHeading>
            <p className="text-muted-foreground">{answer}</p>
          </div>
        ))}
      </section>
    </Container>
  )
}
