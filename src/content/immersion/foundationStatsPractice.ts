import type { FoundationStatsId } from "./foundationStatsTitles";

export const foundationStatsPractice = {
  "fs-population": [
    ["A survey records answers from 80 students. What is the sample size?", "Each surveyed student is one unit."],
    ["A school has 1,200 students. A stratified sample includes 120 of them. What percentage of the population is sampled? Enter the number without the percent sign.", "Divide 120 by 1,200 and multiply by 100."],
    ["A questionnaire was distributed only in one popular club. Can its responses be treated as a simple random sample of all students? Answer yes or no.", "Students outside the club did not have the same chance of selection.", ["no"]],
    ["A survey randomly selects 110 people. Twelve do not reply. How many responses were received?", "Subtract the number of nonrespondents from the number selected."],
  ],
  "fs-variables": [
    ["Should a postal code be treated as a quantitative measurement? Answer yes or no.", "Digits can encode labels without measuring a magnitude.", ["no"]],
    ["An observation includes colour, head count, and body mass. How many variables are quantitative?", "Head count is a number of people and body mass is measured."],
    ["Mean heights for five classes are rounded to one decimal place. Should the underlying height measurement be treated as continuous or discrete?", "Display precision does not change the modeling scale of the underlying measurement.", ["continuous"]],
    ["A library record includes a member ID, branch name, number of books borrowed, and days overdue. How many variables are categorical?", "The member ID and branch name are labels."],
  ],
  "fs-scales": [
    ["When a survey records colour names, is its scale nominal or ordinal?", "The colour labels have no intrinsic ranking.", ["nominal", "nominal scale"]],
    ["What level of measurement describes finishing positions in a race?", "The positions can be ranked but equal gaps between ranks do not represent equal performance gaps.", ["ordinal", "ordinal scale"]],
    ["Can 20°C be interpreted as twice the thermodynamic temperature of 10°C? Answer yes or no.", "Celsius has a conventional zero point.", ["no"]],
    ["Mass rises from 3 kg to 12 kg. By what factor has it increased?", "The ratio scale permits division of the two measurements."],
  ],
  "fs-mean": [
    ["Find the arithmetic mean of 2, 3, and 7.", "Their sum is 12. Divide by three."],
    ["Three people average 10 units and two average 20 units. Find the mean for the five people.", "Their combined total is 30 + 40."],
    ["Eight values have mean 20. One value increases by 16. What is the new mean?", "The sum rises by 16, so the mean rises by two."],
    ["Five values have mean 12. Remove the value 20. Find the mean of the remaining four.", "The remaining total is 60 − 20."],
  ],
  "fs-median": [
    ["Find the median of 7, 1, and 3.", "Sort the observations to get 1, 3, and 7."],
    ["Find the median of 1, 2, 8, and 50.", "Average the middle pair 2 and 8."],
    ["In the list 3, 4, 7, 12, and 100, replace 100 with 200. How much does the median change?", "Seven stays in the middle position."],
    ["Remove the smallest and largest values from 2, 5, 6, 8, 99, and 120. Find the median of the remaining values.", "The two middle values are six and eight."],
  ],
  "fs-mode": [
    ["Find the mode of 1, 1, 2, and 8.", "One occurs twice, more than any other value."],
    ["How many modes are tied for highest frequency in 1, 2, 2, 3, 3, and 5?", "Two and three each occur twice."],
    ["Three equal-width bins have counts 7, 11, and 8, indexed from one. Give the index of the modal bin.", "The greatest count is 11."],
    ["The counts for red, blue, and green are 9, 8, and 3. How many additional blue observations are needed for blue to be the unique mode?", "Blue must reach ten. Reaching nine would create a tie."],
  ],
  "fs-variance": [
    ["Find the population variance of 2, 2, and 2.", "All deviations from the mean are zero."],
    ["Find the population variance of 0 and 4.", "The mean is two and both squared deviations are four."],
    ["Find the sample variance, using the n − 1 denominator, for 1, 3, and 5.", "Divide the sum of squared deviations, eight, by two."],
    ["A population has variance three. Multiply every value by −2 and add seven. Find the new variance.", "The multiplier squares to four. Shifting all values by seven does not change the deviations."],
  ],
  "fs-sd": [
    ["A sample has variance 16. What is its standard deviation?", "Take the nonnegative square root."],
    ["A sample has standard deviation seven. Add 100 to every value. Find the new standard deviation.", "A shift changes the mean and every value equally."],
    ["Convert a standard deviation of 12 mm to centimetres.", "Divide the value in millimetres by ten."],
    ["A standard deviation is three. Multiply all observations by −4. Find the new standard deviation.", "Lengths scale by the absolute value of the multiplier."],
  ],
  "fs-quartiles": [
    ["Use the lesson's linear interpolation convention to find the first quartile of 1, 2, 3, 4, and 5.", "The zero-based position is 4 × 0.25 = 1."],
    ["Use the lesson's linear interpolation convention to find the third quartile of 0, 4, 8, and 12.", "Position 2.25 gives 8 + 0.25 × 4."],
    ["Use the lesson's linear interpolation convention to find the IQR of 1, 3, 5, and 9.", "The first quartile is 2.5 and the third quartile is six."],
    ["Compute the third quartile minus the first quartile for −6, −2, 2, 6, and 10 using the lesson's convention.", "The quartiles are at indices one and three, with values −2 and 6."],
  ],
  "fs-percentiles": [
    ["What quantile level p corresponds to the 50th percentile? Enter it as a number between zero and one.", "Divide 50 by 100."],
    ["Find the 75th percentile of 3, 7, and 11 with the lesson's linear interpolation.", "Interpolate at zero-based position 1.5."],
    ["Find the 90th percentile of 0, 10, 20, 30, and 40 with the lesson's linear interpolation.", "Interpolate between 30 and 40 at position 3.6."],
    ["Find the 10th percentile of 1, 3, 9, 11, and 21 with the lesson's linear interpolation.", "Position 0.4 gives 1 + 0.4 × 2."],
  ],
  "fs-outliers": [
    ["The first and third quartiles are 10 and 20. Find the upper Tukey fence.", "Add 1.5 times the interquartile range of ten to 20."],
    ["The lower and upper fences are 0 and 12. How many of −1, 0, 6, and 13 are strictly outside?", "Only −1 and 13 are strictly outside. Zero is on the fence."],
    ["Find the upper Tukey fence for 2, 3, 4, 5, and 40 using the lesson's quartile convention.", "The quartiles are three and five."],
    ["An automated rule flags a large order. Is the flag alone sufficient to conclude that the order is a data error? Answer yes or no.", "A genuine extreme event may have been recorded correctly.", ["no"]],
  ],
  "fs-counting": [
    ["Choose one shirt from three and one hat from four. How many outfits are possible?", "For each of the three shirts there are four hats."],
    ["Choose two people from six without assigning roles. How many pairs are possible?", "Divide the 6 × 5 ordered choices by two."],
    ["Arrange three different colours in three labelled slots using a palette of five. How many arrangements are possible?", "There are five, then four, then three choices."],
    ["Choose a group of three from eight candidates with no assigned roles. How many groups are possible?", "Divide 8 × 7 × 6 by the six orders of each group."],
  ],
  "fs-probability": [
    ["If $P(A)=0.3$, find $P(A^c)$.", "An event and its complement partition the sample space."],
    [String.raw`If $P(A)=0.5$, $P(B)=0.4$, and $P(A\cap B)=0.2$, find $P(A\cup B)$.`, "Add the marginal probabilities and subtract the overlap."],
    ["A fair six-sided die is rolled once. What is the probability of an even number or a number greater than three?", "The union of the two outcome sets is {2, 4, 5, 6}."],
    ["A fair coin is tossed independently three times. What is the probability of at least one head?", "Subtract the probability of all tails, 1/8, from one."],
  ],
  "fs-conditional": [
    [String.raw`If $P(B)=0.5$ and $P(A\cap B)=0.2$, find $P(A\mid B)$.`, "Divide 0.2 by 0.5."],
    ["Of 30 registrants, 18 attend an event. What fraction attends given registration?", "Use the 30 registrants as the denominator."],
    [String.raw`If $P(A)=0.25$, $P(B)=0.2$, and $P(A\cap B)=0.05$, are A and B independent? Answer yes or no.`, "The product 0.25 × 0.2 equals the joint probability.", ["yes"]],
    ["In two independent trials, the first success probability is 0.7 and the second is 0.6. Find the probability of success in both.", "Multiply the success probabilities because the trials are independent."],
  ],
  "fs-bayes": [
    ["Of 40 flagged items, ten really are defective. Find the probability that an item is defective given a flag.", "The reference group consists of the 40 flagged items."],
    [String.raw`Suppose $P(H)=0.1$, $P(E\mid H)=0.8$, and $P(E\mid H^c)=0.2$. Find $P(E)$.`, "Add 0.1 × 0.8 and 0.9 × 0.2."],
    [String.raw`With $P(H)=0.1$, $P(E\mid H)=0.8$, and $P(E\mid H^c)=0.2$, find $P(H\mid E)$.`, "Divide the joint probability 0.08 by the evidence probability 0.26."],
    ["A shipment has 200 items, 20 of which are defective. An inspection flags 16 defective and 18 nondefective items. Find the probability of a defect given a flag.", "There are 16 true positives among 16 + 18 flagged items."],
  ],
  "fs-correlation": [
    ["The paired points lie exactly on an increasing straight line, and x varies. What is Pearson's r?", "The centred data columns point in the same direction."],
    ["The paired data satisfy $y=10-3x$, with a nonconstant x column. What is Pearson's r?", "The centred y column is a negative multiple of the centred x column."],
    ["Pearson's r is 0.6 when y is measured in metres. If y is expressed in centimetres, what is r?", "A positive scale factor cancels in the normalized dot product."],
    ["Does a sample correlation of zero rule out nonlinear association? Answer yes or no.", "A symmetric x column can be uncorrelated with its square despite a deterministic relationship.", ["no"]],
  ],
  "fs-charts": [
    ["Which chart most directly shows the association between two paired numerical measurements?", "Plot one point per observed pair.", ["scatter plot", "scatterplot", "scatter chart"]],
    ["A histogram bin of width four has count 12. Find its frequency density.", "Divide the count by the width."],
    ["Which chart connects monthly resource usage measurements in time order to show the trend?", "Place time on an ordered axis and join successive observations.", ["line chart", "line graph", "line plot"]],
    ["A histogram's height represents frequency density. A bin of width three has height five. How many observations are in the bin?", "The bin's area is its count."],
  ],
} as const satisfies Record<FoundationStatsId, readonly (readonly [string, string, (readonly string[])?])[]>;
