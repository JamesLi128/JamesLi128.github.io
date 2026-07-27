export type Publication = {
  title: string;
  authors: string[];
  venue: string;
  year: number;
  status?: string;
  links?: {
    arxiv?: string;
    pdf?: string;
    doi?: string;
    code?: string;
  };
};

export const AUTHOR = "Haolin Li";

export const publications: Publication[] = [
  {
    title:
      "FedGTEA: Federated Class-Incremental Learning with Gaussian Task Embedding and Alignment",
    authors: ["Haolin Li", "Hoda Bidkhori"],
    venue: "AISTATS",
    year: 2026,
    status: "Under review",
    links: { arxiv: "https://arxiv.org/abs/2510.12927" },
  },
  {
    title:
      "Graph Sampling for Scalable and Expressive Graph Neural Networks on Homophilic Graphs",
    authors: ["Haolin Li", "Haoyu Wang", "Luana Ruiz"],
    venue: "European Signal Processing Conference (EUSIPCO)",
    year: 2025,
    links: { arxiv: "https://arxiv.org/abs/2410.16593" },
  },
  {
    title: "Implementation of pretrained CNNs on cancer detection",
    authors: ["Haolin Li"],
    venue:
      "IEEE International Conference on Information Systems and Computer Aided Education (ICISCAE)",
    year: 2022,
    links: { doi: "https://ieeexplore.ieee.org/abstract/document/9927690" },
  },
];
