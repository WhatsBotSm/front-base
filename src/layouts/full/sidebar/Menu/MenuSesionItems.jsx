import { uniqueId } from "lodash";
import { IconBook2 } from "@tabler/icons";
import CerrarSesionIcon from "@/assets/iconos/cerrarsesion";
const guiaUrl = import.meta.env.VITE_APP_GUIA || "https://guia.whatsbotsm.com/";
const MenuBotItems = [
  {
    navlabel: true,
    subheader: "Sesión",
  },
  {
    id: uniqueId(),
    title: "Salir",
    icon: CerrarSesionIcon,
    href: "/auth/login",
  },
  {
    navlabel: true,
    subheader: "Manual",
  },
  {
    id: uniqueId(),
    title: "Guía WhatsBotSm",
    icon: IconBook2,
    href: guiaUrl,
  },
];

export default MenuBotItems;
