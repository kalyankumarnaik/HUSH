"use client";

import { useEffect, useRef } from "react";

/**
 * Sets document.title with an optional unread prefix and restores previous title on unmount.
 */
export function useDocumentTitle(title: string, unreadCount = 0): void {
  const initialTitleRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (initialTitleRef.current === null) {
      initialTitleRef.current = document.title;
    }
    const prefix = unreadCount > 0 ? `(${unreadCount > 99 ? "99+" : unreadCount}) ` : "";
    document.title = `${prefix}${title}`;
  }, [title, unreadCount]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined" && initialTitleRef.current !== null) {
        document.title = initialTitleRef.current;
      }
    };
  }, []);
}
