// For the name of a control that goes on with what changes, such as the option chosen in it. A pattern made from a variable
// would be an alarm of the security check (semgrep), and a letter of the name could change its meaning.
export const startsWith = (start: string) => (name: string) =>
  name.startsWith(start);
