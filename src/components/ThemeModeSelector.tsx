import React from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { MdOutlineSettingsSuggest } from "react-icons/md";
import { ThemeMode, useThemeMode } from "../hooks/useThemeMode";

type Props = {
  compact?: boolean;
};

const modes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { id: "light", label: "Light", icon: <FiSun size={14} /> },
  { id: "dark", label: "Dark", icon: <FiMoon size={14} /> },
  { id: "system", label: "System", icon: <MdOutlineSettingsSuggest size={16} /> },
];

export default function ThemeModeSelector({ compact = false }: Props) {
  const { themeMode, setThemeMode } = useThemeMode();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-gray-200 bg-white p-1 ${
        compact ? "gap-0.5" : "gap-1"
      }`}
      aria-label="Theme mode selector"
      role="group"
    >
      {modes.map((mode) => {
        const active = mode.id === themeMode;
        return (
          <button
            key={mode.id}
            onClick={() => setThemeMode(mode.id)}
            className={`inline-flex items-center justify-center rounded-full transition-colors ${
              compact ? "h-7 w-7" : "h-8 w-8"
            } ${
              active
                ? "bg-hushh-blue text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title={mode.label}
            aria-label={`Set ${mode.label} theme`}
          >
            {mode.icon}
          </button>
        );
      })}
    </div>
  );
}

