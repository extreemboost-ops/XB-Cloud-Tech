import { siteConfig } from "./siteConfig.js"

export const annualPrice = (monthlyPrice: number) =>
  monthlyPrice * siteConfig.pricing.annualMonthsCharged

export const annualMonthlyEquivalent = (monthlyPrice: number) =>
  annualPrice(monthlyPrice) / 12
