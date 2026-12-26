/** A button that opens the system's file dialog, and the hidden input behind it. Cancelling changes nothing. */
export const fileButton = (label: string, onPick: (file: File) => void): [HTMLButtonElement, HTMLInputElement] => {
  const button = document.createElement("button");
  button.type = "button"; // never submits a form around the editor
  button.className = "choose-file";
  button.textContent = label;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/webp,image/gif";
  input.hidden = true;
  button.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    input.value = ""; // picking the same file again is a change too
    if (file !== undefined) {
      onPick(file);
    }
  });
  return [button, input];
};
