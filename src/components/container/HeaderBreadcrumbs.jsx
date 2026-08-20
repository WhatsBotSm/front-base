import React from "react";
import { cn } from "@/lib/utils";

export default function HeaderBreadcrumbs({ links, action, heading, moreLink = [], className }) {
  const moreLinks = Array.isArray(moreLink) ? moreLink : [moreLink].filter(Boolean);

  return (
    <div className={cn("mb-6 space-y-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {heading && (
            <h2 className="text-xl font-bold tracking-tight text-foreground truncate">{heading}</h2>
          )}
          {links?.length > 0 && (
            <nav className="flex items-center gap-1 mt-0.5 flex-wrap">
              {links.map((link, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span className="text-muted-foreground/40 text-xs">/</span>}
                  <span
                    className={cn(
                      "text-sm",
                      i === links.length - 1
                        ? "text-foreground font-medium"
                        : "text-muted-foreground",
                    )}
                  >
                    {link}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {moreLinks.map((href) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-sm text-primary hover:underline truncate"
        >
          {href}
        </a>
      ))}
    </div>
  );
}
