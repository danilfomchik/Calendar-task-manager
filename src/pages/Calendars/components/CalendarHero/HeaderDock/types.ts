export type THeaderDockProps = {
  name: string;
  // the shown colour (a previewed one included)
  color: string;
  isVisible: boolean;
  // the slot in the page header it is drawn into
  host: HTMLElement | null;
};
