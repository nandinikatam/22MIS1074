"use client";
import { useState, useEffect } from "react";

export function useReadState() {
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const stored = localStorage.getItem("readNotificationIds");
    if (stored) setReadIds(new Set(JSON.parse(stored)));
  }, []);

  const markAsRead = (id: string) => {
    setReadIds(prev => {
      const next = new Set(prev).add(id);
      localStorage.setItem("readNotificationIds", JSON.stringify([...next]));
      return next;
    });
  };

  const isRead = (id: string) => readIds.has(id);

  return { isRead, markAsRead };
}