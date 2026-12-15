import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { X, Mail, Lock, User } from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    const trimmedName = displayName.trim();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg('올바른 이메일 형식(예: user@example.com)을 입력해주세요.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('비밀번호는 최소 6자 이상 입력해주세요.');
      return;
    }
    if (isSignup && trimmedName.length < 2) {
      setErrorMsg('이름(표시명)을 2자 이상 입력해주세요.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: trimmedName });
        await cred.user.reload();
        onAuthSuccess({ ...auth.currentUser });
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onAuthSuccess(cred.user);
      }
      onClose();
    } catch (err) {
      const code = err.code || '';
      if (code === 'auth/email-already-in-use') {
        setErrorMsg('이미 가입된 이메일 주소입니다.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErrorMsg('이메일 또는 비밀번호가 올바르지 않습니다.');
      } else if (code === 'auth/invalid-email') {
        setErrorMsg('유효하지 않은 이메일 형식입니다.');
      } else {
        setErrorMsg(`인증 오류가 발생했습니다: ${err.message}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{isSignup ? '구조해조 회원가입' : '구조해조 로그인'}</h2>
            <p className="modal-subtitle">
              {isSignup
                ? '계정을 만들고 구조동물 북마크와 한줄 메모를 기록하세요.'
                : '로그인하여 나만의 구조동물 보관함을 확인하세요.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {isSignup && (
            <label className="field-group">
              <span>이름 (사용자 표시명)</span>
              <div className="input-with-icon">
                <User size={16} />
                <input
                  type="text"
                  placeholder="예: 김민지"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>
            </label>
          )}

          <label className="field-group">
            <span>이메일 ID</span>
            <div className="input-with-icon">
              <Mail size={16} />
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="field-group">
            <span>패스워드</span>
            <div className="input-with-icon">
              <Lock size={16} />
              <input
                type="password"
                placeholder="6자 이상 입력"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </label>

          {errorMsg && <div className="error-banner">{errorMsg}</div>}

          <button type="submit" className="btn-primary full-width" disabled={submitting}>
            {submitting ? '처리 중...' : isSignup ? '가입 완료하기' : '로그인하기'}
          </button>
        </form>

        <div className="auth-switch">
          {isSignup ? '이미 계정이 있으신가요?' : '아직 계정이 없으신가요?'}
          <button
            type="button"
            className="text-link-btn"
            onClick={() => {
              setIsSignup(!isSignup);
              setErrorMsg('');
            }}
          >
            {isSignup ? '로그인으로 전환' : '회원가입하기'}
          </button>
        </div>
      </div>
    </div>
  );
}