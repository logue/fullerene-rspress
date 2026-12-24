interface MdastNode {
  type: string;
  children?: MdastNode[];
  lang?: string | null;
  value?: string;
}

interface RemarkProcessor {
  parse: (value: string) => MdastNode;
}

export const remarkTreeCodeView = function (this: RemarkProcessor) {
  return (root: MdastNode): void => {
    const visit = (node: MdastNode): void => {
      if (!node.children) {
        return;
      }

      for (let index = 0; index < node.children.length; index += 1) {
        const child = node.children[index];
        if (child.type === 'code' && child.lang === 'tree') {
          const parsed = this.parse(`<TreeCodeView code={${JSON.stringify(child.value ?? '')}} />`);
          const replacement = parsed.children?.[0];
          if (replacement) {
            node.children[index] = replacement;
          }
        } else {
          visit(child);
        }
      }
    };

    visit(root);
  };
};
