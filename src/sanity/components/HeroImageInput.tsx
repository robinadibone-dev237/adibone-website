"use client";

import { Box, Card, Flex, Stack, Text } from "@sanity/ui";
import type { ImageValue, ObjectInputProps } from "sanity";
import { urlFor } from "../image";

// "Photo du haut de page" field, with a preview of what the site shows on a computer and on a phone.
// Same rules as HeroPhoto (components/templates/shared.tsx): the whole photo (the crop is not used),
// covering the header, centred on the hotspot (60% 40% without one), under the same dark shade.
// Header sizes measured on the site: about 1440 x 480 on a computer, 390 x 420 on a phone.

const DESKTOP_SHADE =
  "linear-gradient(180deg, rgba(6,12,20,.5) 0, rgba(6,12,20,0) 30%), linear-gradient(90deg, rgba(6,12,20,.82) 0%, rgba(6,12,20,.62) 38%, rgba(6,12,20,.18) 72%, rgba(6,12,20,0) 100%)";
const PHONE_SHADE = "rgba(6,12,20,.66)";

// White bars where the eyebrow, the title and the text sit.
function TextBars({ widths }: { widths: string[] }) {
  return (
    <div style={{ position: "absolute", left: "7%", top: "50%", transform: "translateY(-35%)", width: "86%" }}>
      {widths.map((w, i) => (
        <div
          key={i}
          style={{
            width: w,
            height: i === 1 ? 12 : 5,
            margin: i === 1 ? "6px 0 8px" : "0 0 5px",
            borderRadius: 3,
            background: i === 0 ? "#fbb040" : "rgba(255,255,255,.9)",
          }}
        />
      ))}
    </div>
  );
}

function Frame({
  src,
  position,
  ratio,
  shade,
  bars,
  label,
}: {
  src: string;
  position: string;
  ratio: string;
  shade: string;
  bars: string[];
  label: string;
}) {
  return (
    <Stack space={2}>
      <Text size={1} muted>
        {label}
      </Text>
      <div style={{ position: "relative", aspectRatio: ratio, overflow: "hidden", borderRadius: 4, background: "#0c141d" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Studio preview, not a site page */}
        <img
          src={src}
          alt=""
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: position }}
        />
        <div style={{ position: "absolute", inset: 0, background: shade }} />
        <TextBars widths={bars} />
      </div>
    </Stack>
  );
}

export function HeroImageInput(props: ObjectInputProps<ImageValue>) {
  const { value } = props;
  const asset = value?.asset;
  const hotspot = value?.hotspot;
  // Only the file: the site does not apply the crop, so the preview does not either.
  const src = asset?._ref ? urlFor({ asset }).width(1200).url() : null;
  const position = hotspot ? `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%` : "60% 40%";

  return (
    <Stack space={4}>
      {props.renderDefault(props)}
      {src && (
        <Card padding={3} radius={2} border tone="transparent">
          <Stack space={3}>
            <Text size={1} weight="semibold">
              Ce que montre le site
            </Text>
            <Flex gap={3} wrap="wrap" align="flex-end">
              <Box flex={3} style={{ minWidth: 240 }}>
                <Frame src={src} position={position} ratio="3 / 1" shade={DESKTOP_SHADE} bars={["14%", "48%", "38%"]} label="Ordinateur" />
              </Box>
              <Box style={{ width: 130 }}>
                <Frame src={src} position={position} ratio="390 / 420" shade={PHONE_SHADE} bars={["30%", "86%", "70%"]} label="Téléphone" />
              </Box>
            </Flex>
            <Text size={1} muted>
              Le texte est posé sur la gauche (sur téléphone, sur toute la photo). Pour garder une autre partie de la photo : bouton crayon
              sur l&apos;image, puis déplacer le cercle (« point d&apos;intérêt ») ; l&apos;aperçu suit. Le recadrage du cadre n&apos;est
              pas utilisé par le site.
            </Text>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
