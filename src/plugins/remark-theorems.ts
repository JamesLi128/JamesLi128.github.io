import type { Paragraph, Root } from "mdast";
import type { ContainerDirective } from "mdast-util-directive";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";

const TITLES: Record<string, string> = {
  theorem: "Theorem",
  lemma: "Lemma",
  proposition: "Proposition",
  corollary: "Corollary",
  definition: "Definition",
  remark: "Remark",
  proof: "Proof",
};

function isContainerDirective(node: { type: string }): node is ContainerDirective {
  return node.type === "containerDirective";
}

export function remarkTheorems() {
  return (tree: Root): void => {
    visit(tree, (node) => {
      if (!isContainerDirective(node)) return;

      const title = TITLES[node.name];
      if (!title) return;

      let label: string | undefined;
      const first = node.children[0];
      if (first?.type === "paragraph" && first.data?.directiveLabel) {
        label = toString(first);
        node.children.shift();
      }

      const id = node.attributes?.id;

      const head: Paragraph = {
        type: "paragraph",
        data: {
          hName: "div",
          hProperties: { className: ["thm-head"], "data-kind": title },
        },
        children: label
          ? [{ type: "emphasis", children: [{ type: "text", value: `(${label})` }] }]
          : [],
      };

      node.children.unshift(head);

      node.data = {
        ...node.data,
        hName: "div",
        hProperties: {
          className: ["thm", `thm-${node.name}`],
          ...(id ? { id } : {}),
        },
      };
    });
  };
}
