"use client";

import type { Profil } from "@/lib/types";
import { createContext, useContext } from "react";

export const UserContext = createContext<Profil | null>(null);
export const useUser = () => useContext(UserContext);
