// The feeling chosen on the home page, handed to the check-in page. It is kept
// in memory so it never appears in the address bar or browser history.
let chosen:number|null=null;
export function startCheckInWith(headspace:number|null){chosen=headspace;}
export function chosenFeeling(){return chosen;}
