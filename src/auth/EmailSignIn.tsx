/**
 * Email + password sign-in, sign-up and password reset, each finished with the six-digit
 * code we email. Sign-in: password → code → session. Reset: email → code + new password →
 * back to sign in (the reset signs the user out everywhere).
 */
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

import { Button, Input, Tabs, Text, useTheme } from "@/ui";

import { useAuth } from "./AuthContext";
import type { EmailChallenge } from "./session";

type Mode = "signIn" | "signUp";
type Stage =
  | { kind: "form" }
  | { kind: "code"; challenge: EmailChallenge }
  | { kind: "forgot" }
  | { kind: "reset"; challenge: EmailChallenge }
  | { kind: "resetDone" };

export function EmailSignIn({ disabled, onBusyChange }: { disabled: boolean; onBusyChange: (busy: boolean) => void }) {
  const t = useTheme();
  const { startEmailSignIn, startEmailSignUp, verifyEmailCode, resendEmailCode, forgotPassword, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [stage, setStage] = useState<Stage>({ kind: "form" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = (next: Stage) => {
    setStage(next);
    setError(null);
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    onBusyChange(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong, please try again");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  };

  const validEmail = () => /^\S+@\S+\.\S+$/.test(email.trim());

  const start = () => {
    if (!validEmail()) return setError("Enter a valid email address");
    if (!password) return setError("Enter your password");
    if (mode === "signUp" && password.length < 8) return setError("Use at least 8 characters for your password");
    run(async () => {
      const address = email.trim();
      const challenge =
        mode === "signUp"
          ? await startEmailSignUp({ email: address, password, first_name: firstName.trim() || undefined, last_name: lastName.trim() || undefined })
          : await startEmailSignIn({ email: address, password });
      go({ kind: "code", challenge });
    });
  };

  const sendResetCode = () => {
    if (!validEmail()) return setError("Enter a valid email address");
    run(async () => go({ kind: "reset", challenge: await forgotPassword(email.trim()) }));
  };

  if (stage.kind === "code") {
    const { challenge } = stage;
    return (
      <CodeStep
        challenge={challenge}
        busy={busy}
        disabled={disabled}
        error={error}
        onVerify={(code) => run(() => verifyEmailCode(challenge.challenge_id, code).then(() => undefined))}
        onResend={() => run(async () => go({ kind: "code", challenge: await resendEmailCode(challenge.challenge_id) }))}
        onBack={() => go({ kind: "form" })}
      />
    );
  }

  if (stage.kind === "forgot") {
    return (
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text variant="h3">Reset your password</Text>
          <Text color="muted">Enter your email and we'll send a code to set a new one.</Text>
        </View>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          autoFocus
          onSubmitEditing={sendResetCode}
        />
        {error ? <ErrorText message={error} /> : null}
        <Button fullWidth loading={busy} disabled={disabled} onPress={sendResetCode}>
          {busy ? "Sending your code…" : "Email me a code"}
        </Button>
        <Button variant="ghost" size="sm" disabled={busy} onPress={() => go({ kind: "form" })} style={{ alignSelf: "center" }}>
          Back to sign in
        </Button>
      </View>
    );
  }

  if (stage.kind === "reset") {
    const { challenge } = stage;
    return (
      <ResetStep
        challenge={challenge}
        busy={busy}
        disabled={disabled}
        error={error}
        onReset={(code, newPassword) => run(() => resetPassword(challenge.challenge_id, code, newPassword).then(() => go({ kind: "resetDone" })))}
        onResend={() => run(async () => go({ kind: "reset", challenge: await resendEmailCode(challenge.challenge_id) }))}
        onBack={() => go({ kind: "form" })}
      />
    );
  }

  if (stage.kind === "resetDone") {
    return (
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text variant="h3">Password updated</Text>
          <Text color="muted">You've been signed out everywhere. Sign in with your new password to continue.</Text>
        </View>
        <Button
          fullWidth
          onPress={() => {
            setMode("signIn");
            setPassword("");
            go({ kind: "form" });
          }}
        >
          Sign in
        </Button>
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      <Tabs
        fullWidth
        items={[
          { value: "signIn", label: "Sign in" },
          { value: "signUp", label: "Create account" },
        ]}
        value={mode}
        onChange={(value) => {
          setMode(value as Mode);
          setError(null);
        }}
      />
      {mode === "signUp" ? (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Input label="First name" value={firstName} onChangeText={setFirstName} autoComplete="given-name" textContentType="givenName" style={{ flex: 1 }} />
          <Input label="Last name" value={lastName} onChangeText={setLastName} autoComplete="family-name" textContentType="familyName" style={{ flex: 1 }} />
        </View>
      ) : null}
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={mode === "signUp" ? "new-password" : "current-password"}
        textContentType={mode === "signUp" ? "newPassword" : "password"}
        hint={mode === "signUp" ? "At least 8 characters." : undefined}
        onSubmitEditing={start}
      />
      {mode === "signIn" ? (
        <Button variant="ghost" size="sm" disabled={busy} onPress={() => go({ kind: "forgot" })} style={{ alignSelf: "flex-end", marginTop: -4 }}>
          Forgot password?
        </Button>
      ) : null}
      {error ? <ErrorText message={error} /> : null}
      <Button fullWidth loading={busy} disabled={disabled} onPress={start}>
        {busy ? "Sending your code…" : mode === "signUp" ? "Create account" : "Sign in"}
      </Button>
      <Text variant="bodySm" color="subtle" align="center">
        We'll email you a 6-digit code to finish signing in.
      </Text>
    </View>
  );
}

function CodeStep({
  challenge,
  busy,
  disabled,
  error,
  onVerify,
  onResend,
  onBack,
}: {
  challenge: EmailChallenge;
  busy: boolean;
  disabled: boolean;
  error: string | null;
  onVerify: (code: string) => void;
  onResend: () => void;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const expiresIn = useCountdown(challenge.expires_in, challenge);
  const submitted = useRef<string | null>(null);

  // Six digits typed = submit, without a separate tap.
  useEffect(() => {
    if (code.length === 6 && submitted.current !== code && !busy) {
      submitted.current = code;
      onVerify(code);
    }
  }, [code, busy, onVerify]);

  // A wrong code clears the field so the next attempt starts clean.
  useEffect(() => {
    if (error) {
      setCode("");
      submitted.current = null;
    }
  }, [error]);

  const expired = expiresIn === 0;

  return (
    <View style={{ gap: 12 }}>
      <ChallengeHeading title="Check your email" challenge={challenge} expiresIn={expiresIn} />
      <CodeInput value={code} onChange={setCode} onSubmit={() => code.length === 6 && onVerify(code)} />
      {error ? <ErrorText message={error} /> : null}
      <Button fullWidth loading={busy} disabled={disabled || code.length !== 6 || expired} onPress={() => onVerify(code)}>
        {busy ? "Checking…" : "Verify"}
      </Button>
      <ResendRow challenge={challenge} busy={busy} disabled={disabled} onResend={onResend} onBack={onBack} backLabel="Use a different email" />
    </View>
  );
}

function ResetStep({
  challenge,
  busy,
  disabled,
  error,
  onReset,
  onResend,
  onBack,
}: {
  challenge: EmailChallenge;
  busy: boolean;
  disabled: boolean;
  error: string | null;
  onReset: (code: string, newPassword: string) => void;
  onResend: () => void;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const expiresIn = useCountdown(challenge.expires_in, challenge);
  const expired = expiresIn === 0;
  const ready = code.length === 6 && newPassword.length >= 8 && !expired;

  return (
    <View style={{ gap: 12 }}>
      <ChallengeHeading title="Check your email" challenge={challenge} expiresIn={expiresIn} />
      <CodeInput value={code} onChange={setCode} />
      <Input
        label="New password"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        hint="At least 8 characters."
        onSubmitEditing={() => ready && onReset(code, newPassword)}
      />
      {error ? <ErrorText message={error} /> : null}
      <Button fullWidth loading={busy} disabled={disabled || !ready} onPress={() => onReset(code, newPassword)}>
        {busy ? "Saving…" : "Set new password"}
      </Button>
      <ResendRow challenge={challenge} busy={busy} disabled={disabled} onResend={onResend} onBack={onBack} backLabel="Back to sign in" />
    </View>
  );
}

function ChallengeHeading({ title, challenge, expiresIn }: { title: string; challenge: EmailChallenge; expiresIn: number }) {
  return (
    <View style={{ gap: 4 }}>
      <Text variant="h3">{title}</Text>
      <Text color="muted">
        We sent a 6-digit code to <Text color="heading">{challenge.email}</Text>.{" "}
        {expiresIn === 0 ? "It has expired; ask for a new one." : `It expires in ${formatClock(expiresIn)}.`}
      </Text>
      {challenge.delivery === "log" ? (
        <Text variant="bodySm" color="muted">
          Development: the API has no email service configured, so the code was printed in the backend terminal.
        </Text>
      ) : null}
    </View>
  );
}

function CodeInput({ value, onChange, onSubmit }: { value: string; onChange: (code: string) => void; onSubmit?: () => void }) {
  const t = useTheme();
  return (
    <Input
      label="Code"
      value={value}
      onChangeText={(text) => onChange(text.replace(/\D/g, "").slice(0, 6))}
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      maxLength={6}
      autoFocus
      inputStyle={{ fontFamily: t.font("mono", "semibold"), fontSize: 24, letterSpacing: 8, textAlign: "center" }}
      onSubmitEditing={onSubmit}
    />
  );
}

function ResendRow({
  challenge,
  busy,
  disabled,
  onResend,
  onBack,
  backLabel,
}: {
  challenge: EmailChallenge;
  busy: boolean;
  disabled: boolean;
  onResend: () => void;
  onBack: () => void;
  backLabel: string;
}) {
  const resendIn = useCountdown(challenge.resend_after, challenge);
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
      <Button variant="ghost" size="sm" disabled={disabled || busy || resendIn > 0} onPress={onResend}>
        {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
      </Button>
      <Button variant="ghost" size="sm" disabled={busy} onPress={onBack}>
        {backLabel}
      </Button>
    </View>
  );
}

function ErrorText({ message }: { message: string }) {
  const t = useTheme();
  return (
    <Text variant="bodySm" color={t.colors.danger}>
      {message}
    </Text>
  );
}

/** Seconds remaining, restarting whenever `token` changes (a new or resent challenge). */
function useCountdown(seconds: number, token: unknown): number {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setLeft(seconds);
    const started = Date.now();
    const id = setInterval(() => {
      const remaining = Math.max(0, seconds - Math.floor((Date.now() - started) / 1000));
      setLeft(remaining);
      if (remaining === 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [seconds, token]);
  return left;
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
