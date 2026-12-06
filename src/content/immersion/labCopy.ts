type LabCopy = {
  intro: string;
  primary: string;
  links?: Readonly<Record<string, string>>;
};

export const labCopy: Readonly<Record<string, LabCopy>> = {
  math: {
    intro: "Change the coefficients and watch the graph respond.",
    primary: "Graph linear and quadratic functions",
  },
  statistics: {
    intro: "Change the sample size and observe the sampling distribution.",
    primary: "Bernoulli sampling and sample proportions",
  },
  algorithms: {
    intro: "Run an algorithm on your own input, replay its steps, and compare operation counts with theoretical bounds.",
    primary: "Search, sorting, data structures, graph algorithms, and models of computation",
    links: { "/lesson/b-i06": "Data structures lab" },
  },
  ml: {
    intro: "Train models, make predictions, and compare metrics on real data.",
    primary: "Supervised learning, clustering, and intelligent systems",
    links: { "/lesson/c18-assistant-project": "AI assistant evaluation", "/lesson/c-i05": "RAG engineering", "/lab/prompt": "Prompt Lab" },
  },
  data: {
    intro: "Import and clean data for reproducible analysis with SQL, Python, and charts.",
    primary: "CSV, SQLite, Python notebooks, and exploratory analysis",
    links: {
      "/lesson/b-i01": "Python and CSV",
      "/lesson/b-i05": "Queries and transactions",
      "/courses/foundation-data-science?module=stories": "Data publishing and automation project",
    },
  },
  research: {
    intro: "Assess research evidence and test conclusions. Explore fairness and privacy with synthetic data.",
    primary: "Research replication, fairness, and privacy experiments",
    links: { "/resources": "Browse open textbooks and courses" },
  },
  systems: {
    intro: "Explore bit switches, CPU execution, operating systems, and networking.",
    primary: "Bit switches and computer systems experiments",
    links: {
      "/lesson/a03-logic-gates": "Logic gates",
      "/lesson/a05-cpu-cycle": "CPU instruction cycle",
      "/lesson/a07-os": "Operating systems",
      "/lesson/a14-tcp": "TCP three-way handshake",
      "/lesson/a-i04": "Network engineering",
    },
  },
};
