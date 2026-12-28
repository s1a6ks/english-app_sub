export async function copyText(e) {
  try {
    await navigator.clipboard.writeText(e);
    return true;
  } catch {
    return false;
  }
}
