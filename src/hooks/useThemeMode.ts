import { useCallback, useEffect, useMemo, useState } from "react";
import { useColorMode } from "@chakra-ui/react";

export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "hushh.theme.mode";

function getSystemMode(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyDocumentTheme(mode: "light" | "dark") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
}

export function useThemeMode() {
  const { colorMode, setColorMode } = useColorMode();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");

  const applyMode = useCallback(
    (mode: ThemeMode) => {
      const resolved = mode === "system" ? getSystemMode() : mode;
      applyDocumentTheme(resolved);
      if (mode === "system") {
        setColorMode(resolved);
      } else {
        setColorMode(mode);
      }
    },
    [setColorMode]
  );

  useEffect(() => {
    const saved = (localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ?? "system";
    setThemeModeState(saved);
    applyMode(saved);
  }, [applyMode]);

  useEffect(() => {
    if (themeMode !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyMode("system");
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [themeMode, applyMode]);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      localStorage.setItem(STORAGE_KEY, mode);
      setThemeModeState(mode);
      applyMode(mode);
    },
    [applyMode]
  );

  const effectiveMode = useMemo(() => colorMode, [colorMode]);

  return {
    themeMode,
    effectiveMode,
    setThemeMode,
  };
}

