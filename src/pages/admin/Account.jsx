import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import { Card, PageHeader, TextInput, fieldError, useFeedback } from "../../components/admin/ui";
import { account } from "../../services/admin";
import { setToken } from "../../lib/auth";

export default function Account() {
  const { toast } = useFeedback();
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    account
      .get()
      .then((a) => setProfile({ name: a.name, email: a.email }))
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  const run = async (event, fn, message, reset) => {
    event.preventDefault();
    setErrors([]);
    try {
      await fn();
      toast(message);
      reset?.();
    } catch (error) {
      setErrors(error.fields);
      toast(error.fields?.[0]?.message || error.message, "error");
    }
  };

  return (
    <>
      <PageHeader title="My account" description="The login used for this admin panel." />
      <div className="grid max-w-3xl gap-6">
        <Card title="Name and email">
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => run(e, () => account.update(profile), "Account details saved.")}
          >
            <TextInput
              label="Name"
              required
              value={profile.name}
              onChange={(name) => setProfile({ ...profile, name })}
            />
            <TextInput
              label="Email (used to sign in)"
              type="email"
              required
              value={profile.email}
              onChange={(email) => setProfile({ ...profile, email })}
            />
            <div>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Card>
        <Card title="Change password">
          <form
            className="grid gap-4 sm:grid-cols-3"
            onSubmit={(e) =>
              run(
                e,
                // Changing the password ends every other session; this one continues with the new token.
                async () => setToken((await account.password(pw)).token),
                "Password changed.",
                () => setPw({ currentPassword: "", newPassword: "", confirmPassword: "" })
              )
            }
          >
            <TextInput
              label="Current password"
              type="password"
              autoComplete="current-password"
              required
              value={pw.currentPassword}
              onChange={(currentPassword) => setPw({ ...pw, currentPassword })}
            />
            <TextInput
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              hint="At least 8 characters."
              value={pw.newPassword}
              onChange={(newPassword) => setPw({ ...pw, newPassword })}
            />
            <TextInput
              label="Repeat new password"
              type="password"
              autoComplete="new-password"
              required
              value={pw.confirmPassword}
              onChange={(confirmPassword) => setPw({ ...pw, confirmPassword })}
              error={fieldError(errors, "confirmPassword")}
            />
            <div>
              <Button type="submit">Change password</Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
