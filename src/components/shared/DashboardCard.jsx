import React from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

const DashboardCard = ({
  title,
  titleAling,
  subtitle,
  children,
  action,
  footer,
  cardheading,
  headtitle,
  headsubtitle,
  middlecontent,
  dense = false,
  className,
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-sm transition-shadow duration-200 hover:shadow-md surface-card",
      className,
    )}
  >
    {cardheading ? (
      <>
        <div className="surface-table-header px-5 py-4 border-b border-border/60">
          <h3 className="text-base font-semibold text-foreground">{headtitle}</h3>
          {headsubtitle && <p className="mt-0.5 text-sm text-muted-foreground">{headsubtitle}</p>}
        </div>
      </>
    ) : (
      <div className={cn(dense ? "p-4" : "p-5")}>
        {title && (
          <div
            className={cn(
              "flex items-center justify-between gap-3 mb-4",
              titleAling && `text-${titleAling}`,
            )}
          >
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-foreground truncate">{title}</h3>
              {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}
        {children}
      </div>
    )}
    {middlecontent}
    {footer}
  </div>
);

DashboardCard.propTypes = {
  title: PropTypes.node,
  titleAling: PropTypes.string,
  subtitle: PropTypes.node,
  children: PropTypes.node,
  action: PropTypes.node,
  footer: PropTypes.node,
  cardheading: PropTypes.bool,
  headtitle: PropTypes.node,
  headsubtitle: PropTypes.node,
  middlecontent: PropTypes.node,
  dense: PropTypes.bool,
  className: PropTypes.string,
};

export default DashboardCard;
