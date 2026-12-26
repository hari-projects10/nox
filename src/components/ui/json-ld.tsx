/** Structured data for search engines and AI assistants. Escaped, so no
    value can close the script tag it sits in. A page puts it last: what is
    seen arrives first, and it compresses against the same words above it. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
