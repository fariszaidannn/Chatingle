// Remembers that the rules were accepted until the app is closed or the page is reloaded.
// When accounts are added, the answer should be saved with the account instead.
let accepted = false;

export function hasAcceptedRules(): boolean {
  return accepted;
}

export function acceptRules() {
  accepted = true;
}
