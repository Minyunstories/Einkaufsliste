/** Nothing is being written and no window is open: a reload would lose nothing (the lists are saved at once). */
export function isIdle(root: ParentNode = document): boolean {
  if (root.querySelector('[role="dialog"], [role="alertdialog"]')) return false
  return ![...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')].some((field) => field.value !== '')
}
