import { QuizQuestion } from '../types/study';
import { ParsedTopic, parseSyllabusTopics } from './syllabusParser';

interface CuratedQuestionTemplate {
  keywords: string[];
  question: Omit<QuizQuestion, 'id' | 'module' | 'topic'>;
}

const CURATED_QUESTION_BANK: CuratedQuestionTemplate[] = [
  {
    keywords: ['big-o', 'asymptotic', 'complexity', 'omega', 'theta'],
    question: {
      prompt:
        'Which asymptotic notation tightly bounds an algorithm from both above and below for sufficiently large inputs?',
      options: ['Big-O (O)', 'Big-Omega (Ω)', 'Big-Theta (Θ)', 'Little-o (o)'],
      correctIndex: 2,
      explanation:
        'Big-Theta (Θ) describes a tight asymptotic bound, meaning the growth rate is bounded both from above (O) and from below (Ω).',
    },
  },
  {
    keywords: ['binary search tree', 'bst', 'avl', 'rotation'],
    question: {
      prompt:
        'What is the worst-case time complexity of searching for a key in a height-balanced AVL tree with n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation:
        'AVL rotations keep the balance factor within {-1, 0, +1}, guaranteeing tree height remains O(log n) and search stays O(log n).',
    },
  },
  {
    keywords: ['bfs', 'dfs', 'graph', 'topological'],
    question: {
      prompt:
        'Which graph traversal algorithm guarantees finding the shortest path in terms of edge count in an unweighted graph?',
      options: [
        'Depth-First Search (DFS)',
        'Breadth-First Search (BFS)',
        'Topological Sort',
        'Kruskal’s Algorithm',
      ],
      correctIndex: 1,
      explanation:
        'BFS explores vertices layer by layer in order of distance from the source, so the first time a node is reached gives the minimum edge path.',
    },
  },
  {
    keywords: ['dijkstra', 'shortest path', 'spanning tree', 'mst'],
    question: {
      prompt:
        'Under what condition can Dijkstra’s algorithm fail to produce the correct shortest path distances?',
      options: [
        'When the graph is undirected',
        'When the graph contains cycles with positive weights',
        'When the graph contains negative edge weights',
        'When the graph is sparse',
      ],
      correctIndex: 2,
      explanation:
        'Dijkstra’s greedy relaxation assumes path weights never decrease as edges are added, which breaks when negative edge weights exist.',
    },
  },
  {
    keywords: ['dynamic programming', 'memoization', 'dp'],
    question: {
      prompt:
        'Which two structural properties must a problem exhibit for Dynamic Programming to be effective?',
      options: [
        'Greedy choice and disjoint subproblems',
        'Optimal substructure and overlapping subproblems',
        'Linear recurrence and constant space',
        'Monotonicity and bipartite structure',
      ],
      correctIndex: 1,
      explanation:
        'Dynamic Programming relies on optimal substructure (optimal solution builds from optimal sub-solutions) and overlapping subproblems (cached via memoization or tabulation).',
    },
  },
  {
    keywords: ['scheduling', 'cpu', 'process state', 'round robin', 'sjf'],
    question: {
      prompt:
        'Which CPU scheduling algorithm minimizes average waiting time for a known set of ready processes, assuming no preemption?',
      options: [
        'First-Come, First-Served (FCFS)',
        'Shortest Job First (SJF)',
        'Round Robin with large quantum',
        'Priority Inversion Scheduling',
      ],
      correctIndex: 1,
      explanation:
        'SJF executes shorter bursts first, proving mathematically optimal for minimizing average waiting time (though burst length must be estimated).',
    },
  },
  {
    keywords: ['mutex', 'semaphore', 'synchronization', 'critical section'],
    question: {
      prompt:
        'What is a key behavioral difference between a mutex and a counting semaphore?',
      options: [
        'A semaphore can only be unlocked by the thread that acquired it',
        'A mutex enforces strict ownership so only the locking thread should unlock it',
        'Mutexes allow multiple threads simultaneously in the critical section',
        'Semaphores cannot be used for thread signaling',
      ],
      correctIndex: 1,
      explanation:
        'Mutexes embody ownership (locked and unlocked by the same thread), whereas semaphores are signaling mechanisms that any thread can increment or decrement.',
    },
  },
  {
    keywords: ['deadlock', 'banker', 'coffman'],
    question: {
      prompt:
        'Which of the following is NOT one of the four necessary Coffman conditions for a deadlock to occur?',
      options: [
        'Mutual Exclusion',
        'Hold and Wait',
        'Preemptive Resource Allocation',
        'Circular Wait',
      ],
      correctIndex: 2,
      explanation:
        'Deadlock requires No Preemption (alongside Mutual Exclusion, Hold and Wait, and Circular Wait). Allowing preemption actually prevents deadlock.',
    },
  },
  {
    keywords: ['virtual memory', 'paging', 'page replacement', 'tlb', 'thrashing'],
    question: {
      prompt:
        'What causes thrashing in a virtual memory operating system?',
      options: [
        'Page frames are significantly larger than disk blocks',
        'Processes spend more time swapping pages between RAM and disk than executing instructions',
        'The Translation Lookaside Buffer (TLB) hit rate reaches 99%',
        'Internal fragmentation inside a single static partition',
      ],
      correctIndex: 1,
      explanation:
        'Thrashing occurs when the combined working sets of active processes exceed physical RAM, causing continuous page faults and disk swapping.',
    },
  },
  {
    keywords: ['relational algebra', 'sql', 'query optimization'],
    question: {
      prompt:
        'In SQL query optimization, why is pushing selection (σ) operations down below joins (⋈) generally beneficial?',
      options: [
        'It eliminates the need for primary keys',
        'It reduces the number of tuples entering the join, lowering intermediate memory and I/O cost',
        'It converts outer joins into Cartesian products',
        'It disables index usage to force sequential scans',
      ],
      correctIndex: 1,
      explanation:
        'Selection pushdown filters rows early before expensive join operations, drastically shrinking intermediate result sizes.',
    },
  },
  {
    keywords: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'functional dependenc'],
    question: {
      prompt:
        'A relation is in Boyce-Codd Normal Form (BCNF) if and only if for every non-trivial functional dependency X → Y:',
      options: [
        'Y is a prime attribute',
        'X contains no partial dependencies',
        'X is a superkey of the relation',
        'X and Y are disjoint atomic columns',
      ],
      correctIndex: 2,
      explanation:
        'BCNF strengthens 3NF by requiring that the left-hand side (determinant X) of every non-trivial functional dependency must be a superkey.',
    },
  },
  {
    keywords: ['acid', 'concurrency', 'transaction', 'isolation'],
    question: {
      prompt:
        'Which ACID property ensures that concurrent transactions produce the same database state as if they had executed serially?',
      options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
      correctIndex: 2,
      explanation:
        'Isolation shields concurrent transactions from seeing each other’s uncommitted intermediate states, preventing dirty reads and lost updates.',
    },
  },
  {
    keywords: ['b+ tree', 'indexing', 'recovery', 'wal'],
    question: {
      prompt:
        'Why do relational databases favor B+ Trees over standard binary search trees for disk-based indexes?',
      options: [
        'B+ Trees store pointers only at root nodes',
        'High fan-out keeps tree height shallow, minimizing disk block reads and supporting fast range scans',
        'B+ Trees never require node splitting during inserts',
        'B+ Trees store data rows in unsorted heap order at internal nodes',
      ],
      correctIndex: 1,
      explanation:
        'B+ Trees pack many keys per disk page (high fan-out) and link leaf nodes sequentially, reducing disk I/O and accelerating range queries.',
    },
  },
  {
    keywords: ['osi', 'tcp', 'congestion', 'flow control'],
    question: {
      prompt:
        'How do TCP flow control and TCP congestion control differ in purpose?',
      options: [
        'Flow control protects the receiver’s buffer capacity; congestion control prevents overloading intermediate network routers',
        'Flow control operates at the Physical layer; congestion control operates at the Application layer',
        'Flow control uses UDP packets; congestion control uses ICMP echo replies',
        'Both mechanisms solely adjust DNS TTL values',
      ],
      correctIndex: 0,
      explanation:
        'Flow control (via advertised rwnd) prevents a fast sender from overwhelming a receiver, while congestion control (cwnd) prevents saturating network links.',
    },
  },
  {
    keywords: ['subnet', 'ip addressing', 'routing', 'cidr'],
    question: {
      prompt:
        'How many usable host IPv4 addresses are available in a /26 subnet?',
      options: ['30', '62', '64', '126'],
      correctIndex: 1,
      explanation:
        'A /26 subnet leaves 6 host bits (2^6 = 64 total addresses). Subtracting the network address and broadcast address yields 62 usable host addresses.',
    },
  },
  {
    keywords: ['http', 'dns', 'rest', 'api'],
    question: {
      prompt:
        'Which HTTP method is defined as both safe and idempotent in RESTful API design?',
      options: ['POST', 'GET', 'PATCH', 'CONNECT'],
      correctIndex: 1,
      explanation:
        'GET retrieves a representation without modifying server state (safe) and repeated identical requests yield the same outcome (idempotent).',
    },
  },
  {
    keywords: ['sdlc', 'agile', 'unit test', 'software development', 'testing'],
    question: {
      prompt:
        'What is the primary goal of isolating dependencies with mocks or stubs during unit testing?',
      options: [
        'To replace end-to-end production deployment pipelines',
        'To verify the logic of a single unit deterministically without external network or database side effects',
        'To bypass code coverage requirements',
        'To increase integration test latency',
      ],
      correctIndex: 1,
      explanation:
        'Isolating external dependencies keeps unit tests fast, deterministic, and focused strictly on the behavior of the unit under test.',
    },
  },
];

function buildSynthesizedQuestion(
  parsed: ParsedTopic,
  variantIndex: number
): QuizQuestion {
  const cleanTopic = parsed.topic.trim();
  const shortTopic =
    cleanTopic.length > 52 ? `${cleanTopic.slice(0, 49).trim()}...` : cleanTopic;

  const variants: Array<Omit<QuizQuestion, 'id' | 'module' | 'topic'>> = [
    {
      prompt: `When studying "${shortTopic}" (${parsed.module}), which approach demonstrates genuine conceptual mastery rather than rote memorization?`,
      options: [
        `Memorizing isolated definitions of ${shortTopic} without checking boundary cases`,
        `Explaining the underlying mechanism, assumptions, and at least one failure mode or trade-off of ${shortTopic}`,
        `Skipping worked examples and reviewing only slide titles`,
        `Applying ${shortTopic} identically regardless of problem constraints`,
      ],
      correctIndex: 1,
      explanation: `True mastery of ${shortTopic} requires understanding why the mechanism works, when its assumptions hold, and where edge cases or trade-offs appear.`,
    },
    {
      prompt: `In an exam problem involving "${shortTopic}", what should you verify first before choosing a solution strategy?`,
      options: [
        `Confirm the given constraints, input assumptions, and governing conditions for ${shortTopic}`,
        `Assume the textbook’s default parameters always apply without checking units or limits`,
        `Skip intermediate steps and guess the final numeric output`,
        `Treat ${shortTopic} as independent of ${parsed.module}`,
      ],
      correctIndex: 0,
      explanation: `Most exam errors on ${shortTopic} come from violating boundary assumptions or constraints. Verifying preconditions prevents misapplying formulas or algorithms.`,
    },
    {
      prompt: `Which active-recall technique is most effective for retaining "${shortTopic}" long-term?`,
      options: [
        `Re-reading highlighted notes three times in a single sitting`,
        `Closing your notes and deriving or explaining ${shortTopic} from scratch, then checking gaps`,
        `Copying verbatim paragraphs into a second notebook`,
        `Reviewing the topic only once on the night before the exam`,
      ],
      correctIndex: 1,
      explanation: `Retrieval practice—reconstructing ${shortTopic} without looking at notes and immediately verifying gaps—strengthens recall far more than passive re-reading.`,
    },
  ];

  const chosen = variants[variantIndex % variants.length];
  return {
    id: `synth-${variantIndex}-${Math.random().toString(36).slice(2, 7)}`,
    module: parsed.module,
    topic: parsed.topic,
    ...chosen,
  };
}

export function generateAdaptiveQuiz(
  syllabusText: string,
  focusTopic?: string | null,
  questionCount = 5
): QuizQuestion[] {
  const parsedTopics = parseSyllabusTopics(syllabusText);
  if (parsedTopics.length === 0) {
    return [];
  }

  let candidateTopics: ParsedTopic[] = parsedTopics;
  if (focusTopic) {
    const narrowed = parsedTopics.filter(
      (t) =>
        t.topic.toLowerCase().includes(focusTopic.toLowerCase()) ||
        t.module.toLowerCase().includes(focusTopic.toLowerCase())
    );
    if (narrowed.length > 0) {
      // Put matching topics first, then supplement with remaining topics so we always reach 5 questions
      const rest = parsedTopics.filter((t) => !narrowed.includes(t));
      candidateTopics = [...narrowed, ...rest];
    }
  }

  const questions: QuizQuestion[] = [];
  const usedBankIndices = new Set<number>();

  // Pass 1: Match curated domain questions against syllabus topics
  for (const topicItem of candidateTopics) {
    if (questions.length >= questionCount) break;
    const lowerTopic = `${topicItem.module} ${topicItem.topic}`.toLowerCase();

    const matchedBankIdx = CURATED_QUESTION_BANK.findIndex(
      (entry, idx) =>
        !usedBankIndices.has(idx) &&
        entry.keywords.some((kw) => lowerTopic.includes(kw))
    );

    if (matchedBankIdx !== -1) {
      usedBankIndices.add(matchedBankIdx);
      const bankEntry = CURATED_QUESTION_BANK[matchedBankIdx];
      questions.push({
        id: `q-${questions.length + 1}-${matchedBankIdx}`,
        module: topicItem.module,
        topic: topicItem.topic,
        ...bankEntry.question,
      });
    }
  }

  // Pass 2: Synthesize topic-grounded questions for any remaining slots up to questionCount
  let synthCursor = 0;
  while (questions.length < questionCount) {
    const topicItem = candidateTopics[synthCursor % candidateTopics.length];
    const alreadyUsedTopic = questions.some((q) => q.topic === topicItem.topic);

    if (!alreadyUsedTopic || candidateTopics.length < questionCount) {
      questions.push(buildSynthesizedQuestion(topicItem, synthCursor));
    }
    synthCursor += 1;
    if (synthCursor > candidateTopics.length * 3) break;
  }

  return questions.slice(0, questionCount);
}
