import React from "react";
import { Button } from "@/components/ui/button";
import img1 from "@/assets/images/backgrounds/rocket.png";

export const Upgrade = () => (
  <div className="m-3 p-3 rounded-lg bg-primary/8 flex items-center gap-3">
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-foreground mb-2">Unlimited Access</p>
      <Button asChild size="sm">
        <a href="https://whatsbotsm.com/" target="_blank" rel="noopener noreferrer">
          Upgrade
        </a>
      </Button>
    </div>
    <img alt="Rocket" src={img1} width={72} className="-mt-6 shrink-0" />
  </div>
);
