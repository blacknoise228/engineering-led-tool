export function getIncrementedGroupName(
  name: string,
  existingNames: Iterable<string>
): string {
  const existingLower = new Set<string>();
  for (const n of existingNames) {
    existingLower.add(n.toLowerCase());
  }

  const trimmed = name.trimEnd();
  const match = trimmed.match(/^(.*?)(\d+)$/);

  if (match) {
    const prefix = match[1];
    const numStr = match[2];
    const padLen = numStr.length;
    let num = parseInt(numStr, 10) + 1;
    let candidate = `${prefix}${String(num).padStart(padLen, '0')}`;
    while (existingLower.has(candidate.toLowerCase())) {
      num += 1;
      candidate = `${prefix}${String(num).padStart(padLen, '0')}`;
    }
    return candidate;
  }

  let num = 2;
  let candidate = `${trimmed} ${num}`;
  while (existingLower.has(candidate.toLowerCase())) {
    num += 1;
    candidate = `${trimmed} ${num}`;
  }
  return candidate;
}
