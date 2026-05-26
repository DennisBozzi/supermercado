import type { ComponentType, SVGProps } from "react"

import {
  GmailIcon,
  ICloudIcon,
  OutlookIcon,
  ProtonIcon,
  YahooIcon,
} from "@/features/auth/email-providers/icons"

export type MailProvider = {
  name: string
  inboxUrl: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

type ProviderDef = MailProvider & { domains: string[] }

const PROVIDERS: ProviderDef[] = [
  {
    name: "Gmail",
    inboxUrl: "https://mail.google.com",
    Icon: GmailIcon,
    domains: ["gmail.com", "googlemail.com"],
  },
  {
    name: "Outlook",
    inboxUrl: "https://outlook.live.com/mail/",
    Icon: OutlookIcon,
    domains: [
      "outlook.com",
      "outlook.com.br",
      "hotmail.com",
      "hotmail.com.br",
      "live.com",
      "msn.com",
    ],
  },
  {
    name: "Yahoo Mail",
    inboxUrl: "https://mail.yahoo.com",
    Icon: YahooIcon,
    domains: ["yahoo.com", "yahoo.com.br", "ymail.com", "rocketmail.com"],
  },
  {
    name: "iCloud Mail",
    inboxUrl: "https://www.icloud.com/mail",
    Icon: ICloudIcon,
    domains: ["icloud.com", "me.com", "mac.com"],
  },
  {
    name: "Proton Mail",
    inboxUrl: "https://mail.proton.me",
    Icon: ProtonIcon,
    domains: ["proton.me", "protonmail.com", "pm.me", "protonmail.ch"],
  },
]

/** Returns null for unknown domains so the caller can hide the inbox button. */
export function resolveMailProvider(email: string): MailProvider | null {
  const at = email.lastIndexOf("@")
  if (at === -1 || at === email.length - 1) return null
  const domain = email.slice(at + 1).trim().toLowerCase()

  for (const provider of PROVIDERS) {
    if (provider.domains.includes(domain)) return provider
  }
  return null
}
