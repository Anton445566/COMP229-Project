export function readProfileFields(form) {
  return {
    name: form.get('name').trim(),
    email: form.get('email').trim()
  };
}

export default function ProfileFields({ user, autoComplete = 'email' }) {
  return (
    <>
      <label>Name
        <input name="name" defaultValue={user?.name} maxLength={100} autoComplete="name" required />
      </label>
      <label>Email address
        <input name="email" type="email" defaultValue={user?.email} autoComplete={autoComplete} maxLength={254} required />
      </label>
    </>
  );
}
