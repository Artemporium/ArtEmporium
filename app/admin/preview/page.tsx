import PreviewFrame from "./PreviewFrame";

// Opened inside the admin's LivePreview iframe. Renders whatever draft the
// admin form sends it, with the real storefront components.
export default function PreviewPage() {
  return <PreviewFrame />;
}
