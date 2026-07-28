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
    title: "Logistic Regression with Distributionally Robust Error Control",
    authors: ["Haolin Li", "Hoda Bidkhori"],
    venue:
      "2026 Winter Simulation Conference",
    year: 2026,
    // links: { doi: "https://ieeexplore.ieee.org/abstract/document/9927690" },
  },
  {
    title:
      "Decouple and Distill: Structured Gaussian Features for Federated Class-Incremental Learning",
    authors: ["Haolin Li", "Hoda Bidkhori"],
    venue: "Under Review",
    year: 2026,
    // status: "Under review",
    // links: { arxiv: "https://arxiv.org/abs/2510.12927" },
  },
  {
    title:
      "Graph Sampling for Scalable and Expressive Graph Neural Networks on Homophilic Graphs",
    authors: ["Haolin Li", "Haoyu Wang", "Luana Ruiz"],
    venue: "2025 33rd European Signal Processing Conference (EUSIPCO)",
    year: 2025,
  },
  {
    title: "Implementation of pretrained CNNs on cancer detection",
    authors: ["Haolin Li"],
    venue:
      "2022 IEEE 5th International Conference on Information Systems and Computer Aided Education (ICISCAE)",
    year: 2022,
    links: { doi: "https://ieeexplore.ieee.org/abstract/document/9927690" },
  },
  
];
