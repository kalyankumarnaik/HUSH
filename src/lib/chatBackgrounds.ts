import type { CSSProperties } from "react";
import type { ChatBackground } from "@/types/hush";

export interface BackgroundPreset {
  id: string;
  label: string;
  style: CSSProperties;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: "classic-blue",
    label: "Classic Blue",
    style: {
      backgroundColor: "#EFF6FF",
      backgroundImage:
        "radial-gradient(rgba(37, 99, 235, 0.085) 1px, transparent 1px)",
      backgroundSize: "22px 22px",
    },
  },
  {
    id: "pure-white",
    label: "Pure White",
    style: {
      backgroundColor: "#FFFFFF",
    },
  },
  {
    id: "sky-gradient",
    label: "Sky Horizon",
    style: {
      background:
        "linear-gradient(135deg, #DBEAFE 0%, #FFFFFF 52%, #E0F2FE 100%)",
    },
  },
  {
    id: "arctic-grid",
    label: "Blue Grid",
    style: {
      backgroundColor: "#F8FAFF",
      backgroundImage:
        "linear-gradient(to right, rgba(37,99,235,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.06) 1px, transparent 1px)",
      backgroundSize: "28px 28px",
    },
  },
  {
    id: "ocean-mist",
    label: "Royal Cobalt",
    style: {
      background:
        "linear-gradient(155deg, #1E3A8A 0%, #2563EB 52%, #60A5FA 100%)",
    },
  },
];

export function resolveChatBackgroundStyle(bg?: ChatBackground): CSSProperties {
  if (!bg || bg.kind === "default") {
    return BACKGROUND_PRESETS[0].style;
  }
  if (bg.kind === "preset") {
    return (
      BACKGROUND_PRESETS.find((p) => p.id === bg.value)?.style ??
      BACKGROUND_PRESETS[0].style
    );
  }
  if (bg.kind === "image" && bg.value) {
    return {
      backgroundImage: `url("${bg.value}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  }
  return BACKGROUND_PRESETS[0].style;
}
