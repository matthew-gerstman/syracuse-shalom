// Shared by the editor and Eleventy. Never interpolate unchecked links or path components.
function validate(homes, localKeys) {
  if (!Array.isArray(homes)) throw Error("Expected a property list.");
  const ids = new Set();
  for (const h of homes) {
    if (
      typeof h.id !== "string" ||
      !/^[a-z0-9][a-z0-9-]{0,80}$/.test(h.id) ||
      ids.has(h.id)
    )
      throw Error("Each property needs a unique lowercase ID.");
    ids.add(h.id);
    for (const field of ["address", "district", "note", "broker", "checked"]) {
      if (typeof h[field] !== "string" || !h[field].trim())
        throw Error("Missing " + field);
    }
    if (!["Active", "Pending", "Sold"].includes(h.status))
      throw Error("Choose a listing status.");
    if (
      !/^\d{4}-\d\d-\d\d$/.test(h.checked) ||
      isNaN(Date.parse(h.checked)) ||
      new Date(h.checked).toISOString().slice(0, 10) !== h.checked
    )
      throw Error("Enter a valid verification date.");
    for (const field of ["price", "beds", "baths", "sqft", "tax"]) {
      if (
        !Number.isFinite(h[field]) ||
        h[field] < 0 ||
        (["price", "sqft"].includes(field) && !h[field])
      )
        throw Error("Check " + field);
    }
    if (!Array.isArray(h.images) || !h.images.length)
      throw Error("Include at least one approved photograph.");
    const remote = [];
    for (const ref of h.images) {
      if (typeof ref === "string" && /^photo:[a-z0-9-]+$/.test(ref)) {
        if (localKeys && !localKeys.has(ref.slice(6)))
          throw Error("Unknown local photo: " + ref);
      } else remote.push(ref);
    }
    for (const url of [h.source, ...remote, ...(h.plan ? [h.plan] : [])]) {
      if (
        typeof url !== "string" ||
        !url.startsWith("https://") ||
        !new URL(url).hostname
      )
        throw Error("Use full HTTPS links for listings, photos and plans.");
    }
  }
}
if (typeof module !== "undefined") module.exports = { validate };
