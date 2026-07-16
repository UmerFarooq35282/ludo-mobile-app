import { Redirect } from "expo-router";

import { ROUTES } from "@/constants/routes";

export default function AuthEntryScreen() {
  return <Redirect href={ROUTES.LOGIN} />;
}
