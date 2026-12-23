"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUp02Icon,
  Copy01Icon,
  CodeIcon,
  Delete02Icon,
  Heading01Icon,
  LeftToRightListBulletIcon,
  Link01Icon,
  Logout03Icon,
  Moon02Icon,
  MoreHorizontalIcon,
  News01Icon,
  PaintBoardIcon,
  PencilEdit02Icon,
  QuoteUpIcon,
  Settings02Icon,
  Sun03Icon,
  TelegramIcon,
  TextBoldIcon,
  TextItalicIcon,
  UserBlock01Icon,
  UserMultiple02Icon,
  UserRemove01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";

const ICONS = {
  block: UserBlock01Icon,
  bold: TextBoldIcon,
  code: CodeIcon,
  copy: Copy01Icon,
  delete: Delete02Icon,
  following: News01Icon,
  followers: UserMultiple02Icon,
  heading: Heading01Icon,
  italic: TextItalicIcon,
  link: Link01Icon,
  list: LeftToRightListBulletIcon,
  moon: Moon02Icon,
  more: MoreHorizontalIcon,
  quote: QuoteUpIcon,
  remove: UserRemove01Icon,
  settings: Settings02Icon,
  signOut: Logout03Icon,
  sun: Sun03Icon,
  telegram: TelegramIcon,
  theme: PaintBoardIcon,
  up: ArrowUp02Icon,
  view: ViewIcon,
  write: PencilEdit02Icon,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <HugeiconsIcon icon={ICONS[name]} size={size} strokeWidth={1.8} aria-hidden />;
}
