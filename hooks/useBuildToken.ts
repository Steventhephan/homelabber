"use client";

import { useEffect, useState } from "react";

const storageKey = (publicId: string) => `homelabber:editToken:${publicId}`;

export function useBuildToken(publicId: string): string | null {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    setToken(localStorage.getItem(storageKey(publicId)));
  }, [publicId]);
  return token;
}

export function saveBuildToken(publicId: string, editToken: string): void {
  localStorage.setItem(storageKey(publicId), editToken);
}
