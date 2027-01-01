/** `@carbon/icons` and `@carbon/pictograms` ship no typings. Each module is one descriptor. */
declare module '@carbon/icons/es/*' {
  type Descriptor = {
    elem: string;
    attrs: Record<string, string | number>;
    content?: Descriptor[];
  };

  const icon: Descriptor;
  export default icon;
}

declare module '@carbon/pictograms/es/*' {
  type Descriptor = {
    elem: string;
    attrs: Record<string, string | number>;
    content?: Descriptor[];
  };

  const pictogram: Descriptor;
  export default pictogram;
}
