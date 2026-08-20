import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSignOut, useAuthUser, useIsAuthenticated } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext";
import { useFirebase } from "@/contexts/FirebaseContext";
import { useLocation } from "react-router";
import { User, Phone, Bot, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ProfileImg from "@/assets/images/profile/user-1.jpg";

const iBot = {
  idbot: 0,
  namebot: "namebot",
  info: { phoneBot: "phoneBot", namePerson: "namePerson" },
};

const Profile = () => {
  const { updApp, App } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const signOut = useSignOut();
  const { logoutFb } = useFirebase();
  const auth = useAuthUser();
  const [bot, setBot] = useState(iBot);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/auth/login");
    } else if (location.pathname === "/") {
      navigate("/panel");
    }
  }, [isAuthenticated, location.pathname, navigate]);

  useEffect(() => {
    setBot(App?.configbot);
  }, [App]);

  const logout = async () => {
    await updApp(null);
    await logoutFb();
    signOut();
    return navigate("/auth/login", { replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center rounded-full appearance-none border-0 bg-transparent shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={ProfileImg} alt="Perfil" />
            <AvatarFallback className="text-xs">
              {(bot?.namePerson || "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">
              {bot?.namePerson || "Usuario"}
            </span>
            <span className="text-xs text-muted-foreground">{bot?.namebot || "Bot"}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem className="gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          {bot?.namePerson || "NamePersona"}
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2">
          <Phone className="h-4 w-4 text-muted-foreground" />
          {bot?.phoneBot || "5215555555555"}
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2">
          <Bot className="h-4 w-4 text-muted-foreground" />
          {bot?.namebot || "NameBot"}
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={logout}
          className="gap-2 text-destructive focus:text-destructive focus:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Profile;
