'use client'

import Image from 'next/image'
import { useSiteInfo } from '@/lib/use-site-info'
import Link from 'next/link'
import { AFRIVIA_NAVIGATION } from '@/lib/constants'

export function Footer() {
  const info = useSiteInfo()
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Image src="/afrivia-logo.png" alt="AFRIVIA logo" width={48} height={47} />
              <span className="text-xl font-bold">{info.name}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {info.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold mb-4">Navigation</h3>
            <ul className="space-y-2">
              {AFRIVIA_NAVIGATION.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={`https://wa.me/${info.whatsapp[0].replace(/\+/g, '')}`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  WhatsApp: {info.whatsapp[0]}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${info.email}`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {info.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AFRIVIA INC. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
