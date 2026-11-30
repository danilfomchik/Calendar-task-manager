export type TBoardRowTextProps = {
  title: string;
  // the "Calendar · description" line under the title
  caption: string;
  // the title's colour and style (faint italic when dimmed)
  titleClassName?: string;
  className?: string;
  // when the row's own label already says it all (a link named for screen readers)
  isDecorative?: boolean;
};
