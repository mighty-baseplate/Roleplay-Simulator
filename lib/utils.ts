import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const LIGHT_THEME_COLORS = ["#FFD700", "#00CED1", "#39FF14"]

export function needsDarkText(themeColor: string) {
  return LIGHT_THEME_COLORS.includes(themeColor)
}
