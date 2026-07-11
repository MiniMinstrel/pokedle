import { motion } from "motion/react";
import {
  ArrowBigDown,
  ArrowBigUp,
  Ban,
  CircleCheck,
  CircleX,
} from "lucide-react";

import { GuessRecord } from "@/app/types/GuessRecord";
import { GuessResultCard } from "@/components/custom/guess-result-card";

interface PreviousGuessesProps {
  guesses: GuessRecord[];
}

export function PreviousGuesses({ guesses }: PreviousGuessesProps) {
  if (guesses.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 w-full">
      <h2 className="text-2xl font-bold mb-4">Previous Guesses</h2>
      <div className="flex flex-col gap-4">
        {guesses.map((guess) => {
          const cards = [
            {
              label: "Pokemon",
              value: guess.imageUrl ? (
                <img
                  src={guess.imageUrl}
                  alt={guess.name}
                  className="w-22 h-22 aspect-square object-contain"
                />
              ) : (
                "-"
              ),
              correct: guess.isCorrect,
              subtext: guess.name,
            },
            {
              label: "Type 1",
              value: (
                <img
                  src={`/icons/${guess.type1Guess}.svg`}
                  alt={guess.type1Guess}
                  className="w-22 h-22 py-2 drop-shadow-sm drop-shadow-neutral-950"
                />
              ),
              correct: guess.type1Correct,
              subtext: guess.type1Guess,
            },
            {
              label: "Type 2",
              value:
                guess.type2Guess === "none" ? (
                  <Ban className="w-20 h-20 my-[0.2rem]" />
                ) : (
                  <img
                    src={`/icons/${guess.type2Guess}.svg`}
                    alt={guess.type2Guess}
                    className="w-22 h-22 py-2 drop-shadow-sm drop-shadow-neutral-950"
                  />
                ),
              correct: guess.type2Correct,
              subtext: guess.type2Guess,
            },
            {
              label: "Evo Stage",
              value: guess.evolutionStageCorrect ? (
                <CircleCheck className="w-20 h-20 my-1" />
              ) : (
                <CircleX className="w-20 h-20 my-1" />
              ),
              correct: guess.evolutionStageCorrect,
              subtext: guess.evolutionStageGuess,
            },
            {
              label: "Can Evolve",
              value: guess.canStillEvolveCorrect ? (
                <CircleCheck className="w-20 h-20 mt-3" />
              ) : (
                <CircleX className="w-20 h-20 my-1" />
              ),
              correct: guess.canStillEvolveCorrect,
              subtext: guess.canStillEvolveGuess,
            },
            {
              label: "Highest Stat",
              value: guess.baseStatCorrect ? (
                <CircleCheck className="w-20 h-20" />
              ) : (
                <CircleX className="w-20 h-20" />
              ),
              correct: guess.baseStatCorrect,
              subtext: guess.baseStatGuess,
            },
            {
              label: "Generation",
              value: guess.generationCorrect ? (
                <CircleCheck className="w-20 h-20" />
              ) : guess.generationComparison === "higher" ? (
                <ArrowBigUp className="w-20 h-20" />
              ) : (
                <ArrowBigDown className="w-20 h-20" />
              ),
              correct: guess.generationCorrect,
              subtext: guess.generationGuess,
            },
            {
              label: "Height",
              value: guess.heightCorrect ? (
                <CircleCheck className="w-20 h-20" />
              ) : guess.heightComparison === "taller" ? (
                <ArrowBigUp className="w-20 h-20" />
              ) : (
                <ArrowBigDown className="w-20 h-20" />
              ),
              correct: guess.heightCorrect,
              subtext: guess.heightGuess,
            },
            {
              label: "Weight",
              value: guess.weightCorrect ? (
                <CircleCheck className="w-20 h-20" />
              ) : guess.weightComparison === "heavier" ? (
                <ArrowBigUp className="w-20 h-20 mt-3" />
              ) : (
                <ArrowBigDown className="w-20 h-20 mt-3" />
              ),
              correct: guess.weightCorrect,
              subtext: guess.weightGuess,
            },
          ];

          return (
            <div key={guess.name}>
              <div className="flex gap-3 overflow-x-auto overflow-y-hidden pb-2">
                {cards.map((card, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="h-46"
                    key={`${card.label}-${guess.name}`}>
                    <GuessResultCard
                      label={card.label}
                      value={card.value}
                      subtext={card.subtext}
                      correct={card.correct}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
