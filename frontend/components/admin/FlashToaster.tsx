import { readFlash } from "@/lib/flash";
import FlashClient from "./FlashClient";

/** Shows the notification queued by the last admin action. */
export default async function FlashToaster() {
  const f = await readFlash();
  return f ? <FlashClient flash={f} /> : null;
}
