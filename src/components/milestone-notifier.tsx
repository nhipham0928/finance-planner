"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { evaluateSavingsMilestones } from "@/lib/finance";

interface MilestoneNotifierProps {
  userId: string;
  balance: number;
  items: Array<{ id: string; name: string; cost: number }>;
}

export function MilestoneNotifier({
  userId,
  balance,
  items,
}: MilestoneNotifierProps) {
  useEffect(() => {
    const storageKey = `finance-planner:milestones:${userId}`;
    let savedKeys: string[] = [];

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          savedKeys = parsed.filter((k): k is string => typeof k === "string");
        }
      }
    } catch {
      savedKeys = [];
    }

    const notifiedSet = new Set(savedKeys);
    const { notifications, newKeys } = evaluateSavingsMilestones(
      balance,
      items,
      notifiedSet
    );

    if (newKeys.length === 0) return;

    const merged = Array.from(new Set([...savedKeys, ...newKeys]));
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(merged));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }

    for (const note of notifications) {
      toast.success(note.message, {
        description: `Chúc mừng bạn đã đạt mốc ${note.milestone}% mục tiêu!`,
      });
    }
  }, [userId, balance, items]);

  return null;
}