import React from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

const NavGroup = ({ item, collapsed = false }) => {
  if (collapsed) {
    return <div className="mx-3 my-2 h-px bg-sidebar-foreground/8" />;
  }

  return (
    <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-widest text-sidebar-foreground/40 select-none">
      {item.subheader}
    </p>
  );
};

NavGroup.propTypes = {
  item: PropTypes.object,
  collapsed: PropTypes.bool,
};

export default NavGroup;
