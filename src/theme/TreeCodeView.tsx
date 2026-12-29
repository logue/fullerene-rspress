import Document16 from '@carbon/icons/es/document/16.js';
import Folder16 from '@carbon/icons/es/folder/16.js';

import { CarbonIcon } from './CarbonIcon';
import { useThemeText } from './useThemeText';

import type { ReactElement } from 'react';

export interface TreeEntry {
  label: string;
  children: TreeEntry[];
}

interface Ancestor {
  depth: number;
  entry: TreeEntry;
  parent?: Ancestor;
}

export const parseTreeCode = (source: string): TreeEntry[] => {
  const roots: TreeEntry[] = [];
  let ancestor: Ancestor | undefined;

  for (const line of source.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    const indentation = /^(?:│ {3}| {4})*/.exec(line)?.[0] ?? '';
    const remaining = line.slice(indentation.length);
    const branch = /^(?:├──|└──|├|└)\s*/.exec(remaining)?.[0] ?? '';
    const label = remaining.slice(branch.length).trim();
    if (!label) {
      continue;
    }

    const depth = indentation.length / 4 + Number(branch.length > 0);
    const entry: TreeEntry = { label, children: [] };

    while (ancestor && ancestor.depth >= depth) {
      ancestor = ancestor.parent;
    }

    if (ancestor) {
      ancestor.entry.children.push(entry);
    } else {
      roots.push(entry);
    }

    ancestor = { depth, entry, parent: ancestor };
  }

  return roots;
};

const TreeNodes = ({
  entries,
  parentPath = ''
}: {
  entries: TreeEntry[];
  parentPath?: string;
}): ReactElement[] =>
  entries.map((entry, index) => {
    const key = `${parentPath}/${String(index)}:${entry.label}`;
    const isDirectory = entry.children.length > 0;
    const icon = isDirectory ? Folder16 : Document16;

    return (
      <cds-tree-node
        key={key}
        label={entry.label}
        {...(isDirectory ? { 'is-expanded': true } : {})}
      >
        <CarbonIcon icon={icon} slot="icon" />
        {isDirectory ? <TreeNodes entries={entry.children} parentPath={key} /> : undefined}
      </cds-tree-node>
    );
  });

export const TreeCodeView = ({ code }: { code: string }): ReactElement | undefined => {
  const { directoryStructure } = useThemeText();
  const entries = parseTreeCode(code);
  if (entries.length === 0) {
    return undefined;
  }

  return (
    <cds-tree-view label={directoryStructure}>
      <TreeNodes entries={entries} />
    </cds-tree-view>
  );
};

export default TreeCodeView;
