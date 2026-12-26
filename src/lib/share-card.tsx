import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { LOGO_RATIO, LOGO_VIEWBOX, SPARKLE, WORDMARK } from "@/components/layout/logo";

/*
 * The card shown wherever a link to the site is shared, drawn once at build
 * time: the aurora ground, the logo and the page's own words, in the site's
 * face. Inter ships in assets/fonts as static TTFs, the only kind the
 * renderer reads; next/og's bundled face set uneven word gaps.
 *
 * The pictures are JPEGs in assets/cards, as the renderer cannot read WebP:
 * <service>.jpg is that page's picture, cut to the panel (452x550).
 *
 * Sent as a JPEG. WhatsApp wants previews under 600KB, and a photograph in
 * the renderer's own PNG goes well past that.
 */

export const CARD_SIZE = { width: 1200, height: 630 };
export const CARD_TYPE = "image/jpeg";

/** The aurora's washes (aurora-field.tsx), layered on the ground itself:
    positioned blobs come out with hard edges in this renderer. */
const AURORA = [
  "radial-gradient(circle at 8% 0%, rgba(226,232,240,1) 0%, rgba(226,232,240,0) 55%)",
  "radial-gradient(circle at 96% 18%, rgba(224,231,255,1) 0%, rgba(224,231,255,0) 50%)",
  "radial-gradient(circle at 40% 120%, rgba(243,232,255,1) 0%, rgba(243,232,255,0) 55%)",
].join(", ");

/** The About page's night, with a little of its blue light in the corners. */
const NIGHT = [
  "radial-gradient(circle at 100% 0%, rgba(30,64,140,0.55) 0%, rgba(30,64,140,0) 60%)",
  "radial-gradient(circle at 0% 110%, rgba(20,46,104,0.5) 0%, rgba(20,46,104,0) 55%)",
].join(", ");

const LOGO_HEIGHT = 52;
const PANEL = { width: 452, height: 550, gap: 14 };

const asset = (...path: string[]) => readFile(join(process.cwd(), "assets", ...path));
const picture = async (file: string) =>
  `url(data:image/jpeg;base64,${(await asset("cards", file)).toString("base64")})`;

export async function shareCard({
  headline,
  line,
  pictures = [],
  dark = false,
}: {
  headline: string;
  line: string;
  /** One fills the panel on the right; several share it, two to a row. */
  pictures?: string[];
  /** White on the About page's night blue, instead of the aurora. */
  dark?: boolean;
}) {
  const [regular, medium, ...panel] = await Promise.all([
    asset("fonts", "Inter-Regular.ttf"),
    asset("fonts", "Inter-Medium.ttf"),
    ...pictures.map(picture),
  ]);

  const beside = panel.length > 0;
  const rows = Math.ceil(panel.length / 2);
  const tile =
    panel.length > 1
      ? { width: (PANEL.width - PANEL.gap) / 2, height: (PANEL.height - PANEL.gap * (rows - 1)) / rows }
      : PANEL;
  /* Every still is cut to the panel's own shape: in a shorter tile it keeps
     its width and shows its middle. In pixels, as the renderer does not
     centre a picture the way browsers do. */
  const height = (tile.width / PANEL.width) * PANEL.height;
  const ink = dark ? "#ffffff" : "#111111";

  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          padding: beside ? "40px 40px 40px 72px" : "72px 84px 80px",
          backgroundColor: dark ? "#02060f" : "#f9f9f9",
          backgroundImage: dark ? NIGHT : AURORA,
          color: ink,
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: beside ? 596 : "100%",
            padding: beside ? "28px 0 30px" : 0,
          }}
        >
          <svg width={LOGO_HEIGHT * LOGO_RATIO} height={LOGO_HEIGHT} viewBox={LOGO_VIEWBOX}>
            <path d={WORDMARK} fill={ink} fillRule="evenodd" />
            <path d={SPARKLE} fill={ink} />
          </svg>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                maxWidth: 1000,
                fontSize: beside ? 68 : 96,
                fontWeight: 500,
                lineHeight: beside ? 1 : 0.95,
                letterSpacing: beside ? -2.7 : -3.8,
              }}
            >
              {headline}
            </div>
            <div
              style={{
                marginTop: beside ? 24 : 30,
                maxWidth: beside ? 540 : 760,
                fontSize: beside ? 27 : 30,
                lineHeight: 1.4,
                color: dark ? "#c3cad8" : "#43434f",
              }}
            >
              {line}
            </div>
          </div>
        </div>

        {beside && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignContent: "space-between",
              width: PANEL.width,
              height: PANEL.height,
            }}
          >
            {panel.map((image, i) => (
              <div
                key={i}
                style={{
                  width: tile.width,
                  height: tile.height,
                  borderRadius: panel.length > 1 ? 20 : 34,
                  backgroundImage: image,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${tile.width}px ${height}px`,
                  backgroundPosition: `0px ${(tile.height - height) / 2}px`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    ),
    {
      ...CARD_SIZE,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: medium, weight: 500, style: "normal" },
      ],
    },
  );

  const jpeg = await sharp(await card.arrayBuffer())
    .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": CARD_TYPE } });
}
