import { ArrowUpRight } from "lucide-react";

import { Brand } from "./brand";
import { featureItems } from "./landing-data";
import { navigationLinks } from "./navigation-links";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background" id="contact">
      <div className="mx-auto max-w-7xl px-page py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Brand />
            <p className="mt-4 text-sm leading-6 text-secondary">
              A thoughtful learning companion to help students study with
              clarity, practice with purpose, and keep moving forward.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Explore</h2>
            <ul className="mt-4 space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <a
                    className="text-sm text-secondary transition-colors hover:text-foreground"
                    href={link.href}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Features</h2>
            <ul className="mt-4 space-y-3">
              {featureItems.map((feature) => (
                <li key={feature.id}>
                  <a
                    className="text-sm text-secondary transition-colors hover:text-foreground"
                    href={`#${feature.id}`}
                  >
                    {feature.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Contact</h2>
            <p className="mt-4 text-sm leading-6 text-secondary">
              Contact details coming soon.
            </p>
            <a
              className="mt-4 inline-flex items-center gap-1 text-sm text-secondary transition-colors hover:text-foreground"
              href="#home"
            >
              Back to top
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Created &amp; Developed by
              </p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                Awais Ali Marfani
              </p>
              <p className="mt-1 text-xs text-secondary">
                Full-Stack Developer · Creator of StudyMate AI
              </p>
            </div>
            <p className="text-xs text-secondary sm:text-right">
              © 2026 StudyMate AI. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
