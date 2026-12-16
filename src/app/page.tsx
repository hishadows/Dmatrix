import PublicHome from "@/components/PublicHome";
import { businessJsonLd, jsonLdScript } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(businessJsonLd())} />
      <PublicHome />
    </>
  );
}
