"use client";

import { generateQuiz, saveQuizResult } from "@/actions/interview";
import useFetch from "@/hooks/use-fetch";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarLoader } from "react-spinners";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import QuizResult from "./quiz-result";

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultfn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };
  const calculateScore = () => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });
    return (correct / quizData.length) * 100;
  };

  const finishQuiz = async () => {
    const score = calculateScore();

    try {
      await saveQuizResultfn(quizData, answers, score);
      toast.success("Quiz completed successfully");
    } catch (error) {
      toast.error("Failed to save quiz result");
    }
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    generateQuizFn();
    setResultData(null);
  };

  if (generatingQuiz) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  if (resultData) {
    return (
      <div className="flex justify-center">
        <div className="mx-2 w-full max-w-4xl">
          <QuizResult result={resultData} onStartNew={startNewQuiz} />
        </div>
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Card className="mx-2 max-w-2xl w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-xl md:text-2xl lg:text-3xl">
              Ready to test your knowledge?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground text-sm md:text-base lg:text-lg text-center leading-relaxed">
              This quiz contains 10 questions specific to your industry and
              skills. Take your time and choose the best answer for each
              question.
            </p>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full text-sm md:text-base"
              onClick={generateQuizFn}
            >
              Start Quiz
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const question = quizData[currentQuestion];
  return (
    <div className="flex justify-center">
      <Card className="mx-2 max-w-4xl w-full">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl lg:text-2xl">
            Question {currentQuestion + 1} of {quizData.length}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-base md:text-lg lg:text-xl font-medium leading-relaxed">
            {question.question}
          </p>

          <RadioGroup className="space-y-3" onValueChange={handleAnswer}>
            {question.options.map((option, index) => {
              return (
                <div
                  className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                  key={index}
                >
                  <RadioGroupItem
                    value={option}
                    id={`option-${index}`}
                    className="mt-1"
                  />
                  <Label
                    htmlFor={`option-${index}`}
                    className="text-sm md:text-base cursor-pointer leading-relaxed flex-1"
                  >
                    {option}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>

          {showExplanation && (
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="font-medium text-sm md:text-base mb-2">
                Explanation
              </p>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                {question.explanation}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 sm:gap-0">
          {!showExplanation && (
            <Button
              onClick={() => setShowExplanation(true)}
              variant="outline"
              disabled={!answers[currentQuestion]}
              className="w-full sm:w-auto text-sm md:text-base"
            >
              Show Explanation
            </Button>
          )}

          <Button
            onClick={handleNext}
            className="w-full sm:w-auto sm:ml-auto text-sm md:text-base"
            disabled={!answers[currentQuestion] || savingResult}
          >
            {savingResult && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {currentQuestion < quizData.length - 1
              ? "Next Question"
              : "Finish Quiz"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Quiz;
