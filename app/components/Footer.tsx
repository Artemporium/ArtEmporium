import { cacheLife } from "next/cache";
import FooterView, { type FooterProps } from "./FooterView";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer(props: FooterProps) {
  return <FooterView {...props} year={<CurrentYear />} />;
}
