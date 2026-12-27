import type { PresetExample, Subject } from '../types/diagnostic.ts';

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Physics',
  'Biology',
  'Computer Science',
];

export const PRESET_EXAMPLES: PresetExample[] = [
  {
    id: 'math-freshmans-dream',
    chipLabel: 'Algebra: (x + 3)²',
    chipMeta: 'Freshman’s dream',
    subject: 'Mathematics',
    problem: 'Expand the algebraic expression (x + 3)² completely.',
    attempt:
      'I distributed the exponent to both terms inside the parentheses, so (x + 3)² = x² + 3² = x² + 9.',
    fallbackResult: {
      id: 'diag-math-freshmans-dream',
      presetId: 'math-freshmans-dream',
      subject: 'Mathematics',
      misconceptionTitle: 'Distributing an Exponent Across Addition',
      classification: 'Overgeneralization',
      whatYourBrainDid:
        'Your brain applied a rule that genuinely works in another setting: when terms are multiplied, (a · b)² really does equal a² · b². It is completely natural to try extending that clean shortcut to addition, (x + 3)², because parentheses often trigger the instinct to "distribute everything outside to everything inside."',
      whyItBreaks: {
        summary:
          'Test your rule with a simple number you can check in your head, like x = 2.',
        exampleExpression: 'Let x = 2  →  (2 + 3)²  vs.  2² + 3²',
        resultComparison: 'Actual value: 5² = 25   |   Shortcut gives: 4 + 9 = 13 (missing 12)',
      },
      prerequisiteNodes: [
        {
          id: 'prereq-1',
          title: 'Meaning of Exponents',
          status: 'solid',
          microExplanation:
            'You clearly know that squaring means multiplying a value by itself, since you correctly turned 3² into 9. That foundational notation skill is intact.',
        },
        {
          id: 'prereq-2',
          title: 'Products vs. Sums',
          status: 'fragile',
          microExplanation:
            'Exponents distribute over multiplication like (3x)² = 9x², not over addition like (x + 3)². Keeping track of which operator sits inside the parentheses prevents false shortcuts.',
        },
        {
          id: 'prereq-3',
          title: 'Distributive Property (FOIL)',
          status: 'gap',
          microExplanation:
            'When two sums are multiplied together, (x + 3)(x + 3), every term in the first group must multiply every term in the second group. Skipping the cross-multiplication drops the two middle 3x terms.',
        },
        {
          id: 'prereq-4',
          title: 'Expanding (x + 3)²',
          status: 'gap',
          microExplanation:
            'This problem combines repeated multiplication with double distribution to produce x² + 6x + 9. Once the cross terms are restored, every numerical test matches.',
        },
      ],
      socraticLadder: {
        level1: {
          label: 'Guiding Question',
          prompt:
            'Before thinking about shortcuts, what does the tiny "2" exponent actually instruct you to do to the entire group (x + 3)?',
          detail:
            'Try rewriting (x + 3)² without an exponent at all, purely as a multiplication of two identical chunks.',
        },
        level2: {
          label: 'Visual / Concrete Analogy',
          prompt:
            'Picture a square garden whose side length is (x + 3) meters, split into an x part and a 3 part along both width and height.',
          detail:
            'When you slice that garden into a 2×2 grid, you get four regions: an x-by-x square (x²), a 3-by-3 corner (9), and TWO leftover rectangular strips each measuring 3 by x. Those two strips total 6x.',
        },
        level3: {
          label: 'Full Step-by-Step Resolution',
          prompt:
            'Multiply the full binomial by itself and collect every pair of terms.',
          detail:
            '(x + 3)² = (x + 3)(x + 3) = x·x + x·3 + 3·x + 3·3 = x² + 3x + 3x + 9 = x² + 6x + 9. Notice the missing 12 when x = 2 is exactly 6(2) = 12.',
        },
      },
      transferQuestion: {
        contextLabel: 'Transfer Check · Algebra',
        question:
          'A square wooden patio has a side length of (w + 5) feet. Which expression represents its total area, and why?',
        options: [
          {
            id: 'a',
            text: 'w² + 25, because squaring applies separately to w and 5.',
            feedback:
              'That applies the same exponent-distribution shortcut again. If w = 1, the patio is 6 × 6 = 36 sq ft, whereas w² + 25 only gives 26 sq ft.',
          },
          {
            id: 'b',
            text: 'w² + 5w + 25, because one side adds 5w to the area.',
            feedback:
              'Very close! You spotted that a cross-term belongs in the middle, which means you are thinking about the extra area. However, there are two 5-by-w strips along the patio edges, not one.',
          },
          {
            id: 'c',
            text: 'w² + 10w + 25, because multiplying (w + 5)(w + 5) creates two 5w cross-terms.',
            feedback:
              'Spot on. Expanding (w + 5)(w + 5) gives w² + 5w + 5w + 25 = w² + 10w + 25. Checking w = 1 yields 1 + 10 + 25 = 36, matching 6².',
          },
          {
            id: 'd',
            text: '2w + 10, because both terms inside are multiplied by 2.',
            feedback:
              'That doubles the side length instead of multiplying it by itself—2(w + 5) is half the perimeter of the patio, not its area.',
          },
        ],
        correctOptionId: 'c',
      },
      source: 'fallback',
    },
  },
  {
    id: 'physics-heavy-fall',
    chipLabel: 'Physics: Falling Objects',
    chipMeta: 'Mass & gravity',
    subject: 'Physics',
    problem:
      'In a vacuum chamber with zero air resistance, a 10 kg bowling ball and a 0.05 kg feather are dropped from the same height at the same time. Which hits the floor first?',
    attempt:
      'The bowling ball definitely hits first because Earth pulls on it with way more gravitational force—it is 200 times heavier, so it must accelerate faster.',
    fallbackResult: {
      id: 'diag-physics-heavy-fall',
      presetId: 'physics-heavy-fall',
      subject: 'Physics',
      misconceptionTitle: 'Conflating Gravitational Force with Acceleration',
      classification: 'Conceptual Gap',
      whatYourBrainDid:
        'Your intuition got a crucial physics fact right: Earth really does pull 200 times harder on the bowling ball than on the feather. In everyday life on Earth, air resistance slows light feathers down, so your brain fused "heavier means more force" with "heavier means faster fall."',
      whyItBreaks: {
        summary:
          'Force alone does not set acceleration—inertia (mass) resists that force in the exact same proportion.',
        exampleExpression: 'a = F_gravity / m = (m · g) / m',
        resultComparison: 'Bowling ball: 98 N / 10 kg = 9.8 m/s²   |   Feather: 0.49 N / 0.05 kg = 9.8 m/s²',
      },
      prerequisiteNodes: [
        {
          id: 'prereq-1',
          title: 'Weight & Gravitational Force',
          status: 'solid',
          microExplanation:
            'You accurately recognized that gravitational pull scales directly with mass (F = mg). More mass genuinely means a larger downward force.',
        },
        {
          id: 'prereq-2',
          title: 'Inertia (Resistance to Change)',
          status: 'gap',
          microExplanation:
            'Mass also measures how stubbornly an object resists speeding up. A 10 kg bowling ball is 200 times harder to accelerate than a 0.05 kg feather.',
        },
        {
          id: 'prereq-3',
          title: 'Newton’s Second Law (a = F/m)',
          status: 'fragile',
          microExplanation:
            'Acceleration is the ratio of net force to mass, not force alone. When both numerator (force) and denominator (mass) grow by 200×, the ratio stays unchanged.',
        },
        {
          id: 'prereq-4',
          title: 'Free Fall in a Vacuum',
          status: 'gap',
          microExplanation:
            'Without air drag, gravity is the sole force acting on both objects, so mass cancels completely. Both speed up at 9.8 m/s² and land together.',
        },
      ],
      socraticLadder: {
        level1: {
          label: 'Guiding Question',
          prompt:
            'You are right that the bowling ball feels 200 times more downward pull. Which object is also 200 times harder to push and get moving?',
          detail:
            'Compare kicking an empty cardboard box versus kicking a box packed with bricks using the same amount of effort.',
        },
        level2: {
          label: 'Visual / Concrete Analogy',
          prompt:
            'Imagine two identical bricks tied together with a weightless thread falling beside one single brick.',
          detail:
            'The tied pair weighs twice as much as the single brick. Would tying them together suddenly make them drag each other faster than each brick falls on its own? Since each brick falls identically side-by-side, doubling the mass cannot increase the acceleration.',
        },
        level3: {
          label: 'Full Step-by-Step Resolution',
          prompt:
            'Plug both objects into Newton’s Second Law, a = F_net / m, with no air resistance.',
          detail:
            'For the 10 kg ball: F = 10 × 9.8 = 98 N, so a = 98 / 10 = 9.8 m/s². For the 0.05 kg feather: F = 0.05 × 9.8 = 0.49 N, so a = 0.49 / 0.05 = 9.8 m/s². Identical initial height + identical acceleration = simultaneous landing.',
        },
      },
      transferQuestion: {
        contextLabel: 'Transfer Check · Mechanics',
        question:
          'On the Moon (no atmosphere, weaker gravity), an astronaut drops a heavy steel hammer and a light aluminum wrench from the same height. What happens?',
        options: [
          {
            id: 'a',
            text: 'The hammer hits first because its greater weight overcomes the Moon’s weak gravity.',
            feedback:
              'Even in weaker gravity, the hammer’s extra gravitational force is balanced by its extra inertia. Both depend on mass in the exact same way.',
          },
          {
            id: 'b',
            text: 'Both hit the lunar surface at the same time because mass cancels out in a = (mg)/m.',
            feedback:
              'Exactly right! With no air resistance on the Moon, both objects accelerate downward at the Moon’s g (~1.62 m/s²), so they land together.',
          },
          {
            id: 'c',
            text: 'The wrench hits first because it takes less force to start accelerating.',
            feedback:
              'The wrench does require less force to accelerate, but Earth (or the Moon) also pulls on it with proportionally less force. The two effects cancel evenly.',
          },
          {
            id: 'd',
            text: 'Both float because the Moon has no air resistance to push them down.',
            feedback:
              'Air resistance opposes motion rather than creating gravity. The Moon still has strong gravitational pull even without an atmosphere.',
          },
        ],
        correctOptionId: 'b',
      },
      source: 'fallback',
    },
  },
  {
    id: 'bio-osmosis-direction',
    chipLabel: 'Biology: Osmosis',
    chipMeta: 'Solute vs. water',
    subject: 'Biology',
    problem:
      'A red blood cell is placed into a very salty (hypertonic) solution. Which way does water move across the cell membrane?',
    attempt:
      'Things diffuse from high concentration to low concentration. The outside is high concentration (salty), so water moves from outside into the cell.',
    fallbackResult: {
      id: 'diag-bio-osmosis-direction',
      presetId: 'bio-osmosis-direction',
      subject: 'Biology',
      misconceptionTitle: 'Tracking Solute Concentration Instead of Water Concentration',
      classification: 'Missing Prerequisite',
      whatYourBrainDid:
        'You remembered the core rule of diffusion accurately: particles naturally drift from high concentration to low concentration. The mix-up happened because you measured "high concentration" using the salt (solute), while the question asked which way the water (solvent) moves.',
      whyItBreaks: {
        summary:
          'When salt takes up more space in a solution, there is proportionally less free water in that same volume.',
        exampleExpression: 'Outside: 10% salt = 90% water   |   Inside cell: 0.9% salt = 99.1% water',
        resultComparison: 'Water moves: 99.1% (inside) → 90% (outside) — the cell shrinks!',
      },
      prerequisiteNodes: [
        {
          id: 'prereq-1',
          title: 'Simple Diffusion Direction',
          status: 'solid',
          microExplanation:
            'You already know particles spread out from regions where they are crowded toward regions where they are scarce. That rule applies to osmosis too—just track the water molecules.',
        },
        {
          id: 'prereq-2',
          title: 'Solute vs. Solvent Ratio',
          status: 'gap',
          microExplanation:
            'A solution is a zero-sum mixture: higher solute (salt) concentration always means lower free-water concentration. Confusing the two flips the predicted direction completely.',
        },
        {
          id: 'prereq-3',
          title: 'Semi-Permeable Membranes',
          status: 'fragile',
          microExplanation:
            'In this scenario, dissolved salt ions cannot freely cross the membrane to equalize themselves. Because salt is trapped, water must move to balance the ratio.',
        },
        {
          id: 'prereq-4',
          title: 'Net Osmosis in Hypertonic Solutions',
          status: 'gap',
          microExplanation:
            'Water flows down its own concentration gradient—from the low-salt inside (99.1% water) out into the high-salt exterior (90% water)—causing the red blood cell to shrivel.',
        },
      ],
      socraticLadder: {
        level1: {
          label: 'Guiding Question',
          prompt:
            'If the salty water outside the cell is 10% salt, what percentage of that outside liquid is actually water?',
          detail:
            'Now compare that percentage to the inside of a red blood cell, which is roughly 0.9% salt (99.1% water).',
        },
        level2: {
          label: 'Visual / Concrete Analogy',
          prompt:
            'Picture two rooms separated by a doorway that only lets blue marbles (water) squeeze through, while large red marbles (salt) stay stuck.',
          detail:
            'Room A has 99 blue marbles and 1 red marble. Room B has 90 blue marbles and 10 red marbles. Which room is more crowded with blue marbles—and which way will blue marbles randomly wander more often?',
        },
        level3: {
          label: 'Full Step-by-Step Resolution',
          prompt:
            'Always convert solute labels into water concentration before applying diffusion.',
          detail:
            'Inside cell: 0.9% solute → 99.1% water (higher water concentration). Outside solution: 10% solute → 90% water (lower water concentration). By diffusion, net water movement goes from 99.1% to 90%, leaving the cell and making it shrivel (crenation).',
        },
      },
      transferQuestion: {
        contextLabel: 'Transfer Check · Cell Biology',
        question:
          'A freshwater plant cell (2% internal solute) is dropped into a beaker of pure distilled water (0% solute). What is the net direction of water movement?',
        options: [
          {
            id: 'a',
            text: 'Net water moves out of the cell because the inside has a higher solute concentration.',
            feedback:
              'Watch the label trap: higher solute inside (2%) means lower free water inside (98%) compared to the pure water outside (100%).',
          },
          {
            id: 'b',
            text: 'Net water moves into the cell because outside has 100% water while inside has 98% water.',
            feedback:
              'Nailed it! Translating solute percentages into water percentages (100% → 98%) reveals immediately that water diffuses into the cell, making it firm (turgid).',
          },
          {
            id: 'c',
            text: 'No water moves because solute cannot pass through the cell wall.',
            feedback:
              'Even when solutes are blocked by a semi-permeable membrane, small water molecules still diffuse across to equalize water concentration.',
          },
          {
            id: 'd',
            text: 'Water moves into the cell only until the cell runs completely out of solute.',
            feedback:
              'Water movement never removes the solute from the cell; it simply dilutes the inside concentration while pushing outward against the cell wall.',
          },
        ],
        correctOptionId: 'b',
      },
      source: 'fallback',
    },
  },
  {
    id: 'math-gamblers-fallacy',
    chipLabel: 'Probability: Coin Flips',
    chipMeta: 'Gambler’s fallacy',
    subject: 'Mathematics',
    problem:
      'A fair coin has been flipped 5 times and landed on Heads every single time (H, H, H, H, H). What is the probability that the 6th flip will be Tails?',
    attempt:
      'Since a fair coin has to balance out to 50/50, after 5 heads in a row a tail is overdue. So the probability of Tails on the 6th flip is way higher than 50%.',
    fallbackResult: {
      id: 'diag-math-gamblers-fallacy',
      presetId: 'math-gamblers-fallacy',
      subject: 'Mathematics',
      misconceptionTitle: 'Assuming Independent Events "Self-Correct"',
      classification: 'Overgeneralization',
      whatYourBrainDid:
        'You applied the Law of Large Numbers to the very next flip. Over thousands of tosses, the percentage of heads and tails does drift closer to 50/50—so it feels like the coin must actively "pay back" a tail to restore balance right away.',
      whyItBreaks: {
        summary:
          'A physical coin has zero memory; earlier outcomes cannot alter the odds of a single fresh toss.',
        exampleExpression: 'P(6th flip = Tails | H, H, H, H, H)  vs.  P(6th flip = Heads | H, H, H, H, H)',
        resultComparison: 'Tails probability: 1/2 (50%)   |   Heads probability: 1/2 (50%)',
      },
      prerequisiteNodes: [
        {
          id: 'prereq-1',
          title: 'Single-Trial Fair Probability',
          status: 'solid',
          microExplanation:
            'You already understand that a fair coin has two equally likely sides, giving a baseline 50% chance of Tails on a normal flip.',
        },
        {
          id: 'prereq-2',
          title: 'Independent Events',
          status: 'gap',
          microExplanation:
            'Two events are independent when the first cannot physically influence the second. Unlike drawing cards without replacement, tossing a coin resets the odds every single time.',
        },
        {
          id: 'prereq-3',
          title: 'Sequence vs. Next-Flip Odds',
          status: 'fragile',
          microExplanation:
            'Getting 6 heads in a row (1/64) is rare before you start flipping. Once 5 heads have already happened, the only unknown remaining is the single 6th coin flip (1/2).',
        },
        {
          id: 'prereq-4',
          title: 'Law of Large Numbers',
          status: 'gap',
          microExplanation:
            'Long-run averages approach 50% through dilution, not payback. Five extra heads disappear proportionally inside 10,000 future flips even without an overdue streak of tails.',
        },
      ],
      socraticLadder: {
        level1: {
          label: 'Guiding Question',
          prompt:
            'Imagine your friend flips 5 heads in a row, then hands the exact same coin to someone who just walked into the room and saw nothing. What are the odds of Tails on that person’s flip?',
          detail:
            'Can the metal coin tell whether the flipper knows about the last 5 tosses?',
        },
        level2: {
          label: 'Visual / Concrete Analogy',
          prompt:
            'Think of how the Law of Large Numbers actually fixes that 5-to-0 imbalance without ever changing the coin’s odds.',
          detail:
            'If you flip 995 more times and get roughly half heads (498) and half tails (497), your total is 503 Heads to 497 Tails—that is already 50.3% vs 49.7%! No "payback" tails were needed; new data simply drowned out the early streak.',
        },
        level3: {
          label: 'Full Step-by-Step Resolution',
          prompt:
            'Separate the probability of the whole past sequence from the conditional probability of the single next flip.',
          detail:
            'Before flipping: P(HHHHHH) = (1/2)⁶ = 1/64. After seeing HHHHH already occur: P(T on flip 6 | HHHHH) = P(T on flip 6) = 1/2 = 50%. The two events are completely independent.',
        },
      },
      transferQuestion: {
        contextLabel: 'Transfer Check · Probability',
        question:
          'A fair six-sided die has not rolled a 6 in the last 18 rolls. On roll #19, which statement is true?',
        options: [
          {
            id: 'a',
            text: 'The chance of rolling a 6 is higher than 1/6 because a 6 is overdue to balance the average.',
            feedback:
              'That is the gambler’s fallacy in a new costume. The die has no memory of the past 18 rolls, so nothing pushes it toward a 6.',
          },
          {
            id: 'b',
            text: 'The chance of rolling a 6 is lower than 1/6 because the die seems to be avoiding 6.',
            feedback:
              'Unless the die is physically loaded (and the problem says it is fair), a cold streak does not lower the probability of a 6 on the next roll.',
          },
          {
            id: 'c',
            text: 'The chance of rolling a 6 is still exactly 1/6 because each roll is independent.',
            feedback:
              'Correct! Every roll of a fair die resets the sample space to six equally likely faces, so the probability of a 6 remains exactly 1/6.',
          },
          {
            id: 'd',
            text: 'The chance of rolling a 6 is 19/6 because each missed roll adds 1/6 to the odds.',
            feedback:
              'Probabilities can never exceed 1 (100%). Past misses do not accumulate into the odds of a single independent roll.',
          },
        ],
        correctOptionId: 'c',
      },
      source: 'fallback',
    },
  },
];
