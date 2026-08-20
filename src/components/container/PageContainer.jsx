import React from "react";
import PropTypes from "prop-types";
import { Helmet } from "react-helmet";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PageContainer = ({
  title,
  description,
  pageTitle,
  pageSubtitle,
  breadcrumbs,
  actions,
  children,
  className,
}) => (
  <div className={cn("space-y-6", className)}>
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
    </Helmet>

    {(pageTitle || breadcrumbs?.length > 0 || actions) && (
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          {breadcrumbs?.length > 0 && (
            <nav className="flex items-center gap-1 mb-1.5">
              {breadcrumbs.map((b, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-sm",
                      i === breadcrumbs.length - 1
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground",
                    )}
                  >
                    {b}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          )}
          {pageTitle && (
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{pageTitle}</h1>
          )}
          {pageSubtitle && (
            <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{pageSubtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    )}

    {children}
  </div>
);

PageContainer.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  pageTitle: PropTypes.node,
  pageSubtitle: PropTypes.node,
  breadcrumbs: PropTypes.arrayOf(PropTypes.node),
  actions: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default PageContainer;
