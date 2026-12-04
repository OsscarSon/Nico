export const editionIds = [
  "fm-sets", "fm-numbers", "fm-algebra", "fm-equations", "fm-inverse", "fm-polynomial",
  "fm-exponential", "fm-sequences", "fm-trig", "fm-coordinate", "fm-vector", "fm-matrix",
  "fm-dot", "fm-logic", "fm-proof", "is-clt",
] as const;
export type EditionId = typeof editionIds[number];
export function hasEnglishEdition(id: string): id is EditionId {
  return editionIds.some(value => value === id);
}

export const englishTitles = {
  "fm-sets": "Sets and membership",
  "fm-numbers": "Number systems",
  "fm-algebra": "Algebraic expressions",
  "fm-equations": "Equations and inequalities",
  "fm-inverse": "Functions and inverses",
  "fm-polynomial": "Polynomials",
  "fm-exponential": "Exponential and logarithmic functions",
  "fm-sequences": "Arithmetic and geometric sequences",
  "fm-trig": "Trigonometric functions",
  "fm-coordinate": "Coordinate geometry",
  "fm-vector": "Vectors",
  "fm-matrix": "Introduction to matrices",
  "fm-dot": "The dot product",
  "fm-logic": "Mathematical logic",
  "fm-proof": "Methods of proof",
  "is-clt": "Central limit theorem",
} as const satisfies Record<EditionId, string>;

export const englishPractice = {
  "fm-sets": [
    ["How many elements are in the set $\\{1,2,2,3\\}$?", "Count each distinct element once."],
    ["Group A has 15 members and group B has 12. Five belong to both. How many belong to at least one group?", "Subtract the five people counted twice from 27."],
    ["Out of 40 people, 17 belong to group A, 18 belong to group B, and seven belong to both. How many belong to neither?", "The union has 28 members. Subtract this from 40."],
    ["Twenty people belong to at least one of two groups. Eight belong only to A, and nine belong only to B. How many belong to both?", "The union consists of three disjoint parts. Subtract the two exclusive groups from 20."],
  ],
  "fm-numbers": [
    ["Is $-8$ an integer? Answer yes or no.", "The integers include negative whole numbers.", ["yes"]],
    ["Write $0.\\overline{6}$ as a fraction in lowest terms. What is its denominator?", "If $x=0.\\overline{6}$, then $9x=6$, so $x=2/3$."],
    ["Write 0.125 as a fraction in lowest terms. What is its denominator?", "$125/1000=1/8$."],
    ["Write $0.\\overline{45}$ as a fraction in lowest terms. What is its denominator?", "If $x=0.\\overline{45}$, then $99x=45$, so $x=5/11$."],
  ],
  "fm-algebra": [
    ["What is the coefficient of x in $3x+5x$?", "The distributive law gives $(3+5)x$."],
    ["What is $3(2x-1)-x$ when $x=-2$?", "First simplify to $5x-3$, then substitute $-2$."],
    ["Which value must be excluded from the domain of $\\frac{x^2-9}{x-3}$?", "The denominator cannot be zero, even after simplification."],
    ["Simplify $(x-2)^2-(x+2)^2$. What is the coefficient of x?", "The squared terms and constants cancel. The linear terms give $-4x-4x$."],
  ],
  "fm-equations": [
    ["Solve $3x+6=0$.", "Subtract six, then divide by three."],
    ["Give the lower bound of the solution set of $-4x+1<9$.", "Subtract one, then divide by negative four and reverse the inequality, giving $x>-2$."],
    ["What is the length of the solution interval of $x^2\\le9$?", "The interval is $[-3,3]$. Its length is six."],
    ["Find both solutions of $2|x-3|=10$. What is their sum?", "The solutions are five units to either side of three, so they are $-2$ and $8$."],
  ],
  "fm-inverse": [
    ["If $f(x)=2x+1$, calculate $f(3)$.", "Substitute three for x."],
    ["If $f(x)=4x-5$, calculate $f^{-1}(7)$.", "Solve $4x-5=7$."],
    ["The function $f(x)=x^2$ has domain $x\\le0$. Calculate $f^{-1}(16)$.", "Only the negative root belongs to the restricted domain."],
    ["Let $f(x)=2x+3$ and $g(x)=x-4$. Find x such that $f(g(x))=9$.", "Substitute $g(x)$ for the input to f and solve $2(x-4)+3=9$."],
  ],
  "fm-polynomial": [
    ["What is the degree of $3x^5-x+2$?", "The highest power with nonzero coefficient is five."],
    ["Evaluate $2x^2-3x+4$ at $x=2$.", "Rewrite the polynomial as $(2x-3)x+4$ and substitute."],
    ["What is the remainder when $p(x)=x^3-4x+7$ is divided by $x-2$?", "The remainder theorem gives $p(2)$."],
    ["Suppose 3 is a root of $p(x)=x^2+bx-18$. Find b.", "Use $p(3)=0$, or $9+3b-18=0$."],
  ],
  "fm-exponential": [
    ["Calculate $\\log_2(32)$.", "Two raised to the fifth power is 32."],
    ["Solve $2^{x+1}=64$.", "Since $64=2^6$, set $x+1=6$."],
    ["Find the solution of $\\log_3(x)+\\log_3(x-2)=1$ in its domain.", "The logarithm arguments require $x>2$. The product equation $x(x-2)=3$ has only one root in that domain."],
    ["Give the upper bound of the solution set of $(0.25)^x\\ge 1/64$.", "Because $(0.25)^3=1/64$ and the exponential is decreasing, $x\\le3$."],
  ],
  "fm-sequences": [
    ["An arithmetic sequence starts at 2 and has common difference 3. Find its fifth term.", "Add the common difference four times."],
    ["A sequence starts at 4 and doubles at each step. Find the sum of its first four terms.", "Add 4, 8, 16, and 32."],
    ["Find the sum of the first seven terms of an arithmetic sequence with first term 7 and common difference −2.", "The seventh term is −5. The average of the first and last terms is one."],
    ["A quantity is 3 on day one and 24 on day four. It is multiplied by the same positive number each day. Find the multiplier.", "There are three multiplications. Solve $r^3=24/3=8$."],
  ],
  "fm-trig": [
    ["Calculate $\\sin(\\pi/2)$.", "The point on the unit circle is $(0,1)$."],
    ["Calculate $\\tan(3\\pi/4)$.", "The sine and cosine have equal magnitudes and opposite signs."],
    ["An angle in quadrant II has $\\cos\\theta=-3/5$. Give $\\sin\\theta$ as a decimal.", "The identity gives $\\sin^2\\theta=16/25$. Take the positive square root in quadrant II."],
    ["Calculate $\\sin(-\\pi/6)$.", "Reflection across the horizontal axis changes the sign of the vertical coordinate."],
  ],
  "fm-coordinate": [
    ["Find the distance from $(0,0)$ to $(6,8)$.", "The Pythagorean theorem gives $\\sqrt{36+64}=10$."],
    ["Find the slope of the line through $(-2,5)$ and $(4,2)$.", "The change in y divided by the change in x is $-3/6$."],
    ["A circle centered at $(2,-3)$ passes through $(6,0)$. Find its squared radius.", "Use the squared distance $4^2+3^2$."],
    ["A line with slope 2 passes through $(3,5)$. Find its y-intercept.", "Substitution gives $y=2x-1$."],
  ],
  "fm-vector": [
    ["Find the length of $(3,4)$.", "Apply the Pythagorean theorem."],
    ["Find the horizontal component of $(1,2)+2(-3,4)$.", "The horizontal component is $1+2(-3)$."],
    ["Find the horizontal component of the unit vector in the direction $(-8,6)$.", "The original vector has length ten."],
    ["Find the length of the displacement from $(2,1)$ to $(-1,5)$.", "Subtract the start from the end to obtain $(-3,4)$."],
  ],
  "fm-matrix": [
    ["How many entries does a $3\\times2$ matrix have?", "Each of its three rows contains two entries."],
    ["A $3\\times2$ matrix multiplies a compatible column vector. How many components does the result have?", "Each of the three rows contributes one output."],
    ["Multiply the row $(2,-1,3)$ by the column with entries $1,4,2$.", "Multiply corresponding entries and add $2-4+6$."],
    ["How many rows does the transpose of a $4\\times7$ matrix have?", "Transposition exchanges rows and columns."],
  ],
  "fm-dot": [
    ["Calculate the dot product of $(1,2)$ and $(3,4)$.", "Multiply corresponding components and add the two products."],
    ["Calculate the dot product of $(2,3)$ and $(3,-2)$.", "The two terms are 6 and −6."],
    ["Find the cosine of the angle between $(3,4)$ and $(0,2)$.", "The dot product is eight and the product of the lengths is ten."],
    ["Find the signed scalar projection of $(5,7)$ onto the unit direction $(-1,0)$.", "The negative result means the component points against the specified direction."],
  ],
  "fm-logic": [
    ["If P is true and Q is false, is $P\\Rightarrow Q$ true or false?", "This is the only truth assignment that makes the implication false.", ["false"]],
    ["If P is false and Q is true, is $P\\lor Q$ true or false?", "An inclusive disjunction is true when at least one side is true.", ["true"]],
    ["Of the four truth assignments for P and Q, how many make $P\\Rightarrow Q$ true?", "Exclude only the case in which P is true and Q is false."],
    ["What is the minimum number of counterexamples needed to refute a universal statement?", "One qualifying object for which the claim is false is sufficient."],
  ],
  "fm-proof": [
    ["Does the single example $2+4=6$ prove that the sum of any two even integers is even? Answer yes or no.", "A single example does not establish a statement about arbitrary even integers.", ["no"]],
    ["For integer k, what is the remainder when $(2k+1)^2$ is divided by 2?", "Expand it as twice an integer plus one."],
    ["Does $a^2+b^2=(a+b)^2$ hold when $a=b=1$? Answer yes or no.", "The left side equals two; the right side equals four.", ["no"]],
    ["For any integer n, what is the remainder when $n(n+1)$ is divided by 2?", "One of the two consecutive integers must be even."],
  ],
  "is-clt": [
    ["What is the center of the limiting standard normal distribution in the central limit theorem?", "Centering subtracts the population mean before scaling. The limiting distribution has mean zero."],
    ["A sample of 36 independent observations has population standard deviation 12. What is the standard error of the sample mean?", "$12/\\sqrt{36}=2$."],
    ["For 100 independent Bernoulli trials with success probability 0.5, the observed proportion is 0.60. What is its standardized value?", "The standard error is 0.05, so $(0.60-0.50)/0.05=2$."],
    ["The population standard deviation is 8 and the sample size is 64. The mean of this independent sample is 2 above the population mean. What is its standardized value?", "The standard error is 1, so a difference of 2 is two standard errors."],
  ],
} as const satisfies Record<EditionId, readonly (readonly [string, string, (readonly string[])?])[]>;
