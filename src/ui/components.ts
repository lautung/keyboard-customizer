export function pageTitle(title: string, sub: string, right = ''): string {
  return `<div class="page-title"><div><h2>${title}</h2><p class="sub">${sub}</p></div>${right}</div>`;
}

export function summaryGrid(items: [string, string][]): string {
  return `<div class="summary-grid">${items.map(([a, b]) => `<div class="summary-tile"><strong>${a}</strong>${b}</div>`).join('')}</div>`;
}

export function infoCard(dot: string, title: string, text: string): string {
  return `<div class="info-card"><div class="info-title"><span class="dot">${dot}</span>${title}</div><p>${text}</p></div>`;
}
