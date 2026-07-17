import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

export const USER_STATUS = {
  ONLINE: "ONLINE",
  OFFLINE: "OFFLINE",
  AWAY: "AWAY",
  BUSY: "BUSY",
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export interface UserStatusOption {
  value: UserStatus;
  label: string;
  description: string;
  icon: IconName;
  color: string;
  backgroundColor: string;
}

export const USER_STATUS_OPTIONS: UserStatusOption[] = [
  {
    value: USER_STATUS.ONLINE,
    label: "Online",
    description: "Available to play",
    icon: "checkmark-circle-outline",
    color: "#16A667",
    backgroundColor: "#E4F8EF",
  },
  {
    value: USER_STATUS.AWAY,
    label: "Away",
    description: "Temporarily unavailable",
    icon: "time-outline",
    color: "#D99400",
    backgroundColor: "#FFF5D8",
  },
  {
    value: USER_STATUS.BUSY,
    label: "Busy",
    description: "Do not disturb",
    icon: "remove-circle-outline",
    color: "#E5484D",
    backgroundColor: "#FDECEC",
  },
  {
    value: USER_STATUS.OFFLINE,
    label: "Offline",
    description: "Appear unavailable",
    icon: "cloud-offline-outline",
    color: "#687086",
    backgroundColor: "#EEF0F4",
  },
];

export function isUserStatus(value: unknown): value is UserStatus {
  return Object.values(USER_STATUS).includes(value as UserStatus);
}
