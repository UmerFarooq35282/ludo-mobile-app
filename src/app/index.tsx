import { Redirect } from "expo-router";

import { ROUTES } from "@/constants/routes";

export default function EntryScreen() {
  return <Redirect href={ROUTES.LOGIN} />;
}
