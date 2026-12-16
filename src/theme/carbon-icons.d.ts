/** `@carbon/icons` ships no typings. Each module is one icon descriptor. */
declare module '@carbon/icons/es/*' {
  type Descriptor = {
    elem: string;
    attrs: Record<string, string | number>;
    content?: Descriptor[];
  };

  const icon: Descriptor;
  export default icon;
}
