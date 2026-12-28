export function getLeadAttribution(pathname: string, search: string) {
  const params = new URLSearchParams(search)
  return {
    product: params.get("product") || undefined,
    package: params.get("package") || undefined,
    intent: params.get("intent") || undefined,
    sourcePath: `${pathname}${search}`,
  }
}
