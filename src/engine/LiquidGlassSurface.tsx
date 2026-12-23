import React, { useId, useMemo } from "react";
import {
  GlassMode,
  GlassVariant,
  resolveGlassTokens,
} from "./liquidGlass";
import { LiquidGlassConfig } from "./types";

const IOR = 1.5;
const SAMPLES = 256;
const MAX_MAGNIFY = 3;

const normalizeVec = (x: number, y: number): [number, number] => {
  const len = Math.hypot(x, y) || 1;
  return [x / len, y / len];
};

const LIGHT_DIR = normalizeVec(-0.45, -0.89);

const squircleHeight = (x: number): number => {
  return Math.pow(1 - Math.pow(1 - x, 4), 0.25);
};

const profileCache = new Map<string, Float32Array>();

const getRefractionProfile = (thickness: number, ratio: number): Float32Array => {
  const key = `${Math.round(thickness * 100)}:${Math.round(ratio * 100)}`;
  const cached = profileCache.get(key);
  if (cached) {
    return cached;
  }
  const out = new Float32Array(SAMPLES);
  let maxVal = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const x = Math.min(Math.max((i + 0.5) / SAMPLES, 1e-4), 1 - 1e-4);
    const dx = 1e-3;
    const slope =
      ((squircleHeight(Math.min(x + dx, 1)) -
        squircleHeight(Math.max(x - dx, 0))) /
        (2 * dx)) *
      thickness;
    const incidence = Math.atan(slope);
    const refracted = Math.asin(Math.sin(incidence) / IOR);
    const depth = thickness * (squircleHeight(x) + 0.35);
    const push = Math.tan(incidence - refracted) * depth;
    out[i] = push;
    if (push > maxVal) {
      maxVal = push;
    }
  }
  for (let i = 0; i < SAMPLES; i++) {
    out[i] /= maxVal || 1;
  }
  const step = (1 - 1 / MAX_MAGNIFY) / Math.max(ratio, 1e-3) / SAMPLES;
  for (let i = SAMPLES - 2; i >= 0; i--) {
    out[i] = Math.min(out[i], out[i + 1] + step);
  }
  profileCache.set(key, out);
  return out;
};

type LensMapPair = {
  displacement: string;
  specular: string;
};

const mapCache = new Map<string, LensMapPair>();

const buildLensMaps = (
  w: number,
  h: number,
  r: number,
  bezel: number,
  push: number,
  thickness: number,
  specular: number,
  dark: boolean
): LensMapPair | null => {
  if (typeof document === "undefined" || w < 8 || h < 8) {
    return null;
  }
  const cw = Math.round(w);
  const ch = Math.round(h);
  const cr = Math.min(Math.round(r), Math.floor(cw / 2), Math.floor(ch / 2));
  const key = `${cw}x${ch}:${cr}:${Math.round(bezel)}:${Math.round(push)}:${Math.round(specular * 100)}:${dark ? 1 : 0}`;
  const existing = mapCache.get(key);
  if (existing) {
    return existing;
  }

  const disp = document.createElement("canvas");
  const spec = document.createElement("canvas");
  disp.width = spec.width = cw;
  disp.height = spec.height = ch;
  const dctx = disp.getContext("2d");
  const sctx = spec.getContext("2d");
  if (!dctx || !sctx) {
    return null;
  }

  const dImg = dctx.createImageData(cw, ch);
  const sImg = sctx.createImageData(cw, ch);
  const D = dImg.data;
  const S = sImg.data;
  const rim = Math.max(bezel, 1);
  const profile = getRefractionProfile(thickness, push / rim);
  const hw = cw / 2;
  const hh = ch / 2;

  for (let y = 0; y < ch; y++) {
    const py = y + 0.5 - hh;
    for (let x = 0; x < cw; x++) {
      const px = x + 0.5 - hw;
      const idx = (y * cw + x) * 4;
      const qx = Math.abs(px) - (hw - cr);
      const qy = Math.abs(py) - (hh - cr);
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const inside = Math.min(Math.max(qx, qy), 0);
      const d = cr - outside - inside;

      D[idx] = 128;
      D[idx + 1] = 128;
      D[idx + 2] = 128;
      D[idx + 3] = 255;

      if (d <= 0 || d >= rim) {
        continue;
      }

      let nx: number;
      let ny: number;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        nx = qx / len;
        ny = qy / len;
      } else if (qx > qy) {
        nx = 1;
        ny = 0;
      } else {
        nx = 0;
        ny = 1;
      }
      if (px < 0) {
        nx = -nx;
      }
      if (py < 0) {
        ny = -ny;
      }

      const t = d / rim;
      const mag = profile[Math.min(SAMPLES - 1, Math.floor(t * SAMPLES))];
      D[idx] = 128 - nx * mag * 127;
      D[idx + 1] = 128 - ny * mag * 127;

      const facing = nx * LIGHT_DIR[0] + ny * LIGHT_DIR[1];
      const lit =
        Math.pow(Math.max(facing, 0), 1.6) +
        (dark ? 0.2 : 0.55) * Math.pow(Math.max(-facing, 0), 1.6);
      const line = Math.exp(-d / (dark ? 0.7 : 0.9));
      const sheen = (dark ? 0.06 : 0.22) * Math.pow(1 - t, 2.4);
      const alpha = Math.min(1, (line * 0.95 + sheen) * (0.18 + 0.82 * lit)) * specular;

      S[idx] = 255;
      S[idx + 1] = 255;
      S[idx + 2] = 255;
      S[idx + 3] = Math.round(alpha * 255);
    }
  }

  dctx.putImageData(dImg, 0, 0);
  sctx.putImageData(sImg, 0, 0);
  const result = {
    displacement: disp.toDataURL(),
    specular: spec.toDataURL(),
  };
  mapCache.set(key, result);
  return result;
};

export type LiquidGlassSurfaceProps = {
  width: number;
  height: number;
  radius: number;
  variant?: GlassVariant;
  mode?: GlassMode;
  refract?: boolean;
  overrides?: Partial<LiquidGlassConfig>;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
  width,
  height,
  radius,
  variant = "regular",
  mode = "light",
  refract = true,
  overrides,
  style,
  children,
}) => {
  const rawId = useId();
  const filterId = `lg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tokens = resolveGlassTokens(variant, mode, overrides);
  const dark = mode === "dark";

  const shortSide = Math.min(width, height);
  const clampedRadius = Math.min(radius, width / 2, height / 2);
  const bezel = Math.min(shortSide * tokens.bezelShare, tokens.maxBezel, shortSide / 2);
  const push = Math.min(bezel * tokens.pushShare * tokens.refraction, tokens.maxPush);
  const effectiveChroma = tokens.chroma * (dark ? 0.5 : 1);

  const maps = useMemo(() => {
    if (!refract || tokens.refraction <= 0.01) {
      return null;
    }
    return buildLensMaps(
      width,
      height,
      clampedRadius,
      bezel,
      push,
      tokens.thickness,
      tokens.rimLight,
      dark
    );
  }, [
    refract,
    tokens.refraction,
    width,
    height,
    clampedRadius,
    bezel,
    push,
    tokens.thickness,
    tokens.rimLight,
    dark,
  ]);

  const backdropValue = maps
    ? `saturate(${tokens.saturation}%) brightness(${tokens.luma}) url(#${filterId})`
    : `blur(${tokens.blur}px) saturate(${tokens.saturation}%) brightness(${tokens.luma})`;

  const scaleR = (2 * push).toFixed(2);
  const scaleG = (2 * push * (1 + effectiveChroma)).toFixed(2);
  const scaleB = (2 * push * (1 + effectiveChroma * 2)).toFixed(2);

  return (
    <div
      style={{
        position: "relative",
        isolation: "isolate",
        width,
        height,
        borderRadius: clampedRadius,
        backgroundColor: tokens.tint,
        backdropFilter: backdropValue,
        WebkitBackdropFilter: backdropValue,
        boxShadow: `${tokens.rimShadow}, ${tokens.shadow}`,
        ...style,
      }}
    >
      {maps ? (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: "absolute", pointerEvents: "none" }}
        >
          <defs>
            <filter
              id={filterId}
              x="0"
              y="0"
              width={Math.round(width)}
              height={Math.round(height)}
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={tokens.frostPx}
                edgeMode="duplicate"
                result="frost"
              />
              <feImage
                href={maps.displacement}
                x="0"
                y="0"
                width={Math.round(width)}
                height={Math.round(height)}
                preserveAspectRatio="none"
                result="map"
              />
              <feDisplacementMap
                in="frost"
                in2="map"
                scale={scaleR}
                xChannelSelector="R"
                yChannelSelector="G"
                result="bendR"
              />
              <feColorMatrix
                in="bendR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="r"
              />
              <feDisplacementMap
                in="frost"
                in2="map"
                scale={scaleG}
                xChannelSelector="R"
                yChannelSelector="G"
                result="bendG"
              />
              <feColorMatrix
                in="bendG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="g"
              />
              <feDisplacementMap
                in="frost"
                in2="map"
                scale={scaleB}
                xChannelSelector="R"
                yChannelSelector="G"
                result="bendB"
              />
              <feColorMatrix
                in="bendB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="b"
              />
              <feBlend in="r" in2="g" mode="screen" result="rg" />
              <feBlend in="rg" in2="b" mode="screen" result="bent" />
              <feImage
                href={maps.specular}
                x="0"
                y="0"
                width={Math.round(width)}
                height={Math.round(height)}
                preserveAspectRatio="none"
                result="spec"
              />
              <feComposite in="spec" in2="bent" operator="over" />
            </filter>
          </defs>
        </svg>
      ) : null}

      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: clampedRadius,
          pointerEvents: "none",
          background: `linear-gradient(180deg, ${tokens.glow}, transparent min(55%, 22px))`,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: clampedRadius,
          padding: 1,
          pointerEvents: "none",
          background: `linear-gradient(180deg, ${tokens.edgeTop} 0%, ${tokens.edgeSide} 38%, ${tokens.edgeLow} 76%, ${tokens.edgeBottom} 100%)`,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};
