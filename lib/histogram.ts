const HISTOGRAM_RENDER_TARGET = 'histogramPopup:popup';
const JSON_STRING_PATTERN = /var jsonString\s*=\s*'([^']*)'/;
const LABEL_PATTERN = /"x":\s*"([^"]+)"/g;
const LETTER_LABEL_PATTERN = /^[A-F]$/;

export async function fetchScaleIsLetter(statsButton: HTMLButtonElement): Promise<boolean | null> {
  const form = statsButton.form;
  if (!form || !statsButton.id) return null;

  const body = new URLSearchParams();
  for (const [name, value] of new FormData(form)) {
    if (typeof value === 'string') body.append(name, value);
  }
  body.append('jakarta.faces.partial.ajax', 'true');
  body.append('jakarta.faces.source', statsButton.id);
  body.append('jakarta.faces.partial.execute', statsButton.id);
  body.append('jakarta.faces.partial.render', HISTOGRAM_RENDER_TARGET);
  body.append(statsButton.id, statsButton.id);

  const response = await fetch(form.action || location.href, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest' },
    body,
  });
  if (!response.ok) return null;

  const xml = await response.text();
  const json = JSON_STRING_PATTERN.exec(xml)?.[1];
  if (!json) return null;

  const labels = [...json.matchAll(LABEL_PATTERN)].map((match) => match[1] ?? '');
  if (labels.length === 0) return null;
  return labels.some((label) => LETTER_LABEL_PATTERN.test(label));
}
