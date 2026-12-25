// A headline number with an optional prefix and suffix.
export function Ticker({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  return <>{prefix}{Math.round(value).toLocaleString("en-IN")}{suffix}</>;
}
