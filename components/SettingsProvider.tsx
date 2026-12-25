"use client";

import React, { createContext, useContext } from "react";
import { defaultSettings, type SiteSettings } from "@/lib/settings";

const SettingsContext = createContext<SiteSettings>(defaultSettings);

/** Makes the admin-editable site settings available to every client component. */
export default function SettingsProvider({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
