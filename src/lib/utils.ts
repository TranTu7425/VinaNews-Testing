import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as entities from 'entities'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function decodeHTMLEntities(text: string | null | undefined): string {
  if (!text) return ''
  return entities.decodeHTML(text)
}
