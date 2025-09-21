import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './QuestionDetails.css';

const QuestionDetails = () => {
  const { token } = useContext(AuthContext);
  const { id } = useParams();

  const [question, setQuestion] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [clickedSteps, setClickedSteps] = useState([]);
  const [markedForReview, setMarkedForReview] = useState([]);
  const [markedDoubt, setMarkedDoubt] = useState([]); // ✅ for doubt steps
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);
  const [message, setMessage] = useState('');

  // ⏱️ Time tracking
  const [stepStartTime, setStepStartTime] = useState(null);
  const [stepTimes, setStepTimes] = useState({}); // {stepNumber: seconds}
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    const fetchQuestion = async () => {
      setLoading(true);
      setMessage('');
      try {
        const { data } = await api.get(`/student/questions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setQuestion(data);
        setQuestionStartTime(Date.now()); // start overall timer
      } catch (err) {
        console.error(err);
        setMessage('❌ Failed to load question');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [id, token]);

  // ⏱️ record time when switching steps
  const recordStepTime = (prevStep) => {
    if (prevStep !== null && stepStartTime) {
      const elapsed = Math.floor((Date.now() - stepStartTime) / 1000);
      setStepTimes((prev) => ({
        ...prev,
        [prevStep + 1]: (prev[prevStep + 1] || 0) + elapsed,
      }));
    }
  };

  const handleStepClick = async (stepIndex) => {
    // record previous step time before switching
    recordStepTime(activeStep);

    const stepNumber = stepIndex + 1;
    setShowHint(false);
    setShowAnswer(false);
    setActiveStep(stepIndex);
    setLoadingStep(stepIndex);
    setMessage('');
    setStepStartTime(Date.now()); // start timer for new step

    try {
      const res = await api.post(
        '/student/step-click',
        { questionId: id, stepNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 200 || res.status === 201) {
        setClickedSteps((prev) => [...new Set([...prev, stepNumber])]);
        setShowHint(true);
      }
    } catch (err) {
      console.error('❌ Error recording step click:', err);
      setMessage('❌ Failed to record step click');
      setShowHint(true);
    } finally {
      setLoadingStep(null);
    }
  };

  const handleRevealAnswer = () => setShowAnswer(true);

  // ✅ Mark for Review toggle
  const handleMarkForReview = async (stepIndex) => {
    const stepNumber = stepIndex + 1;
    const isMarked = markedForReview.includes(stepNumber);
    const updated = isMarked
      ? markedForReview.filter((s) => s !== stepNumber)
      : [...markedForReview, stepNumber];

    setMarkedForReview(updated);

    try {
      await api.post(
        '/student/mark-for-review',
        { questionId: id, stepNumber, marked: !isMarked },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('❌ Error marking step for review:', err);
    }
  };

  // ✅ Mark Doubt toggle
  const handleMarkDoubt = async (stepIndex) => {
    const stepNumber = stepIndex + 1;
    const isMarked = markedDoubt.includes(stepNumber);
    const updated = isMarked
      ? markedDoubt.filter((s) => s !== stepNumber)
      : [...markedDoubt, stepNumber];

    setMarkedDoubt(updated);

    try {
      await api.post(
        '/student/mark-doubt-step',
        { questionId: id, stepNumber, marked: !isMarked },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('❌ Error marking doubt step:', err);
    }
  };

  // When unmounting, save final times
  useEffect(() => {
    return () => {
      recordStepTime(activeStep);
      const totalTime = Math.floor((Date.now() - questionStartTime) / 1000);
      // send overall + per-step time
      api.post(
        '/student/save-time',
        { questionId: id, stepTimes, totalTime },
        { headers: { Authorization: `Bearer ${token}` } }
      ).catch((err) => console.error('❌ Error saving time:', err));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep]);

  if (loading) return <p>Loading question...</p>;
  if (!question) return <p>{message || 'Question not found'}</p>;

  const subjectName = question.subject?.name || question.subject || 'Unknown';
  const chapterName = question.chapter?.name || question.chapter || 'Unknown';
  const topicName = question.topic?.name || question.topic || 'Unknown';
  const stepsCount = question.steps?.length || 0;

  const isCompleted =
    activeStep !== null && clickedSteps.length === stepsCount && showAnswer;

  return (
    <div className="question-details">
      <h1 dangerouslySetInnerHTML={{ __html: question.title || '' }} />

      {question.titleDiagram?.url && (
        <div className="title-diagram">
          <img
            src={question.titleDiagram.url}
            alt="Title Diagram"
            className="question-image"
          />
        </div>
      )}

      {isCompleted && <span className="checkmark">✅</span>}

      <p className="meta">
        <strong>Subject:</strong> {subjectName} |{' '}
        <strong>Chapter:</strong> {chapterName} |{' '}
        <strong>Topic:</strong> {topicName}
      </p>

      <div className="step-section">
        <h3>Steps</h3>
        <div className="step-buttons">
          {stepsCount > 0 ? (
            question.steps.map((_, index) => (
              <button
                key={index}
                onClick={() => handleStepClick(index)}
                disabled={loadingStep === index}
                className={`step-button ${activeStep === index ? 'active' : ''} 
                  ${markedForReview.includes(index + 1) ? 'marked' : ''} 
                  ${markedDoubt.includes(index + 1) ? 'doubt' : ''}`}
              >
                Step {index + 1}
              </button>
            ))
          ) : (
            <p>No steps available for this question.</p>
          )}
        </div>

        {activeStep !== null && (
          <div className="step-display">
            {loadingStep === activeStep ? (
              <p>Loading step details...</p>
            ) : (
              <>
                {showHint && (
                  <div className="hint">
                    <h4>Hint:</h4>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: question.steps[activeStep].hint || '',
                      }}
                    />
                  </div>
                )}

                {showAnswer && (
                  <div className="answer">
                    <h4>Answer:</h4>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: question.steps[activeStep].content || '',
                      }}
                    />
                  </div>
                )}

                {question.steps[activeStep].stepImage?.url && (
                  <div className="step-image">
                    <img
                      src={question.steps[activeStep].stepImage.url}
                      alt={`Step ${activeStep + 1} Image`}
                      className="question-image"
                    />
                  </div>
                )}

                {/* Controls */}
                {!showAnswer && showHint && (
                  <button onClick={handleRevealAnswer}>Reveal Answer</button>
                )}
                <button onClick={() => handleMarkForReview(activeStep)}>
                  {markedForReview.includes(activeStep + 1)
                    ? 'Unmark Review'
                    : 'Mark for Review'}
                </button>
                <button onClick={() => handleMarkDoubt(activeStep)}>
                  {markedDoubt.includes(activeStep + 1)
                    ? 'Remove Doubt'
                    : 'Mark Doubt'}
                </button>

                {/* ⏱️ Show time spent */}
                {stepTimes[activeStep + 1] && (
                  <p className="time-spent">
                    ⏱️ Time spent on this step: {stepTimes[activeStep + 1]}s
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {isCompleted && (
        <p className="complete-message">🎉 You have completed this question!</p>
      )}

      {message && <p className="error">{message}</p>}
    </div>
  );
};

export default QuestionDetails;
