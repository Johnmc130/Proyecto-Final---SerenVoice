import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FaArrowLeft, FaCalendar, FaUsers, FaClock, FaCheck, FaPlay, 
  FaGamepad, FaHeart, FaLungs, FaComment, FaTasks, FaEllipsisH,
  FaLightbulb, FaSmile, FaMeh, FaFrown, FaStar, FaMusic
} from 'react-icons/fa';
import { GiMeditation } from 'react-icons/gi';
import groupsService from '../../services/groupsService';
import authService from '../../services/authService';
import PageCard from '../../components/Shared/PageCard';
import Spinner from '../../components/Publico/Spinner';
import '../../global.css';

// Componentes específicos para cada tipo de actividad
// eslint-disable-next-line no-unused-vars
const JuegoGrupalActivity = ({ actividad, onComplete, participacion }) => {
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  
  // Preguntas de ejemplo para el juego de bienestar emocional
  const questions = [
    { 
      question: "¿Cuál es una técnica efectiva para manejar el estrés?",
      options: ["Respiración profunda", "Contener la respiración", "Respirar rápido", "Ignorar el estrés"],
      correct: 0
    },
    {
      question: "¿Qué emoción representa el color azul comúnmente?",
      options: ["Ira", "Calma", "Miedo", "Alegría"],
      correct: 1
    },
    {
      question: "¿Cuál de estas actividades ayuda a reducir la ansiedad?",
      options: ["Ver noticias constantemente", "Meditación", "Aislarse completamente", "Consumir cafeína"],
      correct: 1
    }
  ];

  const handleAnswer = (optionIndex) => {
    if (optionIndex === questions[currentQuestion].correct) {
      setScore(s => s + 1);
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(c => c + 1);
    } else {
      setGameEnded(true);
    }
  };

  const handleFinish = () => {
    onComplete({ 
      notas: `Juego completado con puntuación: ${score}/${questions.length}`,
      estado_emocional_despues: score >= 2 ? 'positivo' : 'neutral'
    });
  };

  if (!gameStarted) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <FaGamepad size={64} color="var(--color-primary)" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>Juego de Bienestar Emocional</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          Responde preguntas sobre bienestar emocional y aprende técnicas útiles.
        </p>
        <button 
          onClick={() => setGameStarted(true)} 
          className="auth-button"
          style={{ margin: '0 auto' }}
        >
          <FaPlay style={{ marginRight: '0.5rem' }} /> Comenzar Juego
        </button>
      </div>
    );
  }

  if (gameEnded) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <FaStar size={64} color="#ffc107" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>¡Juego Completado!</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.5rem', fontWeight: '600' }}>
          Puntuación: {score}/{questions.length}
        </p>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          {score === questions.length ? '¡Excelente! Dominas el tema.' : 
           score >= 2 ? '¡Muy bien! Sigue practicando.' : 
           'Sigue aprendiendo, mejorarás pronto.'}
        </p>
        <button onClick={handleFinish} className="auth-button" style={{ margin: '1rem auto 0' }}>
          <FaCheck style={{ marginRight: '0.5rem' }} /> Finalizar Actividad
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '1rem',
        color: 'var(--color-text-secondary)'
      }}>
        <span>Pregunta {currentQuestion + 1} de {questions.length}</span>
        <span>Puntuación: {score}</span>
      </div>
      
      <div style={{
        background: 'var(--color-panel)',
        padding: '1.5rem',
        borderRadius: '12px',
        border: '1px solid var(--color-shadow)'
      }}>
        <h4 style={{ color: 'var(--color-text-main)', marginBottom: '1.5rem' }}>
          {questions[currentQuestion].question}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {questions[currentQuestion].options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              style={{
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid var(--color-shadow)',
                background: 'var(--color-panel-solid)',
                color: 'var(--color-text-main)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s'
              }}
              onMouseOver={e => e.target.style.background = 'var(--color-primary)'}
              onMouseOut={e => e.target.style.background = 'var(--color-panel-solid)'}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// eslint-disable-next-line no-unused-vars
const EjercicioRespiracionActivity = ({ actividad, onComplete, participacion }) => {
  const [phase, setPhase] = useState('intro'); // intro, inhale, hold, exhale, complete
  const [cycles, setCycles] = useState(0);
  const [timer, setTimer] = useState(0);
  const totalCycles = 4;
  const TIEMPO_INHALAR = 4;
  const TIEMPO_MANTENER = 4;
  const TIEMPO_EXHALAR = 6;

  useEffect(() => {
    if (phase === 'intro') return;
    
    const durations = { inhale: TIEMPO_INHALAR, hold: TIEMPO_MANTENER, exhale: TIEMPO_EXHALAR };
    const nextPhase = { inhale: 'hold', hold: 'exhale', exhale: cycles + 1 >= totalCycles ? 'complete' : 'inhale' };
    
    if (phase === 'complete') return;
    
    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          if (phase === 'exhale') setCycles(c => c + 1);
          setPhase(nextPhase[phase]);
          return durations[nextPhase[phase]] || 0;
        }
        return t - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [phase, cycles]);

  const startExercise = () => {
    setPhase('inhale');
    setTimer(TIEMPO_INHALAR);
    setCycles(0);
  };

  const handleFinish = () => {
    onComplete({
      notas: `Ejercicio de respiración completado: ${totalCycles} ciclos`,
      estado_emocional_despues: 'relajado'
    });
  };

  const getPhaseText = () => {
    switch(phase) {
      case 'inhale': return 'Inhala profundamente';
      case 'hold': return 'Mantén el aire';
      case 'exhale': return 'Exhala lentamente';
      default: return '';
    }
  };

  const getPhaseColor = () => {
    switch(phase) {
      case 'inhale': return 'var(--color-success)';
      case 'hold': return '#2196F3';
      case 'exhale': return '#FF9800';
      default: return 'var(--color-text-secondary)';
    }
  };

  const getCircleSize = () => {
    if (phase === 'inhale') {
      return 120 + (TIEMPO_INHALAR - timer) * 25;
    } else if (phase === 'exhale') {
      return 220 - (TIEMPO_EXHALAR - timer) * 15;
    }
    return 220;
  };

  if (phase === 'intro') {
    return (
      <div style={{ textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🫁</div>
        <h2 style={{ color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Ejercicio de Respiración 4-4-6</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          Esta técnica de respiración consciente ayuda a reducir el estrés y la ansiedad.
        </p>
        
        <div style={{
          background: 'var(--color-panel)',
          borderRadius: '16px',
          padding: '1.5rem 2rem',
          maxWidth: '400px',
          margin: '0 auto 2rem',
          border: '1px solid var(--color-shadow)'
        }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-main)' }}>📋 Instrucciones</h3>
          <ul style={{ 
            textAlign: 'left', 
            color: 'var(--color-text-secondary)',
            listStyle: 'none',
            padding: 0,
            lineHeight: '2'
          }}>
            <li>🟢 Inhala profundamente por {TIEMPO_INHALAR} segundos</li>
            <li>🔵 Mantén el aire por {TIEMPO_MANTENER} segundos</li>
            <li>🟠 Exhala lentamente por {TIEMPO_EXHALAR} segundos</li>
            <li>🔄 Repite {totalCycles} ciclos completos</li>
          </ul>
        </div>
        
        <button 
          onClick={startExercise} 
          style={{
            background: 'linear-gradient(135deg, var(--color-success), #4caf50)',
            color: 'white',
            border: 'none',
            borderRadius: '30px',
            padding: '1rem 2.5rem',
            fontSize: '1.1rem',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)'
          }}
        >
          ▶️ Comenzar Ejercicio
        </button>
      </div>
    );
  }

  if (phase === 'complete') {
    return (
      <div style={{ textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{ color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>¡Ejercicio Completado!</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Has completado {totalCycles} ciclos de respiración consciente.
        </p>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          ¿Cómo te sientes ahora?
        </p>
        <button 
          onClick={handleFinish} 
          style={{
            background: 'linear-gradient(135deg, var(--color-success), #4caf50)',
            color: 'white',
            border: 'none',
            borderRadius: '30px',
            padding: '1rem 2.5rem',
            fontSize: '1.1rem',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)'
          }}
        >
          <FaCheck style={{ marginRight: '0.5rem' }} /> Finalizar Actividad
        </button>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '2.5rem' }}>
      {/* Progress indicator */}
      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
          Ciclo {cycles + 1} de {totalCycles}
        </p>
        <div style={{
          width: '100%',
          maxWidth: '300px',
          height: '8px',
          background: 'var(--color-shadow)',
          borderRadius: '4px',
          margin: '0 auto',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${((cycles + 1) / totalCycles) * 100}%`,
            height: '100%',
            background: 'linear-gradient(90deg, var(--color-primary), var(--color-success))',
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* Breathing bubble */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '280px',
        marginBottom: '1.5rem'
      }}>
        <div style={{
          width: getCircleSize(),
          height: getCircleSize(),
          borderRadius: '50%',
          background: `radial-gradient(circle, ${getPhaseColor()}40, ${getPhaseColor()}80)`,
          boxShadow: `0 0 40px ${getPhaseColor()}60`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.5s ease-in-out'
        }}>
          <div style={{ 
            fontSize: '3.5rem', 
            fontWeight: '700',
            color: getPhaseColor()
          }}>
            {timer}
          </div>
          <div style={{ 
            fontSize: '1rem',
            fontWeight: '500',
            color: getPhaseColor(),
            marginTop: '0.25rem'
          }}>
            {getPhaseText()}
          </div>
        </div>
      </div>

      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
        Sigue el ritmo del círculo para guiar tu respiración
      </p>
    </div>
  );
};

// eslint-disable-next-line no-unused-vars
const MeditacionGuiadaActivity = ({ actividad, onComplete, participacion }) => {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const steps = [
    { title: "Preparación", duration: 30, text: "Encuentra un lugar cómodo. Siéntate o acuéstate. Cierra los ojos suavemente." },
    { title: "Conexión con el cuerpo", duration: 60, text: "Nota cómo tu cuerpo hace contacto con la superficie. Siente el peso de tu cuerpo relajándose." },
    { title: "Respiración consciente", duration: 60, text: "Lleva tu atención a la respiración. No intentes cambiarla, solo obsérvala." },
    { title: "Relajación progresiva", duration: 90, text: "Relaja los músculos de tu rostro, cuello, hombros, brazos, manos, torso, piernas y pies." },
    { title: "Visualización", duration: 60, text: "Imagina un lugar seguro y tranquilo. Puede ser una playa, un bosque, o cualquier lugar que te brinde paz." },
    { title: "Gratitud", duration: 45, text: "Piensa en tres cosas por las que estás agradecido/a hoy. Permítete sentir esa gratitud." },
    { title: "Regreso", duration: 30, text: "Poco a poco, vuelve a ser consciente de tu entorno. Mueve suavemente los dedos, abre los ojos." }
  ];

  useEffect(() => {
    if (!playing || step >= steps.length) return;
    
    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          if (step < steps.length - 1) {
            setStep(s => s + 1);
            return steps[step + 1].duration;
          } else {
            setPlaying(false);
            setStep(steps.length);
            return 0;
          }
        }
        return t - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step]);

  const startMeditation = () => {
    setStep(0);
    setTimer(steps[0].duration);
    setPlaying(true);
  };

  const handleFinish = () => {
    onComplete({
      notas: 'Meditación guiada completada',
      estado_emocional_despues: 'tranquilo'
    });
  };

  if (step === 0 && !playing) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <GiMeditation size={64} color="var(--color-primary)" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>Meditación Guiada</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          Una sesión de {Math.round(steps.reduce((acc, s) => acc + s.duration, 0) / 60)} minutos para relajarte y conectar contigo mismo.
        </p>
        <button onClick={startMeditation} className="auth-button" style={{ margin: '0 auto' }}>
          <FaPlay style={{ marginRight: '0.5rem' }} /> Comenzar Meditación
        </button>
      </div>
    );
  }

  if (step >= steps.length) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <FaSmile size={64} color="#4caf50" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>Meditación Completada</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          Tómate un momento antes de continuar con tu día.
          ¿Cómo te sientes ahora?
        </p>
        <button onClick={handleFinish} className="auth-button" style={{ margin: '0 auto' }}>
          <FaCheck style={{ marginRight: '0.5rem' }} /> Finalizar Actividad
        </button>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{
        background: 'var(--color-panel)',
        padding: '2rem',
        borderRadius: '16px',
        border: '1px solid var(--color-shadow)',
        maxWidth: '500px',
        margin: '0 auto'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '1rem',
          color: 'var(--color-text-secondary)',
          fontSize: '0.9rem'
        }}>
          <span>Paso {step + 1} de {steps.length}</span>
          <span>{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
        </div>
        
        <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
          {steps[step].title}
        </h3>
        
        <p style={{ 
          color: 'var(--color-text-main)', 
          fontSize: '1.1rem', 
          lineHeight: '1.8',
          fontStyle: 'italic'
        }}>
          "{steps[step].text}"
        </p>
        
        <div style={{ 
          width: '100%', 
          height: '4px', 
          background: 'var(--color-shadow)', 
          borderRadius: '2px',
          marginTop: '1.5rem',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${(timer / steps[step].duration) * 100}%`,
            height: '100%',
            background: 'var(--color-primary)',
            transition: 'width 1s linear'
          }} />
        </div>
      </div>
    </div>
  );
};

// eslint-disable-next-line no-unused-vars
const ReflexionActivity = ({ actividad, onComplete, participacion }) => {
  const [respuestas, setRespuestas] = useState(['', '', '']);
  const [submitted, setSubmitted] = useState(false);
  
  const preguntas = [
    "¿Qué momento del día te hizo sentir más agradecido/a?",
    "¿Qué aprendiste hoy sobre ti mismo/a?",
    "¿Qué pequeña acción puedes hacer mañana para cuidar tu bienestar?"
  ];

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleFinish = () => {
    onComplete({
      notas: respuestas.join(' | '),
      estado_emocional_despues: 'reflexivo'
    });
  };

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <FaLightbulb size={64} color="#ffc107" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>¡Reflexión Guardada!</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          Gracias por tomarte este tiempo para reflexionar.
          Estas reflexiones son valiosas para tu crecimiento personal.
        </p>
        <button onClick={handleFinish} className="auth-button" style={{ margin: '0 auto' }}>
          <FaCheck style={{ marginRight: '0.5rem' }} /> Finalizar Actividad
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <FaComment size={48} color="var(--color-primary)" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '0.5rem' }}>Reflexión Personal</h3>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Tómate unos minutos para responder estas preguntas con honestidad.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px', margin: '0 auto' }}>
        {preguntas.map((pregunta, idx) => (
          <div key={idx}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              color: 'var(--color-text-main)',
              fontWeight: '500'
            }}>
              {idx + 1}. {pregunta}
            </label>
            <textarea
              value={respuestas[idx]}
              onChange={e => {
                const newRespuestas = [...respuestas];
                newRespuestas[idx] = e.target.value;
                setRespuestas(newRespuestas);
              }}
              rows={3}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--color-shadow)',
                background: 'var(--color-panel-solid)',
                color: 'var(--color-text-main)',
                resize: 'vertical'
              }}
              placeholder="Escribe tu respuesta..."
            />
          </div>
        ))}
        
        <button 
          onClick={handleSubmit} 
          className="auth-button"
          disabled={respuestas.every(r => !r.trim())}
          style={{ alignSelf: 'center' }}
        >
          <FaCheck style={{ marginRight: '0.5rem' }} /> Guardar Reflexión
        </button>
      </div>
    </div>
  );
};

// eslint-disable-next-line no-unused-vars
const TareaActivity = ({ actividad, onComplete, participacion }) => {
  const [notas, setNotas] = useState('');
  const [estadoAnimo, setEstadoAnimo] = useState(null);

  const handleFinish = () => {
    onComplete({
      notas: notas,
      estado_emocional_despues: estadoAnimo
    });
  };

  const emociones = [
    { value: 'muy_bien', icon: FaSmile, color: '#4caf50', label: 'Muy bien' },
    { value: 'bien', icon: FaSmile, color: '#8bc34a', label: 'Bien' },
    { value: 'neutral', icon: FaMeh, color: '#ff9800', label: 'Neutral' },
    { value: 'mal', icon: FaFrown, color: '#ff6b6b', label: 'No muy bien' },
  ];

  return (
    <div style={{ padding: '1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <FaTasks size={48} color="var(--color-primary)" />
        <h3 style={{ color: 'var(--color-text-main)', marginTop: '0.5rem' }}>Completar Tarea</h3>
      </div>

      <div style={{ 
        background: 'var(--color-panel)',
        padding: '1.5rem',
        borderRadius: '12px',
        border: '1px solid var(--color-shadow)',
        marginBottom: '1.5rem'
      }}>
        <h4 style={{ color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>{actividad.titulo}</h4>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
          {actividad.descripcion || 'Completa esta tarea y registra tus notas.'}
        </p>
      </div>

      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem', 
          color: 'var(--color-text-main)',
          fontWeight: '500'
        }}>
          ¿Cómo te sientes después de realizar esta tarea?
        </label>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {emociones.map(e => {
            const Icon = e.icon;
            return (
              <button
                key={e.value}
                onClick={() => setEstadoAnimo(e.value)}
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  border: estadoAnimo === e.value ? `2px solid ${e.color}` : '1px solid var(--color-shadow)',
                  background: estadoAnimo === e.value ? `${e.color}20` : 'var(--color-panel)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  minWidth: '80px',
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={24} color={e.color} />
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{e.label}</span>
              </button>
            );
          })}
        </div>

        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem', 
          color: 'var(--color-text-main)',
          fontWeight: '500'
        }}>
          Notas adicionales (opcional)
        </label>
        <textarea
          value={notas}
          onChange={e => setNotas(e.target.value)}
          rows={4}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: '8px',
            border: '1px solid var(--color-shadow)',
            background: 'var(--color-panel-solid)',
            color: 'var(--color-text-main)',
            resize: 'vertical',
            marginBottom: '1.5rem'
          }}
          placeholder="¿Qué observaste? ¿Cómo te sentiste? ¿Qué aprendiste?"
        />

        <button 
          onClick={handleFinish} 
          className="auth-button"
          disabled={!estadoAnimo}
          style={{ width: '100%' }}
        >
          <FaCheck style={{ marginRight: '0.5rem' }} /> Marcar como Completada
        </button>
      </div>
    </div>
  );
};

// Componente principal
export default function ActividadDetalle() {
  const { grupoId, actividadId } = useParams();
  const navigate = useNavigate();
  const [actividad, setActividad] = useState(null);
  const [participacion, setParticipacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completing, setCompleting] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const userData = authService.getUser();

  const cargarActividad = useCallback(async () => {
    try {
      const data = await groupsService.obtenerActividad(actividadId);
      setActividad(data);
      
      // Verificar mi participación
      try {
        const part = await groupsService.obtenerMiParticipacion(actividadId);
        setParticipacion(part?.participacion || null);
      } catch {
        setParticipacion(null);
      }
    } catch (e) {
      console.error(e);
      setError('Error al cargar la actividad');
    } finally {
      setLoading(false);
    }
  }, [actividadId]);

  useEffect(() => {
    cargarActividad();
  }, [cargarActividad]);

  const handleParticipate = async () => {
    try {
      await groupsService.participarActividad(actividadId, {});
      await cargarActividad();
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.error || 'Error al registrar participación');
    }
  };

  const handleComplete = async (data) => {
    if (!participacion) return;
    
    setCompleting(true);
    try {
      await groupsService.completarParticipacion(participacion.id_participacion, data);
      await cargarActividad();
    } catch (e) {
      console.error(e);
      setError('Error al completar la actividad');
    } finally {
      setCompleting(false);
    }
  };

  const getActivityIcon = (tipo) => {
    const icons = {
      'juego_grupal': FaGamepad,
      'ejercicio_respiracion': FaLungs,
      'meditacion_guiada': GiMeditation,
      'reflexion': FaComment,
      'tarea': FaTasks,
      'otro': FaEllipsisH
    };
    return icons[tipo] || FaTasks;
  };

  const getActivityComponent = () => {
    if (participacion?.completada) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaCheck size={64} color="#4caf50" />
          <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>Actividad Completada</h3>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Completaste esta actividad el {new Date(participacion.fecha_completada).toLocaleDateString('es-ES')}.
          </p>
          {participacion.notas_participante && (
            <div style={{
              background: 'var(--color-panel)',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid var(--color-shadow)',
              marginTop: '1rem',
              textAlign: 'left',
              maxWidth: '500px',
              margin: '1rem auto 0'
            }}>
              <strong style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>Tus notas:</strong>
              <p style={{ color: 'var(--color-text-main)', margin: '0.5rem 0 0' }}>{participacion.notas_participante}</p>
            </div>
          )}
        </div>
      );
    }

    if (!participacion) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaPlay size={64} color="var(--color-primary)" />
          <h3 style={{ color: 'var(--color-text-main)', marginTop: '1rem' }}>¿Listo para comenzar?</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
            Regístrate en esta actividad para comenzar.
          </p>
          <button onClick={handleParticipate} className="auth-button" style={{ margin: '0 auto' }}>
            <FaPlay style={{ marginRight: '0.5rem' }} /> Participar en Actividad
          </button>
        </div>
      );
    }

    const props = { actividad, onComplete: handleComplete, participacion };
    
    switch (actividad.tipo_actividad) {
      case 'juego_grupal':
        return <JuegoGrupalActivity {...props} />;
      case 'ejercicio_respiracion':
        return <EjercicioRespiracionActivity {...props} />;
      case 'meditacion_guiada':
        return <MeditacionGuiadaActivity {...props} />;
      case 'reflexion':
        return <ReflexionActivity {...props} />;
      case 'tarea':
      default:
        return <TareaActivity {...props} />;
    }
  };

  if (loading) {
    return (
      <PageCard title="Cargando actividad...">
        <Spinner />
      </PageCard>
    );
  }

  if (error && !actividad) {
    return (
      <PageCard title="Error">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--color-error)' }}>{error}</p>
          <button onClick={() => navigate(-1)} className="auth-button">
            <FaArrowLeft style={{ marginRight: '0.5rem' }} /> Volver
          </button>
        </div>
      </PageCard>
    );
  }

  const ActivityIcon = getActivityIcon(actividad?.tipo_actividad);

  return (
    <div className="actividad-detalle-content page-content">
      <PageCard size="lg">
        {completing && <Spinner overlay message="Guardando..." />}
        
        {/* Header con botón de volver */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1rem', 
          marginBottom: '1.5rem'
        }}>
          <button
            onClick={() => navigate(`/grupos/${grupoId}`)}
            style={{
              background: 'var(--color-panel)',
              border: '1px solid var(--color-shadow)',
              borderRadius: '8px',
              padding: '0.75rem',
              cursor: 'pointer',
              color: 'var(--color-text-main)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <FaArrowLeft />
          </button>
          <div>
            <h1 style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '1.5rem' }}>
              {actividad.titulo}
            </h1>
            <span style={{ 
              color: 'var(--color-text-secondary)', 
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '0.25rem'
            }}>
              <ActivityIcon /> {actividad.tipo_actividad?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(255, 107, 107, 0.1)',
            color: '#ff6b6b',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        {/* Info de la actividad */}
        <div style={{
          background: 'var(--color-panel)',
          padding: '1rem',
          borderRadius: '12px',
          border: '1px solid var(--color-shadow)',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
            <FaCalendar />
            <span>{actividad.fecha_inicio ? new Date(actividad.fecha_inicio).toLocaleDateString('es-ES') : 'Sin fecha'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
            <FaUsers />
            <span>{actividad.participantes_completados || 0}/{actividad.participantes_totales || 0} completados</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
            <FaClock />
            <span>Creado por {actividad.creador_nombre || 'Facilitador'}</span>
          </div>
        </div>

        {/* Descripción */}
        {actividad.descripcion && (
          <div style={{
            background: 'var(--color-panel)',
            padding: '1rem',
            borderRadius: '12px',
            border: '1px solid var(--color-shadow)',
            marginBottom: '1.5rem'
          }}>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              {actividad.descripcion}
            </p>
          </div>
        )}

        {/* Contenido de la actividad */}
        <div style={{
          background: 'var(--color-panel)',
          borderRadius: '16px',
          border: '1px solid var(--color-shadow)',
          overflow: 'hidden',
          minHeight: '400px'
        }}>
          {getActivityComponent()}
        </div>
      </PageCard>
    </div>
  );
}
