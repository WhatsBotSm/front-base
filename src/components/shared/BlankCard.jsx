import React from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

const BlankCard = ({ children, className }) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-sm transition-shadow duration-200 hover:shadow-md surface-card",
      className,
    )}
  >
    {children}
  </div>
);

BlankCard.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};

export default BlankCard;
