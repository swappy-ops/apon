import { assetUrl } from "../lib/asset";

export function WovenBorder() {
  return (
    <img
      alt=""
      aria-hidden="true"
      className="woven-border"
      height="18"
      src={assetUrl("/woven-border.svg")}
      width="1440"
    />
  );
}
