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
    <Container className="space-y-12 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
    </Container>
  )
}
