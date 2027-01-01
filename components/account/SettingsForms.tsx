"use client";

import { useEffect } from "react";
import { syncShop } from "@/components/shop/store";
import { changePassword, logOutOtherDevices, resendVerification, saveLoginDetails, saveProfile } from "@/lib/account-actions";
import { validatePasswordPair, validateProfile, validateUsername, type ProfileFields } from "@/lib/account-validation";
import { validateEmail } from "@/lib/validation";
import { buttonClasses } from "@/components/ui/Button";
import { SubmitButton, TextField, useActionForm } from "./fields";

const formClass = "max-w-[560px] space-y-4 rounded-lg bg-white p-5 ring-1 ring-[#e7dfd0] sm:p-7";

export function ProfileForm({ profile }: { profile: ProfileFields }) {
  const form = useActionForm(saveProfile, (read) =>
    validateProfile({ firstName: read("firstName"), lastName: read("lastName"), phone: read("phone") }),
  );
  useEffect(() => {
    // The header greets the customer by name.
    if (form.state.status === "success") void syncShop();
  }, [form.state]);

  return (
    <form {...form.formProps} className={formClass}>
      {form.message}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField {...form.field("firstName", profile.firstName)} label="First name" autoComplete="given-name" />
        <TextField {...form.field("lastName", profile.lastName)} label="Last name" autoComplete="family-name" />
      </div>
      <TextField {...form.field("phone", profile.phone)} type="tel" label="Phone number" autoComplete="tel" />
      <SubmitButton pending={form.pending} pendingLabel="Saving…">
        Save Information
      </SubmitButton>
    </form>
  );
}

export function LoginDetailsForm({ email, username }: { email: string; username: string }) {
  const form = useActionForm(saveLoginDetails, (read) => {
    const errors: Record<string, string> = {};
    const emailError = validateEmail(read("email"));
    const usernameError = validateUsername(read("username"));
    if (emailError) errors.email = emailError;
    if (usernameError) errors.username = usernameError;
    if (!read("currentPassword")) errors.currentPassword = "Please enter your current password.";
    return errors;
  });
  return (
    <form {...form.formProps} className={formClass}>
      {form.message}
      <TextField {...form.field("email", email)} type="email" label="Email address" autoComplete="email" />
      <TextField {...form.field("username", username)} label="Username" autoComplete="username" optional hint="You can log in with your username instead of your email." />
      <TextField {...form.field("currentPassword")} type="password" label="Current password" autoComplete="current-password" hint="Needed to change how you log in." />
      <SubmitButton pending={form.pending} pendingLabel="Saving…">
        Save Login Details
      </SubmitButton>
    </form>
  );
}

export function ChangePasswordForm({ username }: { username: string }) {
  const form = useActionForm(changePassword, (read) => ({
    ...(read("currentPassword") ? {} : { currentPassword: "Please enter your current password." }),
    ...validatePasswordPair({ password: read("password"), confirmPassword: read("confirmPassword") }),
  }));
  return (
    <form {...form.formProps} className={formClass}>
      {form.message}
      {/* Lets password managers update the right login. */}
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <TextField {...form.field("currentPassword")} type="password" label="Current password" autoComplete="current-password" />
      <TextField {...form.field("password")} type="password" label="New password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
      <TextField {...form.field("confirmPassword")} type="password" label="Confirm new password" autoComplete="new-password" />
      <SubmitButton pending={form.pending} pendingLabel="Saving…">
        Change Password
      </SubmitButton>
    </form>
  );
}

/** One-button actions that only report what happened. */
export function SettingsAction({ kind }: { kind: "devices" | "verify" }) {
  const form = useActionForm(kind === "devices" ? logOutOtherDevices : resendVerification);
  return (
    <form {...form.formProps} className="mt-4 space-y-4">
      <button type="submit" disabled={form.pending} className={`${buttonClasses("outlineDark")} max-w-full disabled:opacity-70`}>
        {kind === "devices" ? "Log Out Other Devices" : "Send Confirmation Email"}
      </button>
      {form.message}
    </form>
  );
}
