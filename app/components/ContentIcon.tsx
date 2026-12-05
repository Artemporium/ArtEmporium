import type { SVGProps } from "react";
import type { IconName } from "@/lib/content";
import {
  BadgeIcon,
  GiftIcon,
  HandsIcon,
  HeartIcon,
  HideIcon,
  LeafIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  StarIcon,
} from "./Icons";

export const CONTENT_ICONS: Record<IconName, { label: string; Icon: (p: SVGProps<SVGSVGElement>) => React.ReactNode }> = {
  hide: { label: "Leather", Icon: HideIcon },
  hands: { label: "Hands", Icon: HandsIcon },
  shield: { label: "Shield", Icon: ShieldIcon },
  gift: { label: "Gift", Icon: GiftIcon },
  leaf: { label: "Leaf", Icon: LeafIcon },
  badge: { label: "Badge", Icon: BadgeIcon },
  heart: { label: "Heart", Icon: HeartIcon },
  star: { label: "Star", Icon: StarIcon },
  pin: { label: "Location", Icon: MapPinIcon },
  phone: { label: "Phone", Icon: PhoneIcon },
  mail: { label: "Mail", Icon: MailIcon },
};

/** One of the icons the admin can pick for highlights and promises. */
export default function ContentIcon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const { Icon } = CONTENT_ICONS[name] ?? CONTENT_ICONS.hide;
  return <Icon {...props} />;
}
