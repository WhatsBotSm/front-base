import React from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

const NavItem = ({ item, pathDirect, onClick, collapsed = false }) => {
  const navigate = useNavigate();
  const Icon = item.icon;
  const selected = pathDirect === item.href;

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) {
      onClick();
    } else if (item.external) {
      window.open(item.href, "_blank", "noopener noreferrer");
    } else {
      navigate(item.href || item.path || "/");
    }
  };

  const inner = (
    <button
      onClick={handleClick}
      disabled={item.disabled}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "group relative w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors text-left appearance-none border-0 bg-transparent shadow-none outline-none ring-0",
        "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
        selected && "text-sidebar-primary bg-sidebar-accent font-semibold",
        collapsed && "justify-center px-2",
        item.disabled && "pointer-events-none opacity-50",
      )}
    >
      {selected && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-full bg-sidebar-primary" />
      )}

      {Icon && (
        <Icon
          size={18}
          strokeWidth={selected ? 2.25 : 1.75}
          className={cn(
            "shrink-0 transition-colors",
            selected
              ? "text-sidebar-primary"
              : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground",
          )}
        />
      )}

      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.name || item.title}</span>
          {item.badge && (
            <Badge
              variant="secondary"
              className="ml-auto h-5 px-1.5 text-[10px] bg-primary/10 text-primary border-0"
            >
              {item.badge}
            </Badge>
          )}
        </>
      )}
    </button>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{inner}</TooltipTrigger>
        <TooltipContent side="right">{item.name || item.title}</TooltipContent>
      </Tooltip>
    );
  }

  return inner;
};

NavItem.propTypes = {
  item: PropTypes.object.isRequired,
  pathDirect: PropTypes.string,
  onClick: PropTypes.func,
  collapsed: PropTypes.bool,
};

export default NavItem;
