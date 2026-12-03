import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { registrationService } from '../services/registrationService';
import { useToast } from '../hooks/useToast';
import GlassCard from '../components/common/GlassCard';
import GlowButton from '../components/common/GlowButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StepIndicator from '../components/registration/StepIndicator';
import TeamInfoStep from '../components/registration/TeamInfoStep';
import MembersStep from '../components/registration/MembersStep';
import ReviewStep from '../components/registration/ReviewStep';
import SuccessScreen from '../components/registration/SuccessScreen';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-().]{7,20}$/;

function createEmptyMember() {
  return {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fullName: '',
    email: '',
    phone: '',
    collegeName: '',
  };
}

function isValidPhone(value) {
  return PHONE_RE.test(value.trim()) && value.replace(/\D/g, '').length >= 10;
}

export default function RegisterPage() {
  const { addToast } = useToast();
  const [config, setConfig] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [registeredTeam, setRegisteredTeam] = useState(null);

  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }, []);

  const [formData, setFormData] = useState({
    teamName: '',
    leaderName: '',
    leaderEmail: '',
    leaderPhone: '',
    collegeName: '',
    track: 'AI & Autonomous Agents',
    projectIdea: '',
    password: '',
    confirmPassword: '',
  });

  const [members, setMembers] = useState([createEmptyMember()]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    registrationService
      .getPublicConfig()
      .then((cfg) => {
        setConfig(cfg);
        const minAdditional = Math.max(0, (cfg.minTeamSize || 2) - 1);
        setMembers(
          minAdditional > 0 ? Array.from({ length: minAdditional }, () => createEmptyMember()) : []
        );
        if (cfg.tracks?.length) {
          setFormData((prev) => ({ ...prev, track: cfg.tracks[0] }));
        }
      })
      .catch(() => {
        setConfig({
          minTeamSize: 2,
          maxTeamSize: 4,
          registrationOpen: true,
          tracks: [
            'AI & Autonomous Agents',
            'Web3 & Zero-Knowledge Security',
            'FinTech & Real-Time Payments',
            'HealthTech & Bio-Intelligence',
            'ClimateTech & Smart Grids',
            'Open Innovation',
          ],
        });
      })
      .finally(() => setLoadingConfig(false));
  }, []);

  const minAdditional = Math.max(0, (config?.minTeamSize || 2) - 1);
  const maxAdditional = Math.max(minAdditional, (config?.maxTeamSize || 4) - 1);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError('');
  };

  const handleAddMember = () => {
    if (members.length >= maxAdditional) return;
    setMembers((prev) => [...prev, createEmptyMember()]);
  };

  const handleRemoveMember = (index) => {
    if (members.length <= minAdditional) return;
    setMembers((prev) => prev.filter((_, idx) => idx !== index));
    setErrors((prev) => ({ ...prev, members: undefined, membersGeneral: undefined }));
  };

  const handleUpdateMember = (index, field, value) => {
    setMembers((prev) => prev.map((m, idx) => (idx === index ? { ...m, [field]: value } : m)));
    setErrors((prev) => {
      if (!prev.members?.[index]) return prev;
      const copy = [...prev.members];
      copy[index] = { ...copy[index], [field]: undefined };
      return { ...prev, members: copy, membersGeneral: undefined };
    });
  };

  const validateStep1 = () => {
    const nextErrors = {};
    if (formData.teamName.trim().length < 2) nextErrors.teamName = 'Team name is required (min 2 chars)';
    if (formData.collegeName.trim().length < 2) nextErrors.collegeName = 'College / University is required';
    if (formData.leaderName.trim().length < 2) nextErrors.leaderName = 'Team leader name is required';
    if (!EMAIL_RE.test(formData.leaderEmail.trim())) nextErrors.leaderEmail = 'Enter a valid email address';
    if (!isValidPhone(formData.leaderPhone)) {
      nextErrors.leaderPhone = 'Enter a valid phone number (at least 10 digits)';
    }
    if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = () => {
    const memberErrors = [];
    const seenEmails = new Set([formData.leaderEmail.trim().toLowerCase()]);
    let hasError = false;
    let generalError = '';

    if (members.length < minAdditional) {
      generalError = `Please add at least ${minAdditional} team member${minAdditional === 1 ? '' : 's'}.`;
      hasError = true;
    }

    members.forEach((m, idx) => {
      const mErr = {};
      if (m.fullName.trim().length < 2) mErr.fullName = 'Full name is required';
      const email = m.email.trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        mErr.email = 'Valid email is required';
      } else if (seenEmails.has(email)) {
        mErr.email = 'Email must be unique within the team';
      } else {
        seenEmails.add(email);
      }
      if (!isValidPhone(m.phone)) mErr.phone = 'Valid phone (>=10 digits) required';
      if (m.collegeName.trim().length < 2) mErr.collegeName = 'College / University is required';

      if (Object.keys(mErr).length > 0) hasError = true;
      memberErrors[idx] = mErr;
    });

    setErrors({ members: memberErrors, membersGeneral: generalError });
    return !hasError;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validateStep1() || !validateStep2()) {
      addToast('Please resolve validation errors before submitting.', 'error');
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const payload = {
        teamName: formData.teamName.trim(),
        leaderName: formData.leaderName.trim(),
        leaderEmail: formData.leaderEmail.trim().toLowerCase(),
        leaderPhone: formData.leaderPhone.trim(),
        collegeName: formData.collegeName.trim(),
        track: formData.track,
        projectIdea: formData.projectIdea.trim(),
        password: formData.password,
        members: members.map(({ fullName, email, phone, collegeName }) => ({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          collegeName: collegeName.trim(),
        })),
        idempotencyKey,
      };

      const res = await registrationService.submitRegistration(payload);
      setRegisteredTeam(res.team);
      addToast('Team registered & synced to Google Sheets!', 'success');
    } catch (err) {
      setServerError(err.message || 'Failed to submit registration.');
      addToast(err.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingConfig) {
    return <LoadingSpinner label="Loading registration configuration..." />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Team Registration
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Register for {config?.hackathonName || 'NEXUSHACK 2027'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Complete the 3-step wizard below. All submissions are validated and automatically stored
            in Google Sheets.
          </p>
        </div>

        {config?.registrationOpen === false ? (
          <GlassCard className="p-8 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              Registrations Are Currently Closed
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Organizers have paused new submissions. If you already registered, please sign in via
              the Team Portal.
            </p>
          </GlassCard>
        ) : registeredTeam ? (
          <SuccessScreen team={registeredTeam} />
        ) : (
          <GlassCard hover={false} className="p-6 sm:p-8">
            <StepIndicator currentStep={step} />

            {serverError && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <p className="font-semibold">Submission Error</p>
                  <p className="mt-0.5 text-rose-300">{serverError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <TeamInfoStep
                  data={formData}
                  errors={errors}
                  tracks={config?.tracks || ['Open Innovation']}
                  onChange={handleFieldChange}
                />
              )}

              {step === 2 && (
                <MembersStep
                  members={members}
                  errors={errors}
                  minMembers={minAdditional}
                  maxMembers={maxAdditional}
                  leaderCollege={formData.collegeName}
                  onAddMember={handleAddMember}
                  onRemoveMember={handleRemoveMember}
                  onUpdateMember={handleUpdateMember}
                />
              )}

              {step === 3 && <ReviewStep data={formData} members={members} />}

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
                {step > 1 ? (
                  <GlowButton
                    type="button"
                    variant="secondary"
                    onClick={() => setStep((s) => s - 1)}
                    disabled={submitting}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </GlowButton>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <GlowButton type="button" onClick={handleNext}>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </GlowButton>
                ) : (
                  <GlowButton type="submit" loading={submitting}>
                    <CheckCircle2 className="h-4 w-4" />
                    {submitting ? 'Saving to Google Sheets...' : 'Complete Registration'}
                  </GlowButton>
                )}
              </div>
            </form>
          </GlassCard>
        )}
      </motion.div>
    </div>
  );
}
