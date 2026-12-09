// User search text goes into a regex, so special characters must be escaped (prevents ReDoS and injection)
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
